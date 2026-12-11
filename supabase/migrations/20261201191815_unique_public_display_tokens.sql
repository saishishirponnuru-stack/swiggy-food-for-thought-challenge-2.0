-- A public token identifies exactly one order at an outlet on a business day.
create unique index orders_public_token_day on public.orders
  (vendor_id, ((slot at time zone 'Asia/Kolkata')::date), token);

do $$
declare source text;
begin
  select pg_get_functiondef('private.commerce_dispatch(text,jsonb)'::regprocedure) into source;
  if position('oid:=gen_random_uuid();' in source)=0 or
     position('upper(substr(replace(oid::text,''-'',''''),1,5))' in source)=0 then
    raise exception 'Expected order token generator was not found';
  end if;
  -- The dispatcher holds the vendor advisory lock throughout admission.
  source:=replace(source,'oid:=gen_random_uuid();',
    'oid:=gen_random_uuid();
     code:=upper(substr(replace(oid::text,''-'',''''),1,6));
     while exists(select 1 from public.orders where vendor_id=vid
       and (slot at time zone ''Asia/Kolkata'')::date=(s at time zone ''Asia/Kolkata'')::date
       and token=code) loop
       code:=upper(substr(replace(gen_random_uuid()::text,''-'',''''),1,6));
     end loop;');
  source:=replace(source,'upper(substr(replace(oid::text,''-'',''''),1,5))','code');
  execute source;
end $$;
