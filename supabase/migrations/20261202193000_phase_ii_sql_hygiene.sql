create function private.default_quote(item_id uuid,vendor_id uuid,role_name text)returns jsonb language plpgsql security definer set search_path='' as $$begin
return private.quote_line(jsonb_build_object('item_id',item_id,'quantity',1),vendor_id,role_name);
exception when raise_exception then return null;end$$;
revoke all on function private.default_quote(uuid,uuid,text)from public,authenticated;
do $$declare source text;signature text;begin
foreach signature in array array['private.commerce_dispatch(text,jsonb)','private.features(text,jsonb)','private.discovery(text,jsonb)','private.quote_line(jsonb,uuid,text)','private.cart_update(jsonb)','private.menu_save(jsonb)','private.demo_scenario(jsonb)']loop
 select pg_get_functiondef(signature::regprocedure)into source;
 source:=replace(source,'snapshots jsonb:=''[]''','snapshots jsonb:=''[]''::jsonb');
 source:=replace(source,'current_lines jsonb:=''[]''','current_lines jsonb:=''[]''::jsonb');
 source:=replace(source,'choices jsonb:=''[]''','choices jsonb:=''[]''::jsonb');
 source:=replace(source,'options jsonb:=''[]''','options jsonb:=''[]''::jsonb');
 source:=replace(source,'canonical text[]:=''{}''','canonical text[]:=''{}''::text[]');
 source:=replace(source,'labels text[]:=''{}''','labels text[]:=''{}''::text[]');
 source:=replace(source,'ids text[]:=''{}''','ids text[]:=''{}''::text[]');
 source:=replace(source,'vid uuid:=''10000000-0000-4000-8000-000000000001''','vid uuid:=''10000000-0000-4000-8000-000000000001''::uuid');
 if signature='private.commerce_dispatch(text,jsonb)'then source:=replace(replace(replace(source,'for n in 1..288','for offer_attempt in 1..288'),'for n in 1..10','for pickup_attempt in 1..10'),'for q in 1..(line','for portion_index in 1..(line');end if;
 if signature='private.features(text,jsonb)'then source:=replace(source,'gid uuid;','');end if;
 if signature='private.menu_save(jsonb)'then source:=replace(source,'gid text;','');end if;
 if signature='private.demo_scenario(jsonb)'then source:=replace(source,'i int;added int;','added int;');end if;
 if signature='private.quote_line(jsonb,uuid,text)'then
  source:=replace(replace(replace(source,'count_selected int;',''),'count_selected:=0;',''),'select * into i from public.menu_items','if role_name not in(''student'',''manager'',''operator'')then raise exception ''ORDER_PERMISSION'';end if;select * into i from public.menu_items');
 end if;
 if signature='private.discovery(text,jsonb)'then
  source:=replace(source,'category<>''QA'' and price<=budget','category<>''QA'' and coalesce((private.default_quote(id,v.id,m.role)->>''price'')::int,2147483647)<=budget and (not coalesce((payload->>''vegetarian'')::boolean,false)or vegetarian)');
  source:=replace(source,'and stock>walk_in_stock)then reason:=''STOCK''','and coalesce((private.default_quote(id,v.id,m.role)->>''stock_quantity'')::int,2147483647)<=stock-walk_in_stock)then reason:=''STOCK''');
 end if;
 execute source;
end loop;end$$;
