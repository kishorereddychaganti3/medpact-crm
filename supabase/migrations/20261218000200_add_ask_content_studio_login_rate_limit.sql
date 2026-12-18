-- Persistent rate limiting for the private Ask Content Studio login.
-- Keys are one-way HMAC fingerprints; raw IP addresses and usernames are not stored.

create table if not exists public.ask_content_login_attempts (
  fingerprint text primary key,
  attempts integer not null default 0 check (attempts >= 0),
  window_started_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

alter table public.ask_content_login_attempts enable row level security;
revoke all on table public.ask_content_login_attempts from anon, authenticated;
grant all on table public.ask_content_login_attempts to service_role;

create or replace function public.record_ask_content_login_failure(p_fingerprint text)
returns boolean
language plpgsql
security definer
set search_path = public
as $$
declare
  current_attempts integer;
begin
  if p_fingerprint is null or length(p_fingerprint) < 32 or length(p_fingerprint) > 128 then
    raise exception 'Invalid login fingerprint';
  end if;

  delete from public.ask_content_login_attempts
  where updated_at < now() - interval '2 days';

  insert into public.ask_content_login_attempts (fingerprint, attempts, window_started_at, updated_at)
  values (p_fingerprint, 1, now(), now())
  on conflict (fingerprint) do update
  set attempts = case
        when public.ask_content_login_attempts.window_started_at <= now() - interval '15 minutes' then 1
        else public.ask_content_login_attempts.attempts + 1
      end,
      window_started_at = case
        when public.ask_content_login_attempts.window_started_at <= now() - interval '15 minutes' then now()
        else public.ask_content_login_attempts.window_started_at
      end,
      updated_at = now()
  returning attempts into current_attempts;

  return current_attempts <= 5;
end;
$$;

create or replace function public.clear_ask_content_login_failures(p_fingerprint text)
returns void
language sql
security definer
set search_path = public
as $$
  delete from public.ask_content_login_attempts where fingerprint = p_fingerprint;
$$;

revoke all on function public.record_ask_content_login_failure(text) from public, anon, authenticated;
revoke all on function public.clear_ask_content_login_failures(text) from public, anon, authenticated;
grant execute on function public.record_ask_content_login_failure(text) to service_role;
grant execute on function public.clear_ask_content_login_failures(text) to service_role;
