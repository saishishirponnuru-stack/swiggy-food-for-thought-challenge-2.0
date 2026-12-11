create table public.food_batches(id uuid primary key default gen_random_uuid(),vendor_id uuid not null references public.vendors,item_id uuid not null,title text not null check(length(title) between 3 and 80),quantity_cap int not null check(quantity_cap between 1 and 500),collection_start timestamptz not null,collection_end timestamptz not null,paused boolean not null default false,foreign key(item_id,vendor_id)references public.menu_items(id,vendor_id),check(collection_end>collection_start and collection_end<=collection_start+interval '1 hour'),unique(id,vendor_id));
alter table public.menu_items add column walk_in_stock int not null default 0 check(walk_in_stock>=0);
create table public.groups(id uuid primary key default gen_random_uuid(),code text unique not null,owner_id uuid not null references auth.users,campus_id uuid not null references public.campuses,vendor_id uuid not null,preferred_slot timestamptz not null,expires_at timestamptz not null,foreign key(vendor_id,campus_id)references public.vendors(id,campus_id),unique(id,campus_id));
create table public.group_members(group_id uuid not null references public.groups,user_id uuid not null references auth.users,joined_at timestamptz not null default private.demo_now(),primary key(group_id,user_id));
alter table public.orders add column batch_id uuid;
alter table public.orders add foreign key(batch_id,vendor_id)references public.food_batches(id,vendor_id);
alter table public.orders add column group_id uuid references public.groups;
create table public.favourites(user_id uuid not null references auth.users,item_id uuid not null references public.menu_items,primary key(user_id,item_id));
create table public.preferences(user_id uuid primary key references auth.users,reminders boolean not null default false,break_minutes int not null default 20 check(break_minutes between 5 and 90));
create table public.notifications(id uuid primary key default gen_random_uuid(),user_id uuid not null references auth.users,order_id uuid not null references public.orders,message text not null,created_at timestamptz not null default private.demo_now());
alter table public.food_batches enable row level security;
alter table public.groups enable row level security;
alter table public.group_members enable row level security;
alter table public.favourites enable row level security;
alter table public.preferences enable row level security;
alter table public.notifications enable row level security;
revoke all on public.food_batches,public.groups,public.group_members,public.favourites,public.preferences,public.notifications from anon,authenticated;
grant select on public.food_batches to anon,authenticated;
grant select on public.favourites,public.preferences,public.notifications to authenticated;
create policy batch_catalogue on public.food_batches for select to anon,authenticated using(exists(select 1 from public.vendors v join public.campuses c on c.id=v.campus_id where v.id=vendor_id and c.dataset='demo'));
create policy favourite_owner on public.favourites for select to authenticated using(user_id=(select auth.uid()));
create policy preferences_owner on public.preferences for select to authenticated using(user_id=(select auth.uid()));
create policy notification_owner on public.notifications for select to authenticated using(user_id=(select auth.uid()));

create function private.notify_ready()returns trigger language plpgsql security definer set search_path='' as $$begin
if new.status='READY' and old.status<>'READY' and exists(select 1 from public.preferences where user_id=new.user_id and reminders)then insert into public.notifications(user_id,order_id,message)values(new.user_id,new.id,'Your campus order '||new.token||' is ready at Counter A.');end if;return new;end$$;
revoke all on function private.notify_ready()from public;
create trigger ready_notification after update on public.orders for each row execute function private.notify_ready();

create function private.features(action text,payload jsonb)returns jsonb language plpgsql security definer set search_path='' as $$
#variable_conflict use_column
declare actor uuid:=auth.uid();m public.memberships;g public.groups;b public.food_batches;i public.menu_items;o public.orders;gid uuid;result jsonb;held int;line jsonb;current_lines jsonb:='[]';
begin
if actor is null then raise exception 'AUTH_REQUIRED';end if;
select * into m from public.memberships where user_id=actor;
if m.user_id is null then raise exception 'MEMBERSHIP_REQUIRED';end if;
if action in('group_create','group_join','group_get','group_order')then
 if m.role<>'student' then raise exception 'STUDENT_REQUIRED';end if;
 if action='group_create' then
   if (payload->>'slot')::timestamptz<private.demo_now()+interval '10 minutes' or (payload->>'slot')::timestamptz>private.demo_now()+interval '2 hours' then raise exception 'GROUP_WINDOW_RANGE';end if;
   insert into public.groups(code,owner_id,campus_id,vendor_id,preferred_slot,expires_at)values(upper(encode(extensions.gen_random_bytes(8),'hex')),actor,m.campus_id,'10000000-0000-4000-8000-000000000001',(payload->>'slot')::timestamptz,private.demo_now()+interval '1 hour')returning * into g;
   insert into public.group_members values(g.id,actor,private.demo_now());
 else
   select * into g from public.groups where code=upper(payload->>'code') and campus_id=m.campus_id and expires_at>private.demo_now();
   if g.id is null then raise exception 'GROUP_NOT_FOUND_OR_EXPIRED';end if;
   if action='group_join' then insert into public.group_members values(g.id,actor,private.demo_now())on conflict do nothing;end if;
   if not exists(select 1 from public.group_members where group_id=g.id and user_id=actor)then raise exception 'GROUP_MEMBERSHIP_REQUIRED';end if;
 end if;
 if action='group_order' then
   if abs(extract(epoch from (payload->>'slot')::timestamptz-g.preferred_slot))>300 then raise exception 'GROUP_WINDOW_INCOMPATIBLE';end if;
   result:=private.commerce_dispatch('reserve',payload);update public.orders set group_id=g.id where id=(result->>'id')::uuid and user_id=actor;
   return result;
 end if;
 return jsonb_build_object('code',g.code,'preferred_slot',g.preferred_slot,'expires_at',g.expires_at,'members',(select count(*)from public.group_members where group_id=g.id),'confirmed_members',(select count(distinct user_id)from public.orders where group_id=g.id and payment='SUCCEEDED' and status not in('CANCELLED','EXPIRED')));
elsif action in('batch_create','batch_pause','drop_order')then
 if action='batch_create' then
   if not private.member_vendor(m.vendor_id,array['manager','operator'])then raise exception 'MANAGER_REQUIRED';end if;
   perform pg_advisory_xact_lock(hashtextextended(m.vendor_id::text,0));
   select * into i from public.menu_items where id=(payload->>'item_id')::uuid and vendor_id=m.vendor_id;
   if i.id is null then raise exception 'ITEM_SCOPE';end if;
   if (payload->>'walk_in_stock')::int<0 or (payload->>'walk_in_stock')::int+(payload->>'quantity_cap')::int>i.stock then raise exception 'BATCH_STOCK_INSUFFICIENT';end if;
   if (payload->>'collection_start')::timestamptz<private.demo_now()+interval '10 minutes' then raise exception 'BATCH_TOO_SOON';end if;
   update public.menu_items set walk_in_stock=(payload->>'walk_in_stock')::int where id=i.id;
   insert into public.food_batches(vendor_id,item_id,title,quantity_cap,collection_start,collection_end)values(m.vendor_id,i.id,payload->>'title',(payload->>'quantity_cap')::int,(payload->>'collection_start')::timestamptz,(payload->>'collection_end')::timestamptz)returning * into b;
 elsif action='batch_pause' then
   select * into b from public.food_batches where id=(payload->>'batch_id')::uuid;
   if not private.member_vendor(b.vendor_id,array['manager','operator'])then raise exception 'BATCH_SCOPE';end if;
   update public.food_batches set paused=(payload->>'paused')::boolean where id=b.id;
 else
   if m.role<>'student' then raise exception 'STUDENT_REQUIRED';end if;
   select x.* into b from public.food_batches x join public.vendors v on v.id=x.vendor_id where x.id=(payload->>'batch_id')::uuid and v.campus_id=m.campus_id;
   if b.id is null or b.paused then raise exception 'BATCH_UNAVAILABLE';end if;
   perform pg_advisory_xact_lock(hashtextextended(b.vendor_id::text,0));
   perform private.commerce_dispatch('sweep',jsonb_build_object('vendor_id',b.vendor_id));
   select * into o from public.orders where user_id=actor and idempotency=(payload->>'idempotency')::uuid;
   if o.id is not null then return to_jsonb(o);end if;
   select coalesce(sum((x->>'quantity')::int),0)into held from public.orders cross join lateral jsonb_array_elements(items)x where batch_id=b.id and reservation in('ACTIVE','COMMITTED');
   if held>=b.quantity_cap then raise exception 'DROP_SOLD_OUT';end if;
   if (payload->>'slot')::timestamptz<b.collection_start or (payload->>'slot')::timestamptz>=b.collection_end then raise exception 'DROP_WINDOW';end if;
   select * into i from public.menu_items where id=b.item_id;
   if (payload->>'price')::int is distinct from i.price then raise exception 'PRICE_CHANGED';end if;
   result:=private.commerce_dispatch('reserve',jsonb_build_object('vendor_id',b.vendor_id,'lines',jsonb_build_array(jsonb_build_object('item_id',i.id,'quantity',1,'price',i.price)),'slot',payload->>'slot','idempotency',payload->>'idempotency'));
   update public.orders set batch_id=b.id where id=(result->>'id')::uuid and user_id=actor;return result;
 end if;
 insert into public.audit_events(vendor_id,actor,action,detail)values(m.vendor_id,actor,action,jsonb_build_object('batch_id',b.id));return to_jsonb(b);
elsif action='favourite' then
 if m.role<>'student' then raise exception 'STUDENT_REQUIRED';end if;
 if exists(select 1 from public.favourites where user_id=actor and item_id=(payload->>'item_id')::uuid)then delete from public.favourites where user_id=actor and item_id=(payload->>'item_id')::uuid;return jsonb_build_object('saved',false);end if;
 if not exists(select 1 from public.menu_items i join public.vendors v on v.id=i.vendor_id where i.id=(payload->>'item_id')::uuid and v.campus_id=m.campus_id)then raise exception 'ITEM_SCOPE';end if;
 insert into public.favourites values(actor,(payload->>'item_id')::uuid);return jsonb_build_object('saved',true);
elsif action='preferences' then
 insert into public.preferences(user_id,reminders,break_minutes)values(actor,(payload->>'reminders')::boolean,(payload->>'break_minutes')::int)on conflict(user_id)do update set reminders=excluded.reminders,break_minutes=excluded.break_minutes;return jsonb_build_object('ok',true);
elsif action='reorder' then
 select * into o from public.orders where id=(payload->>'order_id')::uuid and user_id=actor;
 if o.id is null or m.role<>'student' then raise exception 'ORDER_SCOPE';end if;
 for line in select * from jsonb_array_elements(o.items)loop
   select * into i from public.menu_items where id=(line->>'item_id')::uuid and active;
   if i.id is null or i.stock<(line->>'quantity')::int then raise exception 'REORDER_ITEM_UNAVAILABLE';end if;
   current_lines:=current_lines||jsonb_build_array(jsonb_build_object('item_id',i.id,'quantity',(line->>'quantity')::int,'price',i.price));
 end loop;
 insert into public.carts(user_id,lines)values(actor,current_lines)on conflict(user_id)do update set lines=excluded.lines,updated_at=private.demo_now();return current_lines;
end if;
raise exception 'UNKNOWN_FEATURE';end$$;
revoke all on function private.features(text,jsonb)from public,authenticated;

do $$declare source text;begin
select pg_get_functiondef('private.dispatch(text,jsonb)'::regprocedure)into source;
execute replace(source,'return private.commerce_dispatch(action,payload);','if action in(''group_create'',''group_join'',''group_get'',''group_order'',''batch_create'',''batch_pause'',''drop_order'',''favourite'',''preferences'',''reorder'')then return private.features(action,payload);end if; return private.commerce_dispatch(action,payload);');
select pg_get_functiondef('private.commerce_dispatch(text,jsonb)'::regprocedure)into source;
source:=replace(source,'if action=''offers'' then','if action=''sweep'' then return jsonb_build_object(''ok'',true); elsif action=''offers'' then');
source:=replace(source,'if i.stock<q then','if i.stock-(case when m.role=''student'' then i.walk_in_stock else 0 end)<q then');
execute source;end$$;
