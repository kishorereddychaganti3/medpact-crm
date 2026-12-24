-- Stop the text-column fade overlay from washing out the doctor portrait.
DO $$
DECLARE d text;
BEGIN
  d := pg_get_functiondef('private.build_recruitment_poster(text,text,text,text)'::regprocedure);
  IF position('<rect x="0" y="155" width="760" height="1030" fill="url(#photoFade)"/>' in d) = 0 THEN
    RAISE EXCEPTION 'Expected photo fade overlay not found';
  END IF;
  d := replace(d,
    '<rect x="0" y="155" width="760" height="1030" fill="url(#photoFade)"/>',
    '<rect x="0" y="155" width="600" height="1030" fill="url(#photoFade)"/>');
  EXECUTE d;
END $$;

UPDATE public.recruitment_marketing_campaigns
SET poster_svg = private.build_recruitment_poster(
  specialty_name,
  required_qualification,
  concat_ws(', ', city, CASE
    WHEN upper(trim(coalesce(state,''))) IN ('TELANGANA','TS') THEN 'TS'
    WHEN upper(trim(coalesce(state,''))) IN ('ANDHRA PRADESH','AP') THEN 'AP'
    WHEN upper(trim(coalesce(state,''))) IN ('KARNATAKA','KA') THEN 'KA'
    WHEN upper(trim(coalesce(state,''))) IN ('TAMIL NADU','TN') THEN 'TN'
    ELSE NULL END),
  'https://dashboard.medpact.in' || poster_image_path
),
poster_generated_at = now()
WHERE requirement_id = 756;
