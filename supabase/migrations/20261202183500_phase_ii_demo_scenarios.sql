-- Local, explicitly additive operator fixtures. No truncation, identity impersonation or status fabrication.
create table private.scenario_runs(id uuid primary key default gen_random_uuid(),actor uuid not null references auth.users,request_id uuid not null,scenario text not null,base timestamptz not null,result jsonb not null,created_at timestamptz not null default clock_timestamp(),unique(actor,request_id));
alter table private.scenario_runs enable row level security;
create function private.demo_scenario(payload jsonb)returns jsonb language plpgsql security definer set search_path='' as $$
declare m public.memberships;previous private.scenario_runs;kind text:=payload->>'scenario';base timestamptz:=(payload->>'base')::timestamptz;request_id uuid:=(payload->>'request_id')::uuid;source_ids uuid[]:=array['30000000-0000-4000-8000-000000000001','30000000-0000-4000-8000-000000000010','30000000-0000-4000-8000-000000000030','30000000-0000-4000-8000-000000000020']::uuid[];fixture_ids uuid[]:=array['60000000-0000-4000-8000-000000000001','60000000-0000-4000-8000-000000000002','60000000-0000-4000-8000-000000000003','60000000-0000-4000-8000-000000000004']::uuid[];i int;added int;result jsonb;drop_result jsonb;begin
select * into m from public.memberships where user_id=auth.uid();
if m.role is distinct from 'operator' or not exists(select 1 from public.campuses where id=m.campus_id and dataset='demo')then raise exception 'DEMO_ONLY';end if;
if kind is null or kind not in('breakfast','lunch','collection','budget','together','drop','rewards','capacity','pickup','twin')or base is null or base not between '2026-01-01'::timestamptz and '2028-01-01'::timestamptz or request_id is null then raise exception 'INVALID_SCENARIO';end if;
perform pg_advisory_xact_lock(hashtextextended(m.vendor_id::text,0));
select * into previous from private.scenario_runs r where r.actor=m.user_id and r.request_id=(payload->>'request_id')::uuid;
if found then return previous.result;end if;
-- Reuse four clearly identified fixtures. Existing catalogue rows and their stock are untouched.
for i in 1..4 loop
 insert into public.menu_items(id,vendor_id,name,description,category,price,stock,station,minutes,vegetarian,active,image,sort,dietary,allergens,keywords,configuration,available_from,available_to,available_days)
 select fixture_ids[i],vendor_id,'Demo · '||name,'Isolated fictional competition scenario fixture. '||description,category,case i when 1 then 2500 when 2 then 6000 when 3 then 1000 else 2000 end,0,station,minutes,vegetarian,true,image,200+i,dietary,allergens,keywords,configuration,available_from,available_to,available_days from public.menu_items where id=source_ids[i] on conflict(id)do nothing;
 select greatest(0,40-stock)into added from public.menu_items where id=fixture_ids[i]for update;
 if added>0 then update public.menu_items set stock=stock+added where id=fixture_ids[i];insert into public.stock_ledger(item_id,delta,reason,actor)values(fixture_ids[i],added,'Additive fictional competition scenario top-up',m.user_id);end if;
end loop;
update private.demo_clock set base=(payload->>'base')::timestamptz,started=clock_timestamp()where id;
if kind='drop' then drop_result:=private.features('batch_create',jsonb_build_object('title','Demo · fresh snack batch','item_id',fixture_ids[4],'quantity_cap',10,'walk_in_stock',5,'collection_start',base+interval '30 minutes','collection_end',base+interval '50 minutes'));end if;
result:=jsonb_build_object('scenario',kind,'now',private.demo_now(),'items',fixture_ids,'drop',drop_result,'note','Four labelled scenario dishes reused with audited minimum stock. Existing orders and menu balances preserved. Complete the scenario using real authorized roles.');
insert into private.scenario_runs(actor,request_id,scenario,base,result)values(m.user_id,(payload->>'request_id')::uuid,kind,base,result);
insert into public.audit_events(vendor_id,actor,action,detail)values(m.vendor_id,m.user_id,'DEMO_SCENARIO',jsonb_build_object('scenario',kind,'base',base,'fixtures',fixture_ids));return result;end$$;
revoke all on function private.demo_scenario(jsonb)from public,authenticated;
do $$declare source text;begin select pg_get_functiondef('private.dispatch(text,jsonb)'::regprocedure)into source;source:=replace(source,'return private.commerce_dispatch(action,payload);','if action=''demo_scenario''then return private.demo_scenario(payload);end if;return private.commerce_dispatch(action,payload);');execute source;end$$;
