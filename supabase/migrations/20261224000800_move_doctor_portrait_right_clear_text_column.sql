-- Keep doctor portraits in a dedicated right-hand column so they never sit behind poster copy.
DO $$
DECLARE d text;
BEGIN
  d := pg_get_functiondef('private.build_recruitment_poster(text,text,text,text)'::regprocedure);
  d := replace(d, '<rect x="430" y="155" width="650" height="1030" rx="0"/>', '<rect x="600" y="155" width="480" height="1030" rx="0"/>');
  d := replace(d, 'x="430" y="155" width="650" height="1030" preserveAspectRatio="xMidYMin slice"', 'x="600" y="155" width="480" height="1030" preserveAspectRatio="xMidYMin slice"');
  IF d = pg_get_functiondef('private.build_recruitment_poster(text,text,text,text)'::regprocedure) THEN
    RAISE EXCEPTION 'Expected portrait layout not found';
  END IF;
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
