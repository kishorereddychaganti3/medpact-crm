-- Medpact Ask Content Studio: additive schema only.
-- Patient-facing Ask tables and policies are intentionally not modified.

create extension if not exists pgcrypto;

create table if not exists public.ask_content_topics (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  category text not null default 'General health',
  audience text,
  language text not null default 'English' check (language in ('English','Telugu','Hindi')),
  format text not null default 'Reel',
  brief text,
  research_notes jsonb not null default '[]'::jsonb,
  source_links jsonb not null default '[]'::jsonb,
  status text not null default 'suggested' check (status in ('suggested','selected','archived')),
  created_by text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.ask_content_characters (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  role text not null default 'Health educator',
  description text,
  personality text,
  appearance jsonb not null default '{}'::jsonb,
  wardrobe jsonb not null default '{}'::jsonb,
  speaking_style text,
  voice_identity jsonb not null default '{}'::jsonb,
  reference_image_url text,
  approved_variations jsonb not null default '[]'::jsonb,
  status text not null default 'draft' check (status in ('draft','approved','archived')),
  created_by text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.ask_content_scripts (
  id uuid primary key default gen_random_uuid(),
  topic_id uuid references public.ask_content_topics(id) on delete set null,
  title text not null,
  category text not null default 'General health',
  language text not null default 'English' check (language in ('English','Telugu','Hindi')),
  format text not null default 'Reel',
  target_duration_seconds integer not null default 60,
  audience text,
  hook text,
  narration text not null default '',
  scenes jsonb not null default '[]'::jsonb,
  call_to_action text,
  medical_review_notes text,
  source_links jsonb not null default '[]'::jsonb,
  character_id uuid references public.ask_content_characters(id) on delete set null,
  status text not null default 'draft' check (status in ('draft','in_review','approved','rejected','archived')),
  version integer not null default 1,
  created_by text,
  updated_by text,
  approved_by text,
  approved_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.ask_content_script_versions (
  id uuid primary key default gen_random_uuid(),
  script_id uuid not null references public.ask_content_scripts(id) on delete cascade,
  version integer not null,
  snapshot jsonb not null,
  changed_by text,
  change_note text,
  created_at timestamptz not null default now(),
  unique(script_id, version)
);

create table if not exists public.ask_content_approvals (
  id uuid primary key default gen_random_uuid(),
  script_id uuid not null references public.ask_content_scripts(id) on delete cascade,
  action text not null check (action in ('submitted','approved','rejected','reopened')),
  notes text,
  actor text not null,
  created_at timestamptz not null default now()
);

create index if not exists ask_content_topics_status_created_idx on public.ask_content_topics(status, created_at desc);
create index if not exists ask_content_scripts_status_updated_idx on public.ask_content_scripts(status, updated_at desc);
create index if not exists ask_content_scripts_language_idx on public.ask_content_scripts(language);
create index if not exists ask_content_characters_status_idx on public.ask_content_characters(status);

alter table public.ask_content_topics enable row level security;
alter table public.ask_content_characters enable row level security;
alter table public.ask_content_scripts enable row level security;
alter table public.ask_content_script_versions enable row level security;
alter table public.ask_content_approvals enable row level security;

-- No anon/authenticated policies are created. The application accesses these
-- tables only from server routes using SUPABASE_SERVICE_ROLE_KEY.


-- Restrict direct Data API access. Only the trusted server-side service role
-- should access these workspace tables.
revoke all on table
  public.ask_content_topics,
  public.ask_content_characters,
  public.ask_content_scripts,
  public.ask_content_script_versions,
  public.ask_content_approvals
from anon, authenticated;

grant all on table
  public.ask_content_topics,
  public.ask_content_characters,
  public.ask_content_scripts,
  public.ask_content_script_versions,
  public.ask_content_approvals
to service_role;


-- Private character reference-image storage. Only server-side service-role
-- endpoints upload files and issue short-lived signed preview URLs.
alter table public.ask_content_characters
  add column if not exists reference_image_path text;

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values (
  'ask-content-characters',
  'ask-content-characters',
  false,
  4194304,
  array['image/png','image/jpeg','image/webp']
)
on conflict (id) do update set
  public = false,
  file_size_limit = 8388608,
  allowed_mime_types = array['image/png','image/jpeg','image/webp'];
