alter table public.vendors add constraint valid_week_days check(working_days<@array[1,2,3,4,5,6,7]);
create function private.menu_import(payload jsonb)returns jsonb language plpgsql security definer set search_path='' as $$
declare m public.memberships;row jsonb;i public.menu_items;change int;processed int:=0;begin
select * into m from public.memberships where user_id=auth.uid();
if m.role not in('manager','operator')or m.vendor_id is null then raise exception 'MANAGER_REQUIRED';end if;
if jsonb_typeof(payload->'rows')<>'array' or jsonb_array_length(payload->'rows')not between 1 and 100 then raise exception 'INVALID_IMPORT';end if;
if length(payload->>'reason')not between 5 and 200 then raise exception 'IMPORT_REASON_REQUIRED';end if;
if(select count(*)<>count(distinct x->>'id')from jsonb_array_elements(payload->'rows')x)then raise exception 'DUPLICATE_ITEM';end if;
perform pg_advisory_xact_lock(hashtextextended(m.vendor_id::text,0));
for row in select * from jsonb_array_elements(payload->'rows')order by value->>'id' loop
 select * into i from public.menu_items where id=(row->>'id')::uuid and vendor_id=m.vendor_id for update;
 if i.id is null then raise exception 'ITEM_SCOPE';end if;
 if length(row->>'name')not between 2 and 100 or length(row->>'description')not between 3 and 500 or (row->>'price')::int not between 100 and 100000 or (row->>'stock')::int not between 0 and 10000 or row->>'category'not in('Breakfast','Meals','Snacks','Drinks')or row->>'image'not in('dosa','meals','idli','rice','samosa','chai','pesarattu','lime')then raise exception 'INVALID_MENU_ROW';end if;
 change:=(row->>'stock')::int-i.stock;
 update public.menu_items set name=row->>'name',description=row->>'description',category=row->>'category',price=(row->>'price')::int,stock=(row->>'stock')::int,vegetarian=(row->>'vegetarian')::boolean,active=(row->>'active')::boolean,station=row->>'station',minutes=(row->>'minutes')::int,image=row->>'image'where id=i.id;
 if change<>0 then insert into public.stock_ledger(item_id,delta,reason,actor)values(i.id,change,'CSV import: '||(payload->>'reason'),m.user_id);end if;
 processed:=processed+1;
end loop;
insert into public.audit_events(vendor_id,actor,action,detail)values(m.vendor_id,m.user_id,'MENU_IMPORT',jsonb_build_object('rows',processed,'reason',payload->>'reason'));
return jsonb_build_object('rows',processed);end$$;
revoke all on function private.menu_import(jsonb)from public,authenticated;
do $$declare source text;begin
select pg_get_functiondef('private.dispatch(text,jsonb)'::regprocedure)into source;
execute replace(source,'return private.commerce_dispatch(action,payload);','if action=''menu_import'' then return private.menu_import(payload);end if;return private.commerce_dispatch(action,payload);');
select pg_get_functiondef('private.commerce_dispatch(text,jsonb)'::regprocedure)into source;
source:=replace(source,'update public.stations set paused=(payload->>''paused'')::boolean where vendor_id=vid and id=payload->>''station'';',
'if payload ? ''parallel'' then
 cap:=(payload->>''parallel'')::int;n:=(payload->>''walk_in'')::int;
 if cap not between 1 and 20 or n<0 or n>=cap then raise exception ''INVALID_CAPACITY'';end if;
 if exists(select 1 from public.allocations a join public.orders x on x.id=a.order_id where a.vendor_id=vid and a.station=payload->>''station'' and a.minute>=private.demo_now() and x.reservation in(''ACTIVE'',''COMMITTED'')group by a.minute having sum(a.units)>cap or sum(a.units)filter(where x.channel=''digital'')>cap-n)then raise exception ''CAPACITY_COMMITTED: existing commitments must be preserved'';end if;
 update public.stations set parallel=cap,walk_in=n where vendor_id=vid and id=payload->>''station'';
end if;
update public.stations set paused=(payload->>''paused'')::boolean where vendor_id=vid and id=payload->>''station'';');execute source;end$$;
