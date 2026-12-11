alter table public.campuses add column breaks jsonb not null default '[{"label":"Morning break","start":660,"end":680},{"label":"Lunch break","start":750,"end":795}]';
alter table public.vendors add column counter_name text not null default 'Counter A' check(length(counter_name)between 1 and 40);
alter table public.feedback add column resolved boolean not null default false;
alter table public.notifications alter column order_id drop not null;
alter table public.notifications add column kind text not null default 'order';
alter table public.notifications add column link text;
alter table public.notifications add column read_at timestamptz;
alter table public.preferences add column dietary text not null default 'all' check(dietary in('all','veg','egg','nonveg'));
alter table public.food_batches add column release_at timestamptz;
alter table public.food_batches add column cancelled_at timestamptz;
create table public.drop_reminders(user_id uuid not null references auth.users,batch_id uuid not null references public.food_batches,notified_at timestamptz,primary key(user_id,batch_id));
alter table public.drop_reminders enable row level security;revoke all on public.drop_reminders from anon,authenticated;grant select on public.drop_reminders to authenticated;
create policy reminder_owner on public.drop_reminders for select to authenticated using(user_id=(select auth.uid()));

create function private.menu_save(payload jsonb)returns jsonb language plpgsql security definer set search_path='' as $$
declare m public.memberships;i public.menu_items;gid text;g jsonb;opt jsonb;ids text[]:='{}';configuration jsonb:=coalesce(payload->'configuration','[]');new_id uuid:=coalesce((payload->>'id')::uuid,gen_random_uuid());initial_stock int;begin
select * into m from public.memberships where user_id=auth.uid();
if m.role not in('manager','operator')or m.vendor_id is null then raise exception 'MANAGER_REQUIRED';end if;
perform pg_advisory_xact_lock(hashtextextended(m.vendor_id::text,0));
if coalesce(length(payload->>'name'),0)not between 2 and 100 or coalesce(length(payload->>'description'),0)not between 3 and 500 or coalesce((payload->>'price')::int,0)not between 100 and 100000 or payload->>'category'not in('Breakfast','Meals','Rice','Snacks','Drinks','Sweets')or payload->>'dietary'not in('veg','egg','nonveg')then raise exception 'INVALID_MENU_ROW';end if;
if not exists(select 1 from public.stations where vendor_id=m.vendor_id and id=payload->>'station')or not exists(select 1 from public.menu_items where vendor_id=m.vendor_id and image=payload->>'image')then raise exception 'ITEM_SCOPE';end if;
if jsonb_typeof(configuration)<>'array' or jsonb_array_length(configuration)>6 then raise exception 'INVALID_CUSTOMIZATION';end if;
for g in select * from jsonb_array_elements(configuration)loop
 if coalesce(length(g->>'id'),0)not between 1 and 40 or coalesce(length(g->>'name'),0)not between 2 and 80 or coalesce((g->>'min')::int,-1)not between 0 and 5 or coalesce((g->>'max')::int,0)not between 1 and 6 or (g->>'min')::int>(g->>'max')::int or jsonb_typeof(g->'options')<>'array' or jsonb_array_length(g->'options')not between 1 and 10 then raise exception 'INVALID_CUSTOMIZATION';end if;
 for opt in select * from jsonb_array_elements(g->'options')loop
  if coalesce(opt->>'id','')!~'^[a-z0-9-]{1,40}$' or opt->>'id'=any(ids)or coalesce(length(opt->>'label'),0)not between 1 and 80 or coalesce((opt->>'price')::int,0)not between 0 and 10000 or coalesce((opt->>'minutes')::int,0)not between 0 and 10 or coalesce((opt->>'units')::int,0)not between 0 and 4 then raise exception 'INVALID_CUSTOMIZATION';end if;
  ids:=array_append(ids,opt->>'id');
 end loop;
end loop;
select * into i from public.menu_items where id=new_id;
if i.id is not null and i.vendor_id<>m.vendor_id then raise exception 'ITEM_SCOPE';end if;
initial_stock:=coalesce((payload->>'stock')::int,0);
if initial_stock not between 0 and 10000 then raise exception 'INVALID_STOCK';end if;
insert into public.menu_items(id,vendor_id,name,description,category,price,stock,station,minutes,vegetarian,active,image,dietary,allergens,keywords,configuration,available_from,available_to,available_days)
values(new_id,m.vendor_id,payload->>'name',payload->>'description',payload->>'category',(payload->>'price')::int,initial_stock,payload->>'station',(payload->>'minutes')::int,payload->>'dietary'='veg',(payload->>'active')::boolean,payload->>'image',payload->>'dietary',coalesce(nullif(payload->>'allergens',''),'Not verified. Ask the canteen.'),array(select jsonb_array_elements_text(coalesce(payload->'keywords','[]'))),configuration,(payload->>'available_from')::int,(payload->>'available_to')::int,array(select jsonb_array_elements_text(payload->'available_days')::int))
on conflict(id)do update set name=excluded.name,description=excluded.description,category=excluded.category,price=excluded.price,station=excluded.station,minutes=excluded.minutes,vegetarian=excluded.vegetarian,active=excluded.active,image=excluded.image,dietary=excluded.dietary,allergens=excluded.allergens,keywords=excluded.keywords,configuration=excluded.configuration,available_from=excluded.available_from,available_to=excluded.available_to,available_days=excluded.available_days;
if i.id is null and initial_stock>0 then insert into public.stock_ledger(item_id,delta,reason,actor)values(new_id,initial_stock,'New fictional menu item opening balance',m.user_id);end if;
insert into public.audit_events(vendor_id,actor,action,detail)values(m.vendor_id,m.user_id,'MENU_SAVE',jsonb_build_object('item_id',new_id,'configuration_groups',jsonb_array_length(configuration)));
return jsonb_build_object('id',new_id);end$$;
revoke all on function private.menu_save(jsonb)from public,authenticated;

create function private.campus_admin(action text,payload jsonb)returns jsonb language plpgsql security definer set search_path='' as $$
#variable_conflict use_column
declare m public.memberships;v public.vendors;break_item jsonb;cap int;protected int;begin
select * into m from public.memberships where user_id=auth.uid();if m.role not in('admin','operator')then raise exception 'ADMIN_REQUIRED';end if;
if action='campus_overview' then return jsonb_build_object('campus',(select to_jsonb(c)from public.campuses c where id=m.campus_id),'vendors',(select coalesce(jsonb_agg(v),'[]')from public.vendors v where campus_id=m.campus_id),'stations',(select coalesce(jsonb_agg(s),'[]')from public.stations s join public.vendors v on v.id=s.vendor_id where v.campus_id=m.campus_id),'roles',(select coalesce(jsonb_agg(x),'[]')from(select role,count(*) members from public.memberships where campus_id=m.campus_id group by role)x),'issues',(select coalesce(jsonb_agg(x),'[]')from(select f.id,f.message,f.created_at,f.resolved,o.token from public.feedback f join public.orders o on o.id=f.order_id where o.campus_id=m.campus_id order by f.created_at desc limit 50)x),'rewards',(select coalesce(jsonb_agg(c),'[]')from public.reward_campaigns c where campus_id=m.campus_id));end if;
select * into v from public.vendors where id=coalesce((payload->>'vendor_id')::uuid,'10000000-0000-4000-8000-000000000001'::uuid)and campus_id=m.campus_id;
if v.id is null or coalesce(length(payload->>'reason'),0)not between 5 and 200 then raise exception 'VENDOR_SCOPE';end if;
perform pg_advisory_xact_lock(hashtextextended(v.id::text,0));
if action='campus_settings' then
 if jsonb_typeof(payload->'breaks')<>'array' or jsonb_array_length(payload->'breaks')>10 then raise exception 'INVALID_SCHEDULE';end if;
 for break_item in select * from jsonb_array_elements(payload->'breaks')loop
  if coalesce(length(break_item->>'label'),0)not between 2 and 50 or (break_item->>'start')::int not between 0 and 1439 or (break_item->>'end')::int not between 1 and 1440 or (break_item->>'end')::int<=(break_item->>'start')::int then raise exception 'INVALID_SCHEDULE';end if;
 end loop;
 if exists(select 1 from public.orders where vendor_id=v.id and reservation='COMMITTED'and slot>=private.demo_now()and status not in('COLLECTED','CANCELLED')and (extract(hour from slot at time zone 'Asia/Kolkata')::int*60+extract(minute from slot at time zone 'Asia/Kolkata')::int<(payload->>'open_minute')::int or extract(hour from slot at time zone 'Asia/Kolkata')::int*60+extract(minute from slot at time zone 'Asia/Kolkata')::int>=(payload->>'close_minute')::int))then raise exception 'CAPACITY_COMMITTED';end if;
 update public.campuses set breaks=payload->'breaks'where id=m.campus_id;
 update public.vendors set counter_name=payload->>'counter_name',open_minute=(payload->>'open_minute')::int,close_minute=(payload->>'close_minute')::int,working_days=array(select jsonb_array_elements_text(payload->'working_days')::int),holidays=array(select jsonb_array_elements_text(payload->'holidays')::date)where id=v.id;
elsif action='campus_capacity' then
 cap:=(payload->>'parallel')::int;protected:=(payload->>'walk_in')::int;
 if cap not between 1 and 20 or protected<0 or protected>=cap then raise exception 'INVALID_CAPACITY';end if;
 if exists(select 1 from public.allocations a join public.orders o on o.id=a.order_id where a.vendor_id=v.id and a.station=payload->>'station' and a.minute>=private.demo_now() and o.reservation in('ACTIVE','COMMITTED')group by a.minute having sum(a.units)>cap or sum(a.units)filter(where o.channel='digital')>cap-protected)then raise exception 'CAPACITY_COMMITTED';end if;
 update public.stations set parallel=cap,walk_in=protected where vendor_id=v.id and id=payload->>'station';
elsif action='issue_resolve' then update public.feedback set resolved=true where id=(payload->>'issue_id')::uuid and order_id in(select id from public.orders where campus_id=m.campus_id);
else raise exception 'UNKNOWN_OPERATION';end if;
insert into public.audit_events(vendor_id,actor,action,detail)values(v.id,m.user_id,upper(action),payload);return jsonb_build_object('ok',true);end$$;
revoke all on function private.campus_admin(text,jsonb)from public,authenticated;

create function private.personal(action text,payload jsonb)returns jsonb language plpgsql security definer set search_path='' as $$
declare m public.memberships;b public.food_batches;begin
select * into m from public.memberships where user_id=auth.uid();if m.user_id is null then raise exception 'AUTH_REQUIRED';end if;
if action='notification_read' then update public.notifications set read_at=private.demo_now()where user_id=m.user_id and (coalesce((payload->>'all')::boolean,false)or id=(payload->>'id')::uuid);return jsonb_build_object('ok',true);
elsif action='preference_details' then
 insert into public.preferences(user_id,dietary,break_minutes,reminders)values(m.user_id,payload->>'dietary',(payload->>'break_minutes')::int,(payload->>'reminders')::boolean)on conflict(user_id)do update set dietary=excluded.dietary,break_minutes=excluded.break_minutes,reminders=excluded.reminders;return jsonb_build_object('ok',true);
elsif action='drop_remind' then
 select * into b from public.food_batches where id=(payload->>'batch_id')::uuid and collection_end>private.demo_now()and vendor_id in(select id from public.vendors where campus_id=m.campus_id);
 if b.id is null or m.role<>'student' then raise exception 'BATCH_UNAVAILABLE';end if;
 if coalesce((payload->>'enabled')::boolean,true)then insert into public.drop_reminders(user_id,batch_id)values(m.user_id,b.id)on conflict do nothing;else delete from public.drop_reminders where user_id=m.user_id and batch_id=b.id;end if;return jsonb_build_object('ok',true);
end if;raise exception 'UNKNOWN_OPERATION';end$$;
revoke all on function private.personal(text,jsonb)from public,authenticated;

create function private.drop_list()returns jsonb language plpgsql security definer set search_path='' as $$
declare m public.memberships;result jsonb;begin
select * into m from public.memberships where user_id=auth.uid();if m.role is distinct from 'student'then raise exception 'STUDENT_REQUIRED';end if;
select coalesce(jsonb_agg(x order by x.collection_start desc),'[]')into result from(
select b.*,to_jsonb(i) item,coalesce((select sum((line->>'quantity')::int)from public.orders o cross join lateral jsonb_array_elements(o.items)line where o.batch_id=b.id and o.reservation in('ACTIVE','COMMITTED')),0)confirmed_portions,
greatest(0,least(b.quantity_cap-coalesce((select sum((line->>'quantity')::int)from public.orders o cross join lateral jsonb_array_elements(o.items)line where o.batch_id=b.id and o.reservation in('ACTIVE','COMMITTED')),0),i.stock-i.walk_in_stock))remaining,
exists(select 1 from public.drop_reminders r where r.user_id=m.user_id and batch_id=b.id)reminder
from public.food_batches b join public.menu_items i on i.id=b.item_id join public.vendors v on v.id=b.vendor_id where v.campus_id=m.campus_id and b.collection_end>private.demo_now()-interval '1 day'order by b.collection_start desc limit 30)x;
return result;end$$;
revoke all on function private.drop_list()from public,authenticated;

create function private.notify_order_events()returns trigger language plpgsql security definer set search_path='' as $$
declare message_text text;begin
if not exists(select 1 from public.preferences where user_id=new.user_id and reminders)then return new;end if;
if new.status is distinct from old.status and new.status in('ACCEPTED','PREPARING','COLLECTED','CANCELLED','EXPIRED')then message_text:='Order '||new.token||': '||case new.status when 'ACCEPTED'then'accepted by the canteen'when'PREPARING'then'preparation started'when'COLLECTED'then'collected'when'CANCELLED'then'cancelled'else'checkout hold expired'end||case when new.payment='REFUNDED'then'. Your demo refund is recorded.'else'.'end;
elsif new.delayed and not old.delayed then message_text:='The kitchen reported a delay for order '||new.token||'. Wait for the ready update.';end if;
if message_text is not null then insert into public.notifications(user_id,order_id,message,link)values(new.user_id,new.id,message_text,'/orders/'||new.id);end if;return new;end$$;
revoke all on function private.notify_order_events()from public,authenticated;
create trigger order_event_notification after update on public.orders for each row execute function private.notify_order_events();
create function private.notify_drop_reminders()returns int language plpgsql security definer set search_path='' as $$
declare reminder record;sent int:=0;begin
for reminder in select r.user_id,r.batch_id,b.title from public.drop_reminders r join public.food_batches b on b.id=r.batch_id where r.notified_at is null and not b.paused and b.cancelled_at is null and coalesce(b.release_at,b.collection_start-interval '1 hour')<=private.demo_now()and b.collection_end>private.demo_now()for update of r skip locked loop
 insert into public.notifications(user_id,message,kind,link)values(reminder.user_id,reminder.title||' is available to explore. Collection still depends on stock and capacity.','drop','/food/drops');update public.drop_reminders set notified_at=private.demo_now()where user_id=reminder.user_id and batch_id=reminder.batch_id;sent:=sent+1;
end loop;return sent;end$$;
revoke all on function private.notify_drop_reminders()from public,authenticated;
select cron.schedule('campus-drop-reminders','* * * * *','select private.notify_drop_reminders()');

do $$declare source text;begin
select pg_get_functiondef('private.features(text,jsonb)'::regprocedure)into source;
source:=replace(source,'if b.id is null or b.paused then','if b.id is null or b.paused or b.cancelled_at is not null or coalesce(b.release_at,private.demo_now())>private.demo_now()then');execute source;
select pg_get_functiondef('private.dispatch(text,jsonb)'::regprocedure)into source;
source:=replace(source,'return private.commerce_dispatch(action,payload);',
'if action=''menu_save''then return private.menu_save(payload);end if;
if action in(''campus_overview'',''campus_settings'',''campus_capacity'',''issue_resolve'')then return private.campus_admin(action,payload);end if;
if action in(''notification_read'',''preference_details'',''drop_remind'')then return private.personal(action,payload);end if;
if action=''drop_list''then return private.drop_list();end if;
return private.commerce_dispatch(action,payload);');execute source;
end$$;
