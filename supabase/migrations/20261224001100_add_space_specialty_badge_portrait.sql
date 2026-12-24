-- Narrow the specialty badge to leave a visible gap before the doctor's portrait.
DO $$
DECLARE d text;
BEGIN
 d := pg_get_functiondef('private.build_recruitment_poster(text,text,text,text)'::regprocedure);
 IF position('width="565" height="170"' in d) = 0 THEN
   RAISE EXCEPTION 'Specialty badge width pattern not found';
 END IF;
 d := replace(d, 'width="565" height="170"', 'width="500" height="170"');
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
WHERE requirement_id = 756;
