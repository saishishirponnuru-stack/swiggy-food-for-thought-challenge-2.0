-- One real, repeatable recording schedule. Conflict keys identify campaigns, not products.
alter table public.food_batches add column recording_key text unique;
do $$ declare src text;begin
select pg_get_functiondef('private.demo_scenario(jsonb)'::regprocedure) into src;
src:=replace(src,'insert into private.scenario_runs', $campaigns$
insert into public.food_batches(vendor_id,item_id,title,collection_start,collection_end,quantity_cap,walk_in_stock,release_at,recording_key)
select m.vendor_id, food::uuid,title,starts,starts+interval '30 minutes',10,1,starts-interval '30 minutes',
  date_local::text||':'||food
from (select ((payload->>'base')::timestamptz at time zone 'Asia/Kolkata')::date as date_local) d
cross join (values ('20000000-0000-4000-8000-000000000003','Breakfast idli special','09:30'::time),
 ('30000000-0000-4000-8000-000000000030','Filter coffee break','10:20'::time),
 ('20000000-0000-4000-8000-000000000002','Lunch special','12:45'::time),
 ('20000000-0000-4000-8000-000000000005','Fresh samosa batch','15:20'::time)) c(food,title,at_time)
cross join lateral(select (date_local+at_time) at time zone 'Asia/Kolkata' starts) t
join public.vendors v on v.id=m.vendor_id
where extract(isodow from date_local)::int=any(v.working_days) and not date_local=any(v.holidays)
 and extract(hour from at_time)*60+extract(minute from at_time) between v.open_minute+10 and v.close_minute-30
on conflict(recording_key)do nothing;
insert into private.scenario_runs$campaigns$);
execute src;
end $$;
-- Shared walkthrough identity can never acquire operational privileges, even indirectly.
create function private.walkthrough_membership_guard() returns trigger language plpgsql security definer set search_path='' as $$
begin
 if new.role<>'student' and exists(select 1 from auth.users where id=new.user_id and email='walkthrough@campus.test') then raise exception 'STUDENT_ONLY';end if;
 return new;
end $$;
revoke all on function private.walkthrough_membership_guard() from public;
create trigger walkthrough_student_only before insert or update on public.memberships for each row execute function private.walkthrough_membership_guard();

alter table public.orders add column internal_fixture boolean not null default false;
create function private.fixture_order(items jsonb,actor uuid) returns boolean language sql stable set search_path='' as $$
 select exists(select 1 from jsonb_array_elements(items) l join public.menu_items i on i.id::text=l->>'item_id' where i.internal_fixture)
 or exists(select 1 from auth.users u where u.id=actor and (u.email like 'phase2%@campus.test' or u.email like 'qa-%@campus.test'))
$$;
revoke all on function private.fixture_order(jsonb,uuid) from public;
update public.orders set internal_fixture=true where private.fixture_order(items,user_id);
create function private.classify_order() returns trigger language plpgsql security definer set search_path='' as $$
begin new.internal_fixture:=private.fixture_order(new.items,new.user_id);return new;end $$;
revoke all on function private.classify_order() from public;
create trigger classify_order before insert on public.orders for each row execute function private.classify_order();
do $$ declare src text;begin select pg_get_functiondef('private.commerce_dispatch(text,jsonb)'::regprocedure) into src;
src:=replace(src,'where z.campus_id=m.campus_id','where not x.internal_fixture and z.campus_id=m.campus_id');execute src;end $$;
