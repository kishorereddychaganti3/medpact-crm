-- Use a light specialty badge with dark blue lettering for a cleaner, softer poster.
DO $$
DECLARE d text;
BEGIN
 d := pg_get_functiondef('private.build_recruitment_poster(text,text,text,text)'::regprocedure);
 d := replace(d, '<rect x="55" y="470" width="565" height="170" rx="34" fill="url(#brandBlue)"/>',
                 '<rect x="55" y="470" width="565" height="170" rx="34" fill="#d9f1fc" stroke="#8bd5ef" stroke-width="3"/>');
 d := replace(d, 'font-weight="700" fill="#ffffff">', 'font-weight="700" fill="#075b9c">');
 d := replace(d, 'fill="#075b9c">+91-9542667667</text>', 'fill="#ffffff">+91-9542667667</text>');
 EXECUTE d;
END $$;

UPDATE public.recruitment_marketing_campaigns
SET poster_svg = private.build_recruitment_poster(
 specialty_name, required_qualification,
 concat_ws(', ', city, CASE
  WHEN upper(trim(coalesce(state,''))) IN ('TELANGANA','TS') THEN 'TS'
  WHEN upper(trim(coalesce(state,''))) IN ('ANDHRA PRADESH','AP') THEN 'AP'
  WHEN upper(trim(coalesce(state,''))) IN ('KARNATAKA','KA') THEN 'KA'
  WHEN upper(trim(coalesce(state,''))) IN ('TAMIL NADU','TN') THEN 'TN'
  ELSE NULL END),
 'https://dashboard.medpact.in' || poster_image_path
), poster_generated_at=now()
WHERE requirement_id=756;
