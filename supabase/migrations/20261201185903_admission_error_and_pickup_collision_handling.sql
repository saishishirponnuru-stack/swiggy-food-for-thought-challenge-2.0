do $$declare source text;begin
select pg_get_functiondef('private.commerce_dispatch(text,jsonb)'::regprocedure)into source;
source:=replace(source,'when others then null;','when raise_exception then null;');
source:=replace(source,
'code:=lpad(((''x''||encode(extensions.gen_random_bytes(4),''hex''))::bit(32)::bigint%1000000)::text,6,''0'');',
'allocated:=false;
for n in 1..10 loop
 code:=lpad(((''x''||encode(extensions.gen_random_bytes(4),''hex''))::bit(32)::bigint%1000000)::text,6,''0'');
 if not exists(select 1 from private.pickup_tokens where vendor_id=vid and day=(o.slot at time zone ''Asia/Kolkata'')::date and manual_code=code and order_id<>o.id)then allocated:=true;exit;end if;
end loop;
if not allocated then raise exception ''PICKUP_CODE_UNAVAILABLE: retry issuing the pass'';end if;');
execute source;end$$;
