-- Automatic Medpact recruitment poster generation.
-- The requirements trigger now creates the SVG poster synchronously for any
-- authorized CRM user. Gynecology/obstetrics always uses a female doctor.
-- Other specialties use a deterministic mixed-gender selection.

alter table public.recruitment_marketing_campaigns
  add column if not exists poster_svg text,
  add column if not exists poster_gender text check (poster_gender in ('male','female')),
  add column if not exists poster_image_path text,
  add column if not exists poster_generated_at timestamptz;

create or replace function private.xml_escape(value text)
returns text
language sql
immutable
set search_path = pg_catalog
as $$
  select replace(replace(replace(replace(replace(coalesce(value, ''), '&', '&amp;'), '<', '&lt;'), '>', '&gt;'), '"', '&quot;'), '''', '&apos;');
$$;

create or replace function private.build_recruitment_poster(
  p_specialty text,
  p_qualification text,
  p_city text,
  p_image_path text
)
returns text
language plpgsql
immutable
set search_path = pg_catalog, private
as $$
declare
  v_specialty text := private.xml_escape(coalesce(nullif(trim(p_specialty), ''), 'Medical Specialist'));
  v_qualification text := private.xml_escape(coalesce(nullif(trim(p_qualification), ''), 'Qualification not provided'));
  v_city text := private.xml_escape(coalesce(nullif(trim(p_city), ''), 'Location to be confirmed'));
  v_image text := private.xml_escape(p_image_path);
  v_qual1 text;
  v_qual2 text;
begin
  if length(v_qualification) > 42 then
    v_qual1 := left(v_qualification, 42);
    v_qual2 := substr(v_qualification, 43, 60);
  else
    v_qual1 := v_qualification;
    v_qual2 := '';
  end if;

  return
  '<svg xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" width="1024" height="1536" viewBox="0 0 1024 1536">' ||
  '<defs><linearGradient id="bg" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#ffffff"/><stop offset="1" stop-color="#c9ebff"/></linearGradient><linearGradient id="blue" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#0862a7"/><stop offset="1" stop-color="#0879bd"/></linearGradient><linearGradient id="fade" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#eaf7ff" stop-opacity="0"/><stop offset="1" stop-color="#c8eaff" stop-opacity=".9"/></linearGradient></defs>' ||
  '<rect width="1024" height="1536" fill="url(#bg)"/><path d="M0 0H1024V1536H0Z" fill="url(#fade)"/>' ||
  '<image href="' || v_image || '" x="440" y="245" width="584" height="1080" preserveAspectRatio="xMidYMid meet"/>' ||
  '<rect x="0" y="0" width="610" height="1280" fill="url(#bg)" opacity=".35"/>' ||
  '<text x="58" y="225" font-family="cursive" font-size="82" font-style="italic" fill="#123b68">We Are</text>' ||
  '<text x="58" y="355" font-family="Arial, sans-serif" font-size="132" font-weight="800" fill="#0964a9">Hiring</text>' ||
  '<rect x="58" y="400" width="535" height="88" rx="44" fill="url(#blue)"/>' ||
  '<text x="325" y="458" text-anchor="middle" font-family="Arial, sans-serif" font-size="38" font-weight="700" fill="#ffffff">' || v_specialty || '</text>' ||
  '<text x="64" y="565" font-family="Arial, sans-serif" font-size="34" font-weight="700" fill="#172f4d">Qualification:</text>' ||
  '<text x="64" y="610" font-family="Arial, sans-serif" font-size="31" fill="#172f4d">' || v_qual1 || '</text>' ||
  case when v_qual2 <> '' then '<text x="64" y="650" font-family="Arial, sans-serif" font-size="31" fill="#172f4d">' || v_qual2 || '</text>' else '' end ||
  '<text x="64" y="755" font-family="Arial, sans-serif" font-size="48" font-weight="800" fill="#0863a7">' || v_city || '</text>' ||
  '<path d="M64 780H510" stroke="#69c5e8" stroke-width="7"/>' ||
  '<text x="64" y="865" font-family="Arial, sans-serif" font-size="39" font-weight="800" fill="#0863a7">SEND YOUR CV TO</text>' ||
  '<text x="64" y="920" font-family="Arial, sans-serif" font-size="35" fill="#122d4d">info@medpact.in</text>' ||
  '<text x="64" y="1005" font-family="Arial, sans-serif" font-size="30" font-weight="700" fill="#0863a7">For More Information:</text>' ||
  '<circle cx="91" cy="1060" r="27" fill="#0863a7"/><text x="91" y="1072" text-anchor="middle" font-family="Arial" font-size="30" fill="#ffffff">☎</text>' ||
  '<text x="132" y="1072" font-family="Arial, sans-serif" font-size="31" font-weight="700" fill="#123b68">+91-9542667667</text>' ||
  '<rect x="0" y="1290" width="1024" height="160" fill="#075b9c"/>' ||
  '<text x="60" y="1385" font-family="Arial, sans-serif" font-size="35" font-weight="700" fill="#ffffff">☎  +91-9542667667</text>' ||
  '<path d="M500 1340V1410" stroke="#ffffff" stroke-width="2" opacity=".8"/>' ||
  '<rect x="540" y="1270" width="484" height="200" rx="95" fill="#ffffff"/>' ||
  '<image href="https://www.medpact.in/medpact-recruitment-logo.png" x="570" y="1300" width="420" height="140" preserveAspectRatio="xMidYMid meet"/>' ||
  '</svg>';
end;
$$;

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
  v_gender text;
  v_image text;
  v_male_images text[] := array[
    '/poster-doctors/doctor-01-male-surgeon.png',
    '/poster-doctors/doctor-03-male-radiologist.png',
    '/poster-doctors/doctor-05-male-doctor.png',
    '/poster-doctors/doctor-07-male-surgeon.png',
    '/poster-doctors/doctor-09-male-physician.png'
  ];
  v_female_images text[] := array[
    '/poster-doctors/doctor-02-female-physician.png',
    '/poster-doctors/doctor-04-female-pediatrician.png',
    '/poster-doctors/doctor-06-female-doctor.png',
    '/poster-doctors/doctor-08-female-doctor.png',
    '/poster-doctors/doctor-10-female-surgeon.png'
  ];
  v_index integer;
  v_qualification_ready boolean;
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

  v_qualification_ready := nullif(trim(new.required_qualification), '') is not null;

  if lower(coalesce(v_specialty_name, '')) like '%gynec%' or lower(coalesce(v_specialty_name, '')) like '%gynaec%' or lower(coalesce(v_specialty_name, '')) like '%obstetric%' then
    v_gender := 'female';
  else
    v_gender := case when mod(abs(hashtext(new.id::text)::bigint), 2) = 0 then 'male' else 'female' end;
  end if;

  v_index := mod(abs(hashtext(new.id::text || ':doctor')::bigint), 5)::integer + 1;
  if v_gender = 'female' then
    v_image := v_female_images[v_index];
  else
    v_image := v_male_images[v_index];
  end if;

  insert into public.recruitment_marketing_campaigns (
    requirement_id, hospital_id, specialty_id, hospital_name, specialty_name,
    city, state, positions, experience_required, salary_min, salary_max,
    required_qualification, requirement_status, campaign_status, paused_at, updated_at,
    poster_gender, poster_image_path, poster_svg, poster_generated_at
  )
  values (
    new.id, new.hospital_id, new.specialty_id, v_hospital_name, v_specialty_name,
    coalesce(new.city, v_city, new.location), coalesce(new.state, v_state),
    new.positions, new.experience_required, new.salary_min, new.salary_max,
    new.required_qualification, coalesce(new.status, 'Open'),
    case when v_qualification_ready then 'creative_ready' else 'awaiting_creative' end,
    null, now(),
    case when v_qualification_ready then v_gender else null end,
    case when v_qualification_ready then v_image else null end,
    case when v_qualification_ready then private.build_recruitment_poster(v_specialty_name, new.required_qualification, coalesce(new.city, v_city, new.location), 'https://www.medpact.in' || v_image) else null end,
    case when v_qualification_ready then now() else null end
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
            then excluded.campaign_status
          else public.recruitment_marketing_campaigns.campaign_status
        end,
        paused_at = null,
        updated_at = now(),
        poster_gender = excluded.poster_gender,
        poster_image_path = excluded.poster_image_path,
        poster_svg = excluded.poster_svg,
        poster_generated_at = excluded.poster_generated_at;

  return new;
end;
$$;
