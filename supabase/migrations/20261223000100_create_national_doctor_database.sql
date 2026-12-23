-- National Doctor Database foundation.
-- This migration is intentionally additive: it creates only national_* tables.
-- It does not alter existing CRM tables, relationships, functions, triggers or RLS policies.

create extension if not exists pgcrypto;

create table if not exists public.national_doctors (
  id uuid primary key default gen_random_uuid(),
  full_name text not null,
  normalized_name text not null,
  alternate_names text[] not null default '{}',
  primary_specialty text,
  specialties text[] not null default '{}',
  year_of_passing integer check (year_of_passing is null or year_of_passing between 1900 and 2100),
  experience_years numeric(5,2) check (experience_years is null or experience_years >= 0),
  city text,
  district text,
  state text,
  country text not null default 'India',
  registration_status text not null default 'unknown' check (registration_status in ('active','suspended','inactive','pending','unknown')),
  employment_status text not null default 'unknown' check (employment_status in ('current_employed','independent','visiting','academic','historical','unknown')),
  profile_status text not null default 'lead' check (profile_status in ('lead','needs_review','partially_verified','verified','suppressed')),
  confidence_score numeric(5,2) check (confidence_score is null or confidence_score between 0 and 100),
  last_verified_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index if not exists national_doctors_name_idx on public.national_doctors (normalized_name);
create index if not exists national_doctors_state_idx on public.national_doctors (state);
create index if not exists national_doctors_specialty_idx on public.national_doctors (primary_specialty);
create index if not exists national_doctors_employment_idx on public.national_doctors (employment_status);
create index if not exists national_doctors_registration_idx on public.national_doctors (registration_status);

create table if not exists public.national_doctor_sources (
  id uuid primary key default gen_random_uuid(),
  source_name text not null,
  source_type text not null check (source_type in ('national_register','state_council','medical_college','hospital','facility_registry','professional_association','public_directory','licensed_provider','other')),
  base_url text not null,
  state text,
  access_method text not null default 'manual_review' check (access_method in ('official_api','permitted_export','public_page_review','licensed_dataset','manual_review')),
  collection_status text not null default 'planned' check (collection_status in ('planned','active','paused','blocked','retired')),
  terms_url text,
  collection_notes text,
  last_checked_at timestamptz,
  next_check_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (base_url)
);

create table if not exists public.national_doctor_registrations (
  id uuid primary key default gen_random_uuid(),
  doctor_id uuid not null references public.national_doctors(id) on delete cascade,
  council_name text not null,
  registration_number text not null,
  nmr_id text,
  registration_status text not null default 'unknown' check (registration_status in ('active','suspended','inactive','pending','unknown')),
  registration_date date,
  source_id uuid references public.national_doctor_sources(id) on delete set null,
  last_checked_at timestamptz,
  created_at timestamptz not null default now(),
  unique (council_name, registration_number)
);
create index if not exists national_doctor_registrations_doctor_idx on public.national_doctor_registrations(doctor_id);
create index if not exists national_doctor_registrations_nmr_idx on public.national_doctor_registrations(nmr_id);

create table if not exists public.national_doctor_qualifications (
  id uuid primary key default gen_random_uuid(),
  doctor_id uuid not null references public.national_doctors(id) on delete cascade,
  qualification text not null,
  institution_name text,
  university_name text,
  year_completed integer check (year_completed is null or year_completed between 1900 and 2100),
  source_id uuid references public.national_doctor_sources(id) on delete set null,
  verification_status text not null default 'unknown' check (verification_status in ('verified','supported','unverified','conflicting','outdated','unknown')),
  created_at timestamptz not null default now()
);
create index if not exists national_doctor_qualifications_doctor_idx on public.national_doctor_qualifications(doctor_id);

create table if not exists public.national_doctor_specialties (
  id uuid primary key default gen_random_uuid(),
  name text not null unique,
  parent_name text,
  created_at timestamptz not null default now()
);

create table if not exists public.national_doctor_employments (
  id uuid primary key default gen_random_uuid(),
  doctor_id uuid not null references public.national_doctors(id) on delete cascade,
  facility_name text not null,
  designation text,
  employment_type text not null default 'unknown' check (employment_type in ('full_time','part_time','visiting','independent','academic','other','unknown')),
  employment_status text not null default 'unknown' check (employment_status in ('current_verified','current_reported','historical','unknown')),
  start_date date,
  end_date date,
  city text,
  state text,
  source_id uuid references public.national_doctor_sources(id) on delete set null,
  last_verified_at timestamptz,
  confidence_score numeric(5,2) check (confidence_score is null or confidence_score between 0 and 100),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index if not exists national_doctor_employments_doctor_idx on public.national_doctor_employments(doctor_id);
create index if not exists national_doctor_employments_facility_idx on public.national_doctor_employments(facility_name);

create table if not exists public.national_doctor_contacts (
  id uuid primary key default gen_random_uuid(),
  doctor_id uuid not null references public.national_doctors(id) on delete cascade,
  contact_type text not null check (contact_type in ('professional_email','professional_phone')),
  contact_value text not null,
  normalized_value text not null,
  publication_context text,
  source_id uuid references public.national_doctor_sources(id) on delete set null,
  validation_status text not null default 'unknown' check (validation_status in ('published','verified','invalid','bounced','unknown')),
  is_professional boolean not null default true,
  is_suppressed boolean not null default false,
  last_checked_at timestamptz,
  created_at timestamptz not null default now(),
  unique (doctor_id, contact_type, normalized_value)
);
create index if not exists national_doctor_contacts_doctor_idx on public.national_doctor_contacts(doctor_id);
create index if not exists national_doctor_contacts_type_idx on public.national_doctor_contacts(contact_type, validation_status);

create table if not exists public.national_medical_institutions (
  id uuid primary key default gen_random_uuid(),
  institution_name text not null,
  institution_type text not null default 'medical_college',
  university_name text,
  city text,
  district text,
  state text,
  website text,
  source_id uuid references public.national_doctor_sources(id) on delete set null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (institution_name, city, state)
);

create table if not exists public.national_health_facilities (
  id uuid primary key default gen_random_uuid(),
  facility_name text not null,
  facility_type text not null default 'hospital',
  address text,
  city text,
  district text,
  state text,
  website text,
  source_id uuid references public.national_doctor_sources(id) on delete set null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (facility_name, city, state)
);

create table if not exists public.national_doctor_evidence (
  id uuid primary key default gen_random_uuid(),
  doctor_id uuid references public.national_doctors(id) on delete cascade,
  source_id uuid references public.national_doctor_sources(id) on delete set null,
  fact_type text not null,
  source_url text not null,
  evidence_excerpt text,
  observed_at timestamptz not null default now(),
  verification_status text not null default 'unverified' check (verification_status in ('verified','supported','unverified','conflicting','outdated','unknown')),
  confidence_score numeric(5,2) check (confidence_score is null or confidence_score between 0 and 100),
  reviewer_notes text,
  created_at timestamptz not null default now()
);
create index if not exists national_doctor_evidence_doctor_idx on public.national_doctor_evidence(doctor_id);
create index if not exists national_doctor_evidence_source_idx on public.national_doctor_evidence(source_id);

create table if not exists public.national_doctor_collection_jobs (
  id uuid primary key default gen_random_uuid(),
  source_id uuid references public.national_doctor_sources(id) on delete set null,
  job_type text not null default 'discover' check (job_type in ('discover','collect','verify_registration','verify_employment','enrich_contacts','refresh')),
  state text,
  speciality text,
  status text not null default 'queued' check (status in ('queued','running','completed','failed','cancelled')),
  records_found integer not null default 0,
  records_processed integer not null default 0,
  records_rejected integer not null default 0,
  duplicates_found integer not null default 0,
  attempts integer not null default 0,
  scheduled_at timestamptz not null default now(),
  started_at timestamptz,
  completed_at timestamptz,
  error_message text,
  created_at timestamptz not null default now()
);
create index if not exists national_doctor_jobs_status_idx on public.national_doctor_collection_jobs(status, scheduled_at);

create table if not exists public.national_doctor_review_queue (
  id uuid primary key default gen_random_uuid(),
  doctor_id uuid references public.national_doctors(id) on delete cascade,
  review_type text not null,
  reason text not null,
  status text not null default 'pending' check (status in ('pending','in_review','resolved','dismissed')),
  assigned_to text,
  resolution_notes text,
  created_at timestamptz not null default now(),
  resolved_at timestamptz
);
create index if not exists national_doctor_review_status_idx on public.national_doctor_review_queue(status, created_at);

create table if not exists public.national_doctor_import_batches (
  id uuid primary key default gen_random_uuid(),
  file_name text,
  source_id uuid references public.national_doctor_sources(id) on delete set null,
  status text not null default 'uploaded' check (status in ('uploaded','processing','completed','failed','cancelled')),
  total_rows integer not null default 0,
  imported_rows integer not null default 0,
  rejected_rows integer not null default 0,
  duplicate_rows integer not null default 0,
  error_summary text,
  created_by text,
  created_at timestamptz not null default now(),
  completed_at timestamptz
);

create table if not exists public.national_doctor_suppressions (
  id uuid primary key default gen_random_uuid(),
  contact_type text not null check (contact_type in ('professional_email','professional_phone')),
  normalized_value text not null,
  reason text,
  created_by text,
  created_at timestamptz not null default now(),
  unique (contact_type, normalized_value)
);

create table if not exists public.national_doctor_audit_logs (
  id uuid primary key default gen_random_uuid(),
  actor_username text not null,
  action text not null,
  entity_type text not null,
  entity_id uuid,
  details jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now()
);
create index if not exists national_doctor_audit_created_idx on public.national_doctor_audit_logs(created_at desc);

alter table public.national_doctors enable row level security;
alter table public.national_doctor_sources enable row level security;
alter table public.national_doctor_registrations enable row level security;
alter table public.national_doctor_qualifications enable row level security;
alter table public.national_doctor_specialties enable row level security;
alter table public.national_doctor_employments enable row level security;
alter table public.national_doctor_contacts enable row level security;
alter table public.national_medical_institutions enable row level security;
alter table public.national_health_facilities enable row level security;
alter table public.national_doctor_evidence enable row level security;
alter table public.national_doctor_collection_jobs enable row level security;
alter table public.national_doctor_review_queue enable row level security;
alter table public.national_doctor_import_batches enable row level security;
alter table public.national_doctor_suppressions enable row level security;
alter table public.national_doctor_audit_logs enable row level security;

revoke all on table
  public.national_doctors,
  public.national_doctor_sources,
  public.national_doctor_registrations,
  public.national_doctor_qualifications,
  public.national_doctor_specialties,
  public.national_doctor_employments,
  public.national_doctor_contacts,
  public.national_medical_institutions,
  public.national_health_facilities,
  public.national_doctor_evidence,
  public.national_doctor_collection_jobs,
  public.national_doctor_review_queue,
  public.national_doctor_import_batches,
  public.national_doctor_suppressions,
  public.national_doctor_audit_logs
from public, anon, authenticated;

grant all privileges on table
  public.national_doctors,
  public.national_doctor_sources,
  public.national_doctor_registrations,
  public.national_doctor_qualifications,
  public.national_doctor_specialties,
  public.national_doctor_employments,
  public.national_doctor_contacts,
  public.national_medical_institutions,
  public.national_health_facilities,
  public.national_doctor_evidence,
  public.national_doctor_collection_jobs,
  public.national_doctor_review_queue,
  public.national_doctor_import_batches,
  public.national_doctor_suppressions,
  public.national_doctor_audit_logs
to service_role;

insert into public.national_doctor_sources (source_name, source_type, base_url, access_method, collection_status, collection_notes)
values
  ('National Medical Register', 'national_register', 'https://nmr.nmc.org.in/', 'public_page_review', 'planned', 'Official national register. Confirm current access rules and permitted collection method before automated use.'),
  ('National Medical Commission', 'national_register', 'https://www.nmc.org.in/', 'public_page_review', 'planned', 'Official regulator website; use published registers and guidance only.'),
  ('Health Facility Registry', 'facility_registry', 'https://hfr.abdm.gov.in/', 'public_page_review', 'planned', 'Facility discovery only; not proof of an individual doctor employment relationship.')
on conflict (base_url) do nothing;
