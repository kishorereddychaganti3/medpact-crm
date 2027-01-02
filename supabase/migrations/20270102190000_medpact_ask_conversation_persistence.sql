-- Medpact Ask Phase 2: durable conversation history and structured workflow state.
-- Additive migration only. Existing sessions, handoffs, doctors and hospitals are untouched.

create table if not exists public.ask_chat_messages (
  id bigint generated always as identity primary key,
  session_id uuid not null references public.ask_chat_sessions(session_id) on delete cascade,
  user_id uuid null references auth.users(id) on delete set null,
  sequence_no integer not null check (sequence_no > 0),
  role text not null check (role in ('user', 'assistant', 'system')),
  content text not null check (length(btrim(content)) between 1 and 8000),
  message_kind text not null default 'chat'
    check (message_kind in ('chat', 'clinical_guidance', 'care_choice', 'provider_search', 'handoff', 'appointment', 'system_event')),
  metadata jsonb not null default '{}'::jsonb
    check (jsonb_typeof(metadata) = 'object'),
  created_at timestamptz not null default now(),
  unique (session_id, sequence_no)
);

create index if not exists ask_chat_messages_session_sequence_idx
  on public.ask_chat_messages (session_id, sequence_no);
create index if not exists ask_chat_messages_user_created_idx
  on public.ask_chat_messages (user_id, created_at desc)
  where user_id is not null;

create table if not exists public.ask_chat_conversation_state (
  session_id uuid primary key references public.ask_chat_sessions(session_id) on delete cascade,
  user_id uuid null references auth.users(id) on delete set null,
  current_concern text not null default '',
  clinical_specialty text not null default '',
  preferred_city text not null default '',
  provider_intent text not null default 'none'
    check (provider_intent in ('none', 'doctors', 'hospitals', 'doctors_and_hospitals')),
  flow_state text not null default 'conversation'
    check (flow_state in (
      'conversation',
      'awaiting_care_choice',
      'awaiting_city',
      'searching_directory',
      'showing_results',
      'online_options',
      'human_handoff',
      'completed'
    )),
  selected_care_path text not null default 'none'
    check (selected_care_path in ('none', 'online', 'human', 'nearby')),
  last_search_city text not null default '',
  last_search_specialty text not null default '',
  last_search_at timestamptz null,
  state_version integer not null default 1 check (state_version > 0),
  metadata jsonb not null default '{}'::jsonb
    check (jsonb_typeof(metadata) = 'object'),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists ask_chat_conversation_state_user_updated_idx
  on public.ask_chat_conversation_state (user_id, updated_at desc)
  where user_id is not null;
create index if not exists ask_chat_conversation_state_flow_idx
  on public.ask_chat_conversation_state (flow_state, updated_at desc);

create or replace function public.touch_ask_chat_conversation_state()
returns trigger
language plpgsql
set search_path = public
as $function$
begin
  new.updated_at = now();
  new.state_version = old.state_version + 1;
  return new;
end;
$function$;

drop trigger if exists ask_chat_conversation_state_touch on public.ask_chat_conversation_state;
create trigger ask_chat_conversation_state_touch
before update on public.ask_chat_conversation_state
for each row execute function public.touch_ask_chat_conversation_state();

alter table public.ask_chat_messages enable row level security;
alter table public.ask_chat_conversation_state enable row level security;

-- These tables are accessed only by trusted server routes using the service role.
-- No browser/anon/authenticated direct access is granted.
revoke all on table public.ask_chat_messages from anon, authenticated;
revoke all on table public.ask_chat_conversation_state from anon, authenticated;
revoke all on sequence public.ask_chat_messages_id_seq from anon, authenticated;
revoke all on function public.touch_ask_chat_conversation_state() from public, anon, authenticated;

comment on table public.ask_chat_messages is
  'Durable, ordered Medpact Ask conversation messages. Access only through trusted server routes.';
comment on table public.ask_chat_conversation_state is
  'Structured Medpact Ask workflow state. Latest concern and selected path are stored independently of model-generated text.';
