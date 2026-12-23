-- National doctor database: district coverage, medical colleges, faculty links and identity resolution.
-- Additive and idempotent. Existing CRM candidate tables are not modified.

create extension if not exists pg_trgm with schema extensions;

alter table public.national_medical_institutions
  add column if not exists ownership_type text not null default 'unknown'
    check (ownership_type in ('government','private','deemed','autonomous','other','unknown')),
  add column if not exists institution_status text not null default 'unknown'
    check (institution_status in ('active','proposed','closed','unknown')),
  add column if not exists address text,
  add column if not exists public_phone text,
  add column if not exists public_email text,
  add column if not exists college_category text,
  add column if not exists nmc_recognition_status text not null default 'unknown'
    check (nmc_recognition_status in ('recognised','permitted','renewal_pending','not_recognised','unknown')),
  add column if not exists departments text[] not null default '{}',
  add column if not exists last_checked_at timestamptz;

alter table public.national_doctors
  add column if not exists identity_resolution_status text not null default 'unreviewed'
    check (identity_resolution_status in ('unreviewed','unique','possible_duplicate','confirmed_duplicate','merged')),
  add column if not exists merged_into_doctor_id uuid references public.national_doctors(id),
  add column if not exists recruitment_scope text not null default 'unknown'
    check (recruitment_scope in ('private_sector','college_faculty_only','public_sector_reference','unknown'));

alter table public.national_health_facilities
  add column if not exists ownership_type text not null default 'unknown'
    check (ownership_type in ('government','private','deemed','autonomous','other','unknown'));

create table if not exists public.national_district_coverage (
  id uuid primary key default gen_random_uuid(),
  state text not null,
  district text not null,
  doctor_collection_scope text not null default 'private_sector_only'
    check (doctor_collection_scope in ('private_sector_only','all_sectors','college_faculty_only')),
  private_facility_status text not null default 'not_started'
    check (private_facility_status in ('not_started','in_progress','partial','review_needed','complete')),
  doctor_collection_status text not null default 'not_started'
    check (doctor_collection_status in ('not_started','in_progress','partial','review_needed','complete')),
  medical_college_presence text not null default 'unknown'
    check (medical_college_presence in ('yes','no','unknown')),
  college_data_status text not null default 'not_started'
    check (college_data_status in ('not_started','in_progress','partial','review_needed','complete')),
  notes text,
  last_checked_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (state,district)
);

alter table public.national_district_coverage
  add column if not exists source_id uuid references public.national_doctor_sources(id);

create table if not exists public.national_medical_institution_faculty (
  id uuid primary key default gen_random_uuid(),
  institution_id uuid not null references public.national_medical_institutions(id) on delete cascade,
  doctor_id uuid not null references public.national_doctors(id) on delete cascade,
  department text,
  designation text,
  faculty_type text not null default 'teaching'
    check (faculty_type in ('teaching','clinical','visiting','administrative','other')),
  association_status text not null default 'reported'
    check (association_status in ('current_verified','current_reported','historical','unknown')),
  start_date date,
  end_date date,
  source_id uuid references public.national_doctor_sources(id),
  evidence_notes text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create unique index if not exists national_medical_institution_faculty_identity_uq
  on public.national_medical_institution_faculty
  (institution_id,doctor_id,coalesce(department,''),coalesce(designation,''));

create index if not exists national_doctors_normalized_name_idx
  on public.national_doctors(normalized_name);

create index if not exists national_doctors_merged_into_idx
  on public.national_doctors(merged_into_doctor_id)
  where merged_into_doctor_id is not null;

alter table public.national_district_coverage enable row level security;
revoke all on public.national_district_coverage from anon,authenticated;
grant all on public.national_district_coverage to service_role;

alter table public.national_medical_institution_faculty enable row level security;
revoke all on public.national_medical_institution_faculty from anon,authenticated;
grant all on public.national_medical_institution_faculty to service_role;

create or replace view public.national_district_coverage_summary
with (security_invoker=true) as
select
  c.state,
  c.district,
  c.doctor_collection_scope,
  c.private_facility_status,
  c.doctor_collection_status,
  c.medical_college_presence,
  c.college_data_status,
  coalesce(pd.private_doctors,0) as private_doctors,
  coalesce(pf.private_facilities,0) as private_facilities,
  coalesce(mc.medical_colleges,0) as medical_colleges,
  coalesce(cf.linked_faculty,0) as linked_college_faculty,
  coalesce(cf.current_reported_faculty,0) as current_reported_faculty,
  coalesce(cf.historical_faculty,0) as historical_faculty,
  c.notes,
  c.last_checked_at
from public.national_district_coverage c
left join (
  select state,district,count(*) as private_doctors
  from public.national_doctors
  where recruitment_scope='private_sector' and merged_into_doctor_id is null
  group by state,district
) pd on pd.state=c.state and pd.district=c.district
left join (
  select state,district,count(*) as private_facilities
  from public.national_health_facilities
  where ownership_type='private'
  group by state,district
) pf on pf.state=c.state and pf.district=c.district
left join (
  select state,district,count(*) as medical_colleges
  from public.national_medical_institutions
  where institution_type='medical_college' and college_category='MBBS / Allopathic'
  group by state,district
) mc on mc.state=c.state and mc.district=c.district
left join (
  select
    i.state,
    i.district,
    count(*) as linked_faculty,
    count(*) filter(where f.association_status='current_reported') as current_reported_faculty,
    count(*) filter(where f.association_status='historical') as historical_faculty
  from public.national_medical_institution_faculty f
  join public.national_medical_institutions i on i.id=f.institution_id
  group by i.state,i.district
) cf on cf.state=c.state and cf.district=c.district;

revoke all on public.national_district_coverage_summary from anon,authenticated;
grant select on public.national_district_coverage_summary to service_role;

create or replace view public.national_doctor_duplicate_candidates
with (security_invoker=true) as
select
  a.id as doctor_id_a,
  b.id as doctor_id_b,
  a.full_name as doctor_name_a,
  b.full_name as doctor_name_b,
  a.normalized_name,
  a.primary_specialty as specialty_a,
  b.primary_specialty as specialty_b,
  a.district as district_a,
  b.district as district_b,
  a.state as state_a,
  b.state as state_b
from public.national_doctors a
join public.national_doctors b
  on a.normalized_name=b.normalized_name and a.id<b.id
where a.merged_into_doctor_id is null and b.merged_into_doctor_id is null;

revoke all on public.national_doctor_duplicate_candidates from anon,authenticated;
grant select on public.national_doctor_duplicate_candidates to service_role;

create or replace view public.national_doctor_identity_candidates
with (security_invoker=true) as
select
  a.id as doctor_id_a,
  b.id as doctor_id_b,
  a.full_name as doctor_name_a,
  b.full_name as doctor_name_b,
  a.normalized_name as normalized_name_a,
  b.normalized_name as normalized_name_b,
  a.primary_specialty as specialty_a,
  b.primary_specialty as specialty_b,
  a.district as district_a,
  b.district as district_b,
  a.state as state_a,
  b.state as state_b,
  extensions.similarity(a.normalized_name,b.normalized_name) as name_similarity,
  case
    when a.normalized_name=b.normalized_name then 'exact_normalized_name'
    when exists (
      select 1
      from public.national_doctor_registrations ra
      join public.national_doctor_registrations rb
        on lower(ra.council_name)=lower(rb.council_name)
       and upper(ra.registration_number)=upper(rb.registration_number)
      where ra.doctor_id=a.id and rb.doctor_id=b.id
        and coalesce(ra.registration_number,'')<>''
    ) then 'same_council_registration'
    else 'similar_name_same_specialty'
  end as match_reason
from public.national_doctors a
join public.national_doctors b on a.id<b.id
where a.merged_into_doctor_id is null
  and b.merged_into_doctor_id is null
  and (
    a.normalized_name=b.normalized_name
    or exists (
      select 1
      from public.national_doctor_registrations ra
      join public.national_doctor_registrations rb
        on lower(ra.council_name)=lower(rb.council_name)
       and upper(ra.registration_number)=upper(rb.registration_number)
      where ra.doctor_id=a.id and rb.doctor_id=b.id
        and coalesce(ra.registration_number,'')<>''
    )
    or (
      extensions.similarity(a.normalized_name,b.normalized_name)>=0.88
      and a.primary_specialty is not null
      and lower(a.primary_specialty)=lower(b.primary_specialty)
    )
  );

revoke all on public.national_doctor_identity_candidates from anon,authenticated;
grant select on public.national_doctor_identity_candidates to service_role;

comment on table public.national_district_coverage is
  'District-by-district progress for private-sector doctor collection and government/private medical college coverage.';
comment on table public.national_medical_institution_faculty is
  'Links a single national doctor master profile to each medical college faculty or clinical appointment; retains historical/current evidence.';
comment on column public.national_doctors.recruitment_scope is
  'Separates private-sector recruitment records from college-faculty-only records and public-sector references.';
comment on column public.national_doctors.merged_into_doctor_id is
  'When a duplicate profile is reviewed and merged, points to the surviving national master doctor profile.';
