-- Anchor portrait images to the top of the image frame so doctors' faces are not cropped.
DO $$
DECLARE d text;
BEGIN
  d := pg_get_functiondef('private.build_recruitment_poster(text,text,text,text)'::regprocedure);
  IF position('xMidYMid slice' in d) = 0 THEN
    RAISE EXCEPTION 'Expected portrait crop setting not found';
  END IF;
  d := replace(d, 'xMidYMid slice', 'xMidYMin slice');
  EXECUTE d;
END $$;

UPDATE public.recruitment_marketing_campaigns
SET poster_svg = replace(poster_svg, 'xMidYMid slice', 'xMidYMin slice'),
    poster_generated_at = now()
WHERE poster_svg LIKE '%xMidYMid slice%';
