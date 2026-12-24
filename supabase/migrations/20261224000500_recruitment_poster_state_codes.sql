-- Append the Indian state/UT abbreviation beside the city in recruitment posters.
-- Keep the original city and full state in campaign metadata; only the artwork
-- displays the concise city + state-code label.

do $$
declare
  v_definition text;
  v_old text := 'coalesce(new.city, v_city, new.location), ''https://www.medpact.in'' || v_image)';
  v_new text := 'concat_ws('', '', coalesce(new.city, v_city, new.location), case upper(trim(coalesce(v_state, ''''))) ' ||
    'when ''ANDHRA PRADESH'' then ''AP'' when ''AP'' then ''AP'' ' ||
    'when ''TELANGANA'' then ''TS'' when ''TS'' then ''TS'' ' ||
    'when ''KARNATAKA'' then ''KA'' when ''KA'' then ''KA'' ' ||
    'when ''TAMIL NADU'' then ''TN'' when ''TN'' then ''TN'' ' ||
    'when ''MAHARASHTRA'' then ''MH'' when ''MH'' then ''MH'' ' ||
    'when ''KERALA'' then ''KL'' when ''KL'' then ''KL'' ' ||
    'when ''GOA'' then ''GA'' when ''GA'' then ''GA'' ' ||
    'when ''GUJARAT'' then ''GJ'' when ''GJ'' then ''GJ'' ' ||
    'when ''RAJASTHAN'' then ''RJ'' when ''RJ'' then ''RJ'' ' ||
    'when ''MADHYA PRADESH'' then ''MP'' when ''MP'' then ''MP'' ' ||
    'when ''CHHATTISGARH'' then ''CG'' when ''CG'' then ''CG'' ' ||
    'when ''ODISHA'' then ''OD'' when ''ORISSA'' then ''OD'' when ''OD'' then ''OD'' ' ||
    'when ''WEST BENGAL'' then ''WB'' when ''WB'' then ''WB'' ' ||
    'when ''BIHAR'' then ''BR'' when ''BR'' then ''BR'' ' ||
    'when ''JHARKHAND'' then ''JH'' when ''JH'' then ''JH'' ' ||
    'when ''UTTAR PRADESH'' then ''UP'' when ''UP'' then ''UP'' ' ||
    'when ''UTTARAKHAND'' then ''UK'' when ''UK'' then ''UK'' ' ||
    'when ''HARYANA'' then ''HR'' when ''HR'' then ''HR'' ' ||
    'when ''PUNJAB'' then ''PB'' when ''PB'' then ''PB'' ' ||
    'when ''HIMACHAL PRADESH'' then ''HP'' when ''HP'' then ''HP'' ' ||
    'when ''JAMMU AND KASHMIR'' then ''JK'' when ''JK'' then ''JK'' ' ||
    'when ''DELHI'' then ''DL'' when ''NCT OF DELHI'' then ''DL'' when ''DL'' then ''DL'' ' ||
    'when ''ASSAM'' then ''AS'' when ''AS'' then ''AS'' ' ||
    'when ''ARUNACHAL PRADESH'' then ''AR'' when ''AR'' then ''AR'' ' ||
    'when ''MANIPUR'' then ''MN'' when ''MN'' then ''MN'' ' ||
    'when ''MEGHALAYA'' then ''ML'' when ''ML'' then ''ML'' ' ||
    'when ''MIZORAM'' then ''MZ'' when ''MZ'' then ''MZ'' ' ||
    'when ''NAGALAND'' then ''NL'' when ''NL'' then ''NL'' ' ||
    'when ''SIKKIM'' then ''SK'' when ''SK'' then ''SK'' ' ||
    'when ''TRIPURA'' then ''TR'' when ''TR'' then ''TR'' ' ||
    'when ''ANDAMAN AND NICOBAR ISLANDS'' then ''AN'' when ''AN'' then ''AN'' ' ||
    'when ''CHANDIGARH'' then ''CH'' when ''CH'' then ''CH'' ' ||
    'when ''DADRA AND NAGAR HAVELI AND DAMAN AND DIU'' then ''DN'' when ''DN'' then ''DN'' ' ||
    'when ''LAKSHADWEEP'' then ''LD'' when ''LD'' then ''LD'' ' ||
    'when ''LADAKH'' then ''LA'' when ''LA'' then ''LA'' ' ||
    'when ''PUDUCHERRY'' then ''PY'' when ''PONDICHERRY'' then ''PY'' when ''PY'' then ''PY'' ' ||
    'else case when lower(coalesce(new.city, v_city, new.location, '''')) = ''miryalaguda'' then ''TS'' else null end end), ''https://www.medpact.in'' || v_image)';
begin
  v_definition := pg_get_functiondef('private.enqueue_recruitment_marketing_campaign()'::regprocedure);
  if position(v_old in v_definition) = 0 then
    raise exception 'Expected poster builder call was not found; trigger was not changed';
  end if;
  v_definition := replace(v_definition, v_old, v_new);
  execute v_definition;
end $$;

update public.recruitment_marketing_campaigns
set state = coalesce(state, case when lower(city) = 'miryalaguda' then 'Telangana' else state end),
    poster_svg = private.build_recruitment_poster(
      specialty_name,
      required_qualification,
      concat_ws(', ', city, case
        when upper(trim(coalesce(state,''))) in ('TELANGANA','TS') then 'TS'
        when upper(trim(coalesce(state,''))) in ('ANDHRA PRADESH','AP') then 'AP'
        else null
      end),
      'https://www.medpact.in' || poster_image_path
    ),
    poster_generated_at = now()
where requirement_id = 756;
