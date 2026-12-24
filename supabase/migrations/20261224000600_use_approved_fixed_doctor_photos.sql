-- Use only the two approved permanent Medpact doctor photographs.
-- Gynecology/obstetrics remain female; other specialties retain deterministic gender assignment.

CREATE OR REPLACE FUNCTION private.enqueue_recruitment_marketing_campaign()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path TO 'pg_catalog', 'public', 'private'
AS $function$
declare
  v_hospital_name text;
  v_specialty_name text;
  v_city text;
  v_state text;
  v_gender text;
  v_image text;
begin
  if lower(coalesce(new.status, '')) <> 'open' or coalesce(new.is_active, true) is not true then
    update public.recruitment_marketing_campaigns
       set campaign_status = case when campaign_status in ('published','partially_published','publishing') then campaign_status else 'paused' end,
           requirement_status = coalesce(new.status, 'Unknown'), paused_at = now(), updated_at = now()
     where requirement_id = new.id and campaign_status not in ('published','partially_published','publishing','cancelled');
    return new;
  end if;

  select h.hospital_name, coalesce(new.city, h.city), coalesce(new.state, h.state)
    into v_hospital_name, v_city, v_state from public.hospitals h where h.id = new.hospital_id;
  select s.name into v_specialty_name from public.specialties s where s.id = new.specialty_id;

  if lower(coalesce(v_specialty_name, '')) like '%gynec%'
     or lower(coalesce(v_specialty_name, '')) like '%gynaec%'
     or lower(coalesce(v_specialty_name, '')) like '%obstetric%' then
    v_gender := 'female';
  else
    v_gender := case when mod(abs(hashtext(new.id::text)::bigint), 2) = 0 then 'male' else 'female' end;
  end if;

  v_image := case when v_gender = 'female'
    then '/poster-doctors/approved-female.jpg'
    else '/poster-doctors/approved-male.jpg' end;

  insert into public.recruitment_marketing_campaigns (
    requirement_id, hospital_id, specialty_id, hospital_name, specialty_name, city, state,
    positions, experience_required, salary_min, salary_max, required_qualification,
    requirement_status, campaign_status, paused_at, updated_at, poster_gender, poster_image_path,
    poster_svg, poster_generated_at
  )
  values (
    new.id, new.hospital_id, new.specialty_id, v_hospital_name, v_specialty_name,
    coalesce(new.city, v_city, new.location), coalesce(new.state, v_state),
    new.positions, new.experience_required, new.salary_min, new.salary_max,
    coalesce(nullif(trim(new.required_qualification), ''), 'Qualification as per hospital requirement'),
    coalesce(new.status, 'Open'), 'creative_ready', null, now(), v_gender, v_image,
    private.build_recruitment_poster(
      v_specialty_name,
      coalesce(nullif(trim(new.required_qualification), ''), 'Qualification as per hospital requirement'),
      concat_ws(', ', coalesce(new.city, v_city, new.location),
        case upper(trim(coalesce(v_state, '')))
          when 'ANDHRA PRADESH' then 'AP' when 'AP' then 'AP'
          when 'TELANGANA' then 'TS' when 'TS' then 'TS'
          when 'KARNATAKA' then 'KA' when 'KA' then 'KA'
          when 'TAMIL NADU' then 'TN' when 'TN' then 'TN'
          when 'MAHARASHTRA' then 'MH' when 'MH' then 'MH'
          when 'KERALA' then 'KL' when 'KL' then 'KL'
          when 'GOA' then 'GA' when 'GA' then 'GA'
          when 'GUJARAT' then 'GJ' when 'GJ' then 'GJ'
          when 'RAJASTHAN' then 'RJ' when 'RJ' then 'RJ'
          when 'MADHYA PRADESH' then 'MP' when 'MP' then 'MP'
          when 'CHHATTISGARH' then 'CG' when 'CG' then 'CG'
          when 'ODISHA' then 'OD' when 'ORISSA' then 'OD' when 'OD' then 'OD'
          when 'WEST BENGAL' then 'WB' when 'WB' then 'WB'
          when 'BIHAR' then 'BR' when 'BR' then 'BR'
          when 'JHARKHAND' then 'JH' when 'JH' then 'JH'
          when 'UTTAR PRADESH' then 'UP' when 'UP' then 'UP'
          when 'UTTARAKHAND' then 'UK' when 'UK' then 'UK'
          when 'HARYANA' then 'HR' when 'HR' then 'HR'
          when 'PUNJAB' then 'PB' when 'PB' then 'PB'
          when 'HIMACHAL PRADESH' then 'HP' when 'HP' then 'HP'
          when 'JAMMU AND KASHMIR' then 'JK' when 'JK' then 'JK'
          when 'DELHI' then 'DL' when 'NCT OF DELHI' then 'DL' when 'DL' then 'DL'
          when 'ASSAM' then 'AS' when 'AS' then 'AS'
          when 'ARUNACHAL PRADESH' then 'AR' when 'AR' then 'AR'
          when 'MANIPUR' then 'MN' when 'MN' then 'MN'
          when 'MEGHALAYA' then 'ML' when 'ML' then 'ML'
          when 'MIZORAM' then 'MZ' when 'MZ' then 'MZ'
          when 'NAGALAND' then 'NL' when 'NL' then 'NL'
          when 'SIKKIM' then 'SK' when 'SK' then 'SK'
          when 'TRIPURA' then 'TR' when 'TR' then 'TR'
          when 'ANDAMAN AND NICOBAR ISLANDS' then 'AN' when 'AN' then 'AN'
          when 'CHANDIGARH' then 'CH' when 'CH' then 'CH'
          when 'DADRA AND NAGAR HAVELI AND DAMAN AND DIU' then 'DN' when 'DN' then 'DN'
          when 'LAKSHADWEEP' then 'LD' when 'LD' then 'LD'
          when 'LADAKH' then 'LA' when 'LA' then 'LA'
          when 'PUDUCHERRY' then 'PY' when 'PONDICHERRY' then 'PY' when 'PY' then 'PY'
          else case when lower(coalesce(new.city, v_city, new.location, '')) = 'miryalaguda' then 'TS' else null end
        end),
      'https://dashboard.medpact.in' || v_image
    ), now()
  )
  on conflict (requirement_id) do update set
    hospital_id = excluded.hospital_id, specialty_id = excluded.specialty_id,
    hospital_name = excluded.hospital_name, specialty_name = excluded.specialty_name,
    city = excluded.city, state = excluded.state, positions = excluded.positions,
    experience_required = excluded.experience_required, salary_min = excluded.salary_min,
    salary_max = excluded.salary_max, required_qualification = excluded.required_qualification,
    requirement_status = excluded.requirement_status,
    campaign_status = case when public.recruitment_marketing_campaigns.campaign_status = 'paused'
      then excluded.campaign_status else public.recruitment_marketing_campaigns.campaign_status end,
    paused_at = null, updated_at = now(), poster_gender = excluded.poster_gender,
    poster_image_path = excluded.poster_image_path, poster_svg = excluded.poster_svg,
    poster_generated_at = excluded.poster_generated_at;
  return new;
end;
$function$;

-- Refresh only the active test poster, not the historical campaign set.
update public.recruitment_marketing_campaigns
set poster_image_path = case when poster_gender = 'female' then '/poster-doctors/approved-female.jpg' else '/poster-doctors/approved-male.jpg' end,
    poster_svg = private.build_recruitment_poster(
      specialty_name, required_qualification,
      concat_ws(', ', city, case when upper(trim(coalesce(state,''))) in ('TELANGANA','TS') then 'TS'
        when upper(trim(coalesce(state,''))) in ('ANDHRA PRADESH','AP') then 'AP' else null end),
      'https://dashboard.medpact.in' || case when poster_gender = 'female' then '/poster-doctors/approved-female.jpg' else '/poster-doctors/approved-male.jpg' end
    ),
    poster_generated_at = now()
where requirement_id = 756;
