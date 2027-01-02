-- Medpact Ask Phase 3: idempotent, server-authoritative conversation turns.
-- Additive only. Apply after reviewing against the live schema; do not run from the app.

create table if not exists public.ask_chat_turns (
  id uuid primary key default gen_random_uuid(),
  session_id uuid not null references public.ask_chat_sessions(session_id) on delete cascade,
  client_turn_id uuid not null,
  user_id uuid null references auth.users(id) on delete set null,
  user_message text not null check (char_length(user_message) between 1 and 2000),
  status text not null default 'processing' check (status in ('processing', 'completed', 'failed')),
  message_count integer not null check (message_count >= 1),
  response_payload jsonb null,
  state_payload jsonb null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (session_id, client_turn_id)
);

create index if not exists ask_chat_turns_session_created_idx
  on public.ask_chat_turns(session_id, created_at);

alter table public.ask_chat_turns enable row level security;
revoke all on table public.ask_chat_turns from anon, authenticated;
grant all on table public.ask_chat_turns to service_role;

create or replace function public.begin_ask_chat_turn(
  p_session_id uuid,
  p_user_id uuid,
  p_client_turn_id uuid,
  p_user_message text
)
returns table (
  allowed boolean,
  requires_auth boolean,
  session_mismatch boolean,
  is_replay boolean,
  turn_id uuid,
  message_count integer,
  turn_status text,
  response_payload jsonb,
  state_payload jsonb
)
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_session public.ask_chat_sessions%rowtype;
  v_turn public.ask_chat_turns%rowtype;
  v_count integer;
begin
  if p_session_id is null or p_client_turn_id is null
     or p_user_message is null or char_length(trim(p_user_message)) not between 1 and 2000 then
    raise exception 'Invalid Ask turn input';
  end if;

  insert into public.ask_chat_sessions(session_id, user_id, user_message_count)
  values (p_session_id, p_user_id, 0)
  on conflict (session_id) do nothing;

  select * into v_session
  from public.ask_chat_sessions
  where session_id = p_session_id
  for update;

  if not found then
    raise exception 'Ask session could not be initialized';
  end if;

  if v_session.user_id is not null and p_user_id is distinct from v_session.user_id then
    return query select false, false, true, false, null::uuid,
      v_session.user_message_count, null::text, null::jsonb, null::jsonb;
    return;
  end if;

  if v_session.user_id is null and p_user_id is not null then
    update public.ask_chat_sessions
      set user_id = p_user_id, updated_at = now()
      where session_id = p_session_id;
  end if;

  -- Idempotency is checked while holding the session row lock. A retry returns
  -- the existing turn and never increments the guest counter a second time.
  select * into v_turn
  from public.ask_chat_turns
  where session_id = p_session_id and client_turn_id = p_client_turn_id
  for update;

  if found then
    if v_turn.user_message <> trim(p_user_message) then
      raise exception 'Ask turn id was reused with different message content';
    end if;

    if v_turn.status = 'completed' then
      return query select true, false, false, true, v_turn.id,
        v_turn.message_count, v_turn.status, v_turn.response_payload, v_turn.state_payload;
      return;
    end if;

    -- A failed turn can be retried immediately. A processing turn can be
    -- reclaimed only after the two-minute worker lease expires. The session
    -- row is already locked, so two requests cannot claim the same lease.
    if v_turn.status = 'failed' or v_turn.updated_at < now() - interval '2 minutes' then
      update public.ask_chat_turns
        set status = 'processing', updated_at = now()
        where id = v_turn.id
        returning * into v_turn;
      return query select true, false, false, false, v_turn.id,
        v_turn.message_count, v_turn.status, v_turn.response_payload, v_turn.state_payload;
      return;
    end if;

    return query select true, false, false, true, v_turn.id,
      v_turn.message_count, v_turn.status, v_turn.response_payload, v_turn.state_payload;
    return;
  end if;

  if p_user_id is null and v_session.user_message_count >= 2 then
    return query select false, true, false, false, null::uuid,
      v_session.user_message_count, null::text, null::jsonb, null::jsonb;
    return;
  end if;

  update public.ask_chat_sessions
    set user_message_count = user_message_count + 1, updated_at = now()
    where session_id = p_session_id
    returning user_message_count into v_count;

  insert into public.ask_chat_turns(session_id, client_turn_id, user_id, user_message, message_count)
  values (p_session_id, p_client_turn_id, p_user_id, trim(p_user_message), v_count)
  returning * into v_turn;

  return query select true, false, false, false, v_turn.id,
    v_turn.message_count, v_turn.status, null::jsonb, null::jsonb;
end;
$$;

create or replace function public.complete_ask_chat_turn(
  p_turn_id uuid,
  p_assistant_message text,
  p_assistant_kind text default 'chat',
  p_state jsonb default '{}'::jsonb,
  p_response_payload jsonb default '{}'::jsonb
)
returns table (completed boolean, state_version integer)
language plpgsql
security definer
set search_path = public, auth
as $$
declare
  v_turn public.ask_chat_turns%rowtype;
  v_session_id uuid;
  v_next_sequence integer;
  v_version integer;
  v_flow text;
  v_intent text;
  v_path text;
begin
  if p_turn_id is null or p_assistant_message is null
     or char_length(trim(p_assistant_message)) not between 1 and 8000 then
    raise exception 'Invalid Ask completion input';
  end if;
  if p_assistant_kind not in ('chat', 'clinical_guidance', 'care_choice', 'provider_search', 'handoff', 'appointment', 'system_event') then
    raise exception 'Invalid Ask assistant message kind';
  end if;

  if p_state is null or jsonb_typeof(p_state) <> 'object' then
    raise exception 'Invalid Ask conversation state payload';
  end if;

  -- All turn operations lock the session row before the turn row. Keeping one
  -- lock order prevents deadlocks between a retry claim and turn completion.
  select session_id into v_session_id
  from public.ask_chat_turns
  where id = p_turn_id;
  if not found then raise exception 'Ask turn not found'; end if;

  perform 1 from public.ask_chat_sessions
    where session_id = v_session_id
    for update;

  select * into v_turn
  from public.ask_chat_turns
  where id = p_turn_id
  for update;

  if not found then raise exception 'Ask turn not found'; end if;
  if v_turn.status = 'completed' then
    return query select true, coalesce((v_turn.state_payload->>'state_version')::integer, 0);
    return;
  end if;

  select coalesce(max(sequence_no), 0) + 1 into v_next_sequence
    from public.ask_chat_messages where session_id = v_turn.session_id;

  insert into public.ask_chat_messages(session_id, user_id, sequence_no, role, content, message_kind, metadata)
  values (v_turn.session_id, v_turn.user_id, v_next_sequence, 'user', v_turn.user_message, 'chat',
    jsonb_build_object('turn_id', v_turn.id, 'client_turn_id', v_turn.client_turn_id));

  insert into public.ask_chat_messages(session_id, user_id, sequence_no, role, content, message_kind, metadata)
  values (v_turn.session_id, v_turn.user_id, v_next_sequence + 1, 'assistant', trim(p_assistant_message), p_assistant_kind,
    jsonb_build_object('turn_id', v_turn.id));

  v_flow := coalesce(p_state->>'flow_state', 'conversation');
  v_intent := coalesce(p_state->>'provider_intent', 'none');
  v_path := coalesce(p_state->>'selected_care_path', 'none');
  if v_flow not in ('conversation','awaiting_care_choice','awaiting_city','searching_directory','showing_results','online_options','human_handoff','completed')
     or v_intent not in ('none','doctors','hospitals','doctors_and_hospitals')
     or v_path not in ('none','online','human','nearby') then
    raise exception 'Invalid Ask conversation state';
  end if;

  insert into public.ask_chat_conversation_state(
    session_id, user_id, current_concern, clinical_specialty, preferred_city,
    provider_intent, flow_state, selected_care_path, last_search_city,
    last_search_specialty, last_search_at, state_version, metadata
  )
  values (
    v_turn.session_id, v_turn.user_id,
    coalesce(nullif(p_state->>'current_concern',''), ''), coalesce(nullif(p_state->>'clinical_specialty',''), ''),
    coalesce(nullif(p_state->>'preferred_city',''), ''), v_intent, v_flow, v_path,
    coalesce(nullif(p_state->>'last_search_city',''), ''), coalesce(nullif(p_state->>'last_search_specialty',''), ''),
    case when nullif(p_state->>'last_search_at','') is null then null else (p_state->>'last_search_at')::timestamptz end,
    1, coalesce(p_state->'metadata','{}'::jsonb)
  )
  on conflict (session_id) do update set
    user_id = excluded.user_id,
    current_concern = excluded.current_concern,
    clinical_specialty = excluded.clinical_specialty,
    preferred_city = excluded.preferred_city,
    provider_intent = excluded.provider_intent,
    flow_state = excluded.flow_state,
    selected_care_path = excluded.selected_care_path,
    last_search_city = excluded.last_search_city,
    last_search_specialty = excluded.last_search_specialty,
    last_search_at = excluded.last_search_at,
    state_version = public.ask_chat_conversation_state.state_version + 1,
    metadata = excluded.metadata,
    updated_at = now()
  returning state_version into v_version;

  update public.ask_chat_turns
    set status = 'completed',
        response_payload = coalesce(p_response_payload, '{}'::jsonb),
        state_payload = coalesce(p_state, '{}'::jsonb) || jsonb_build_object('state_version', v_version),
        updated_at = now()
    where id = p_turn_id;

  return query select true, v_version;
end;
$$;


-- Mark an AI/processing failure so the same client turn can be retried without
-- consuming another guest message. This RPC is server-only.
create or replace function public.fail_ask_chat_turn(p_turn_id uuid)
returns boolean
language plpgsql
security definer
set search_path = ''
as $ask_fail$
declare
  v_session_id uuid;
begin
  select session_id into v_session_id
  from public.ask_chat_turns
  where id = p_turn_id;
  if not found then return false; end if;

  perform 1 from public.ask_chat_sessions
    where session_id = v_session_id
    for update;

  update public.ask_chat_turns
    set status = 'failed', updated_at = now()
    where id = p_turn_id and status = 'processing';

  return found;
end;
$ask_fail$;
revoke all on function public.fail_ask_chat_turn(uuid) from public, anon, authenticated;
grant execute on function public.fail_ask_chat_turn(uuid) to service_role;

revoke all on function public.begin_ask_chat_turn(uuid, uuid, uuid, text) from public, anon, authenticated;
revoke all on function public.complete_ask_chat_turn(uuid, text, text, jsonb, jsonb) from public, anon, authenticated;
grant execute on function public.begin_ask_chat_turn(uuid, uuid, uuid, text) to service_role;
grant execute on function public.complete_ask_chat_turn(uuid, text, text, jsonb, jsonb) to service_role;
