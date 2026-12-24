-- Recruitment Marketing: campaign foundation and requirement-to-campaign trigger.
-- Additive only. Existing requirements are not backfilled and no social posts are published.

create table if not exists public.recruitment_marketing_campaigns (
  id uuid primary key default gen_random_uuid(),
  requirement_id integer not null unique references public.requirements(id) on delete restrict,
  hospital_id integer references public.hospitals(id) on delete set null,
  specialty_id integer references public.specialties(id) on delete set null,
  hospital_name text,
  specialty_name text,
  city text,
  state text,
  positions integer,
  experience_required integer,
  salary_min numeric,
  salary_max numeric,
  requirement_status text not null default 'Open',
  campaign_status text not null default 'awaiting_creative'
    check (campaign_status in ('awaiting_creative','creative_ready','queued','publishing','partially_published','published','paused','failed','cancelled')),
  trigger_source text not null default 'requirements_trigger',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  paused_at timestamptz,
  last_error text
);

create index if not exists recruitment_marketing_campaigns_status_created_idx
  on public.recruitment_marketing_campaigns(campaign_status, created_at desc);
create index if not exists recruitment_marketing_campaigns_requirement_idx
  on public.recruitment_marketing_campaigns(requirement_id);

create table if not exists public.recruitment_marketing_posts (
  id uuid primary key default gen_random_uuid(),
  campaign_id uuid not null references public.recruitment_marketing_campaigns(id) on delete cascade,
  platform text not null check (platform in ('facebook','instagram','linkedin')),
  caption text,
  media_path text,
  post_status text not null default 'draft'
    check (post_status in ('draft','awaiting_authorization','queued','scheduled','publishing','published','failed','cancelled')),
  scheduled_for timestamptz,
  published_at timestamptz,
  platform_post_id text,
  platform_post_url text,
  attempt_count integer not null default 0,
  last_error text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (campaign_id, platform)
);

create index if not exists recruitment_marketing_posts_status_schedule_idx
  on public.recruitment_marketing_posts(post_status, scheduled_for);

create table if not exists public.recruitment_marketing_publish_logs (
  id uuid primary key default gen_random_uuid(),
  post_id uuid not null references public.recruitment_marketing_posts(id) on delete cascade,
  attempt_number integer not null,
  outcome text not null check (outcome in ('started','succeeded','failed','skipped')),
  response_summary text,
  error_message text,
  created_at timestamptz not null default now(),
  unique (post_id, attempt_number)
);

create index if not exists recruitment_marketing_publish_logs_post_idx
  on public.recruitment_marketing_publish_logs(post_id, created_at desc);

alter table public.recruitment_marketing_campaigns enable row level security;
alter table public.recruitment_marketing_posts enable row level security;
alter table public.recruitment_marketing_publish_logs enable row level security;

revoke all on public.recruitment_marketing_campaigns from anon, authenticated;
revoke all on public.recruitment_marketing_posts from anon, authenticated;
revoke all on public.recruitment_marketing_publish_logs from anon, authenticated;
grant all on public.recruitment_marketing_campaigns to service_role;
grant all on public.recruitment_marketing_posts to service_role;
grant all on public.recruitment_marketing_publish_logs to service_role;

create schema if not exists private;
revoke all on schema private from public, anon, authenticated;

create or replace function private.enqueue_recruitment_marketing_campaign()
returns trigger
language plpgsql
security definer
set search_path = pg_catalog, public, private
as $$
declare
  v_hospital_name text;
  v_specialty_name text;
  v_city text;
  v_state text;
begin
  if lower(coalesce(new.status, '')) <> 'open' or coalesce(new.is_active, true) is not true then
    update public.recruitment_marketing_campaigns
       set campaign_status = case
             when campaign_status in ('published','partially_published','publishing') then campaign_status
             else 'paused'
           end,
           requirement_status = coalesce(new.status, 'Unknown'),
           paused_at = now(),
           updated_at = now()
     where requirement_id = new.id
       and campaign_status not in ('published','partially_published','publishing','cancelled');
    return new;
  end if;

  select h.hospital_name, coalesce(new.city, h.city), coalesce(new.state, h.state)
    into v_hospital_name, v_city, v_state
    from public.hospitals h
   where h.id = new.hospital_id;

  select s.name into v_specialty_name
    from public.specialties s
   where s.id = new.specialty_id;

  insert into public.recruitment_marketing_campaigns (
    requirement_id, hospital_id, specialty_id, hospital_name, specialty_name,
    city, state, positions, experience_required, salary_min, salary_max,
    requirement_status, campaign_status, paused_at, updated_at
  )
  values (
    new.id, new.hospital_id, new.specialty_id, v_hospital_name, v_specialty_name,
    coalesce(new.city, v_city, new.location), coalesce(new.state, v_state),
    new.positions, new.experience_required, new.salary_min, new.salary_max,
    coalesce(new.status, 'Open'), 'awaiting_creative', null, now()
  )
  on conflict (requirement_id) do update
    set hospital_id = excluded.hospital_id,
        specialty_id = excluded.specialty_id,
        hospital_name = excluded.hospital_name,
        specialty_name = excluded.specialty_name,
        city = excluded.city,
        state = excluded.state,
        positions = excluded.positions,
        experience_required = excluded.experience_required,
        salary_min = excluded.salary_min,
        salary_max = excluded.salary_max,
        requirement_status = excluded.requirement_status,
        campaign_status = case
          when public.recruitment_marketing_campaigns.campaign_status = 'paused'
            then 'awaiting_creative'
          else public.recruitment_marketing_campaigns.campaign_status
        end,
        paused_at = null,
        updated_at = now();

  return new;
end;
$$;

revoke all on function private.enqueue_recruitment_marketing_campaign() from public, anon, authenticated;

drop trigger if exists trg_enqueue_recruitment_marketing_campaign on public.requirements;
create trigger trg_enqueue_recruitment_marketing_campaign
after insert or update of status, is_active, hospital_id, specialty_id, city, state, positions, experience_required, salary_min, salary_max
on public.requirements
for each row
execute function private.enqueue_recruitment_marketing_campaign();

comment on table public.recruitment_marketing_campaigns is
  'Private Medpact Recruitment Marketing campaign queue; created only for newly inserted or qualifying updated active open requirements.';
comment on table public.recruitment_marketing_posts is
  'Per-platform draft and publishing state for Recruitment Marketing campaigns.';
comment on table public.recruitment_marketing_publish_logs is
  'Append-only audit log for Recruitment Marketing publishing attempts.';
