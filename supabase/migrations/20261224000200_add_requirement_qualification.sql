-- Add explicit required qualification to requirements and marketing campaigns.
-- Existing requirements remain unchanged; future campaign triggers copy this field.

alter table public.requirements
  add column if not exists required_qualification text;

alter table public.recruitment_marketing_campaigns
  add column if not exists required_qualification text;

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
    required_qualification, requirement_status, campaign_status, paused_at, updated_at
  )
  values (
    new.id, new.hospital_id, new.specialty_id, v_hospital_name, v_specialty_name,
    coalesce(new.city, v_city, new.location), coalesce(new.state, v_state),
    new.positions, new.experience_required, new.salary_min, new.salary_max,
    new.required_qualification, coalesce(new.status, 'Open'), 'awaiting_creative', null, now()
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
        required_qualification = excluded.required_qualification,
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

drop trigger if exists trg_enqueue_recruitment_marketing_campaign on public.requirements;
create trigger trg_enqueue_recruitment_marketing_campaign
after insert or update of status, is_active, hospital_id, specialty_id, city, state, positions, experience_required, salary_min, salary_max, required_qualification
on public.requirements
for each row
execute function private.enqueue_recruitment_marketing_campaign();

comment on column public.requirements.required_qualification is
  'Qualification required for this vacancy; used verbatim in recruitment marketing creatives.';
comment on column public.recruitment_marketing_campaigns.required_qualification is
  'Qualification copied from the source requirement for recruitment marketing creative generation.';
