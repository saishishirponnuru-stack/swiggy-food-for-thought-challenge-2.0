-- Dedicated fictional local environment only. All writes pass through a narrow authenticated API.
create schema if not exists private;
create extension if not exists pgcrypto with schema extensions;
create table public.campuses(id uuid primary key, name text not null, dataset text not null check(dataset='demo'), timezone text not null default 'Asia/Kolkata');
create table public.vendors(id uuid primary key, campus_id uuid not null references public.campuses, name text not null, open_minute int not null default 540, close_minute int not null default 1050, working_days int[] not null default '{1,2,3,4,5,6}', holidays date[] not null default '{}', paused boolean not null default false, unique(id,campus_id), check(open_minute>=0 and close_minute<=1440 and open_minute<close_minute));
create table public.memberships(user_id uuid primary key references auth.users on delete cascade,campus_id uuid not null references public.campuses,vendor_id uuid,role text not null check(role in('student','manager','kitchen','pickup','admin','display','operator')),foreign key(vendor_id,campus_id) references public.vendors(id,campus_id));
create table public.stations(vendor_id uuid not null references public.vendors,id text not null,parallel int not null check(parallel between 1 and 20),walk_in int not null check(walk_in>=0 and walk_in<parallel),paused boolean not null default false,primary key(vendor_id,id));
create table public.menu_items(id uuid primary key default gen_random_uuid(),vendor_id uuid not null references public.vendors,name text not null,description text not null,category text not null,price int not null check(price>0),stock int not null check(stock>=0),station text not null,minutes int not null check(minutes between 1 and 20),vegetarian boolean not null default true,active boolean not null default true,image text not null,sort int not null default 0,foreign key(vendor_id,station) references public.stations(vendor_id,id),unique(id,vendor_id));
create table public.carts(user_id uuid primary key references auth.users on delete cascade,lines jsonb not null default '[]',updated_at timestamptz not null default now());
create table public.orders(id uuid primary key default gen_random_uuid(),user_id uuid not null references auth.users,vendor_id uuid not null references public.vendors,idempotency uuid not null,token text not null,status text not null default 'HELD' check(status in('HELD','CONFIRMED','ACCEPTED','PREPARING','READY','COLLECTED','CANCELLED','EXPIRED')),payment text not null default 'CREATED' check(payment in('CREATED','PENDING','SUCCEEDED','FAILED','REFUNDED','REFUND_PENDING')),reservation text not null default 'ACTIVE' check(reservation in('ACTIVE','COMMITTED','RELEASED','EXPIRED')),total int not null check(total>0),slot timestamptz not null,expires_at timestamptz not null,created_at timestamptz not null default now(),updated_at timestamptz not null default now(),channel text not null check(channel in('digital','walkin')),delayed boolean not null default false,items jsonb not null,unique(user_id,idempotency),unique(id,vendor_id));
create index orders_owner on public.orders(user_id,created_at desc);
create index orders_vendor_active on public.orders(vendor_id,status,slot);
create table public.allocations(order_id uuid not null,vendor_id uuid not null,station text not null,minute timestamptz not null,units int not null default 1 check(units>0),foreign key(order_id,vendor_id) references public.orders(id,vendor_id),foreign key(vendor_id,station) references public.stations(vendor_id,id),primary key(order_id,station,minute));
create index allocations_resource on public.allocations(vendor_id,station,minute);
create table public.preparation_jobs(id uuid primary key default gen_random_uuid(),order_id uuid not null,vendor_id uuid not null,station text not null,name text not null,quantity int not null check(quantity>0),done boolean not null default false,finished_at timestamptz,foreign key(order_id,vendor_id) references public.orders(id,vendor_id),foreign key(vendor_id,station) references public.stations(vendor_id,id));
create table private.pickup_tokens(order_id uuid primary key references public.orders,vendor_id uuid not null references public.vendors,digest text not null unique,manual_code text not null,day date not null,expires_at timestamptz not null,redeemed_at timestamptz,unique(vendor_id,day,manual_code));
create table public.stock_ledger(id bigint generated always as identity primary key,item_id uuid not null references public.menu_items,order_id uuid references public.orders,delta int not null,reason text not null,actor uuid references auth.users,created_at timestamptz not null default now());
create unique index stock_once on public.stock_ledger(order_id,item_id,reason) where order_id is not null;
create table public.payment_events(id bigint generated always as identity primary key,order_id uuid not null references public.orders,event text not null,created_at timestamptz not null default now(),unique(order_id,event));
create table public.audit_events(id bigint generated always as identity primary key,vendor_id uuid references public.vendors,actor uuid references auth.users,action text not null,detail jsonb not null default '{}',created_at timestamptz not null default now());
create table public.feedback(id uuid primary key default gen_random_uuid(),order_id uuid not null references public.orders,user_id uuid not null references auth.users,message text not null check(length(message) between 5 and 1000),created_at timestamptz not null default now());
create table private.rate_limits(actor uuid not null,operation text not null,window_start timestamptz not null,count int not null,primary key(actor,operation,window_start));

create function private.member_vendor(v uuid, roles text[]) returns boolean language sql stable security definer set search_path='' as $$select exists(select 1 from public.memberships m where m.user_id=(select auth.uid()) and m.vendor_id=v and m.role=any(roles))$$;
create function private.own_campus(c uuid) returns boolean language sql stable security definer set search_path='' as $$select exists(select 1 from public.memberships m where m.user_id=(select auth.uid()) and m.campus_id=c)$$;
revoke all on function private.member_vendor(uuid,text[]),private.own_campus(uuid) from public;
grant usage on schema private to authenticated;
grant execute on function private.member_vendor(uuid,text[]),private.own_campus(uuid) to authenticated;

alter table public.campuses enable row level security;
alter table public.vendors enable row level security;
alter table public.memberships enable row level security;
alter table public.stations enable row level security;
alter table public.menu_items enable row level security;
alter table public.carts enable row level security;
alter table public.orders enable row level security;
alter table public.allocations enable row level security;
alter table public.preparation_jobs enable row level security;
alter table public.stock_ledger enable row level security;
alter table public.payment_events enable row level security;
alter table public.audit_events enable row level security;
alter table public.feedback enable row level security;
alter table private.pickup_tokens enable row level security;
alter table private.rate_limits enable row level security;
revoke all on all tables in schema public from anon,authenticated;
grant select on public.campuses,public.vendors,public.menu_items to anon,authenticated;
grant select on public.memberships,public.stations,public.carts,public.orders,public.allocations,public.preparation_jobs,public.stock_ledger,public.payment_events,public.audit_events,public.feedback to authenticated;
create policy campus_catalogue on public.campuses for select to anon,authenticated using(dataset='demo');
create policy vendor_catalogue on public.vendors for select to anon,authenticated using(exists(select 1 from public.campuses c where c.id=campus_id and c.dataset='demo'));
create policy menu_catalogue on public.menu_items for select to anon,authenticated using(exists(select 1 from public.vendors v join public.campuses c on c.id=v.campus_id where v.id=vendor_id and c.dataset='demo'));
create policy membership_self on public.memberships for select to authenticated using(user_id=(select auth.uid()));
create policy station_staff on public.stations for select to authenticated using(private.member_vendor(vendor_id,array['manager','kitchen','operator']));
create policy cart_owner on public.carts for select to authenticated using(user_id=(select auth.uid()));
create policy order_scope on public.orders for select to authenticated using(user_id=(select auth.uid()) or private.member_vendor(vendor_id,array['manager','kitchen','pickup','operator']));
create policy allocations_scope on public.allocations for select to authenticated using(private.member_vendor(vendor_id,array['manager','kitchen','operator']));
create policy jobs_scope on public.preparation_jobs for select to authenticated using(private.member_vendor(vendor_id,array['manager','kitchen','operator']));
create policy stock_scope on public.stock_ledger for select to authenticated using(exists(select 1 from public.menu_items i where i.id=item_id and private.member_vendor(i.vendor_id,array['manager','operator'])));
create policy payment_scope on public.payment_events for select to authenticated using(exists(select 1 from public.orders o where o.id=order_id and(o.user_id=(select auth.uid()) or private.member_vendor(o.vendor_id,array['manager','operator']))));
create policy audit_scope on public.audit_events for select to authenticated using(private.member_vendor(vendor_id,array['manager','operator']));
create policy feedback_scope on public.feedback for select to authenticated using(user_id=(select auth.uid()) or exists(select 1 from public.orders o where o.id=order_id and private.member_vendor(o.vendor_id,array['manager','operator'])));

-- A vendor advisory lock serializes admissions, expiry and release. No caller-controlled SQL.
create function private.dispatch(action text,payload jsonb) returns jsonb language plpgsql security definer set search_path='' as $$
declare
 actor uuid:=auth.uid(); m public.memberships; v public.vendors; i public.menu_items; o public.orders; st public.stations;
 oid uuid; vid uuid; line jsonb; lines jsonb; snapshots jsonb:='[]'; total int:=0; q int; s timestamptz; deadline timestamptz; start_at timestamptz; t timestamptz; n int; cap int; allocated boolean; secret text; code text; minutes_now int; day_local date; job record; idkey uuid; current_lines jsonb; result jsonb;
begin
 if actor is null then raise exception 'AUTH_REQUIRED'; end if;
 select * into m from public.memberships where user_id=actor;
 if m.user_id is null then raise exception 'MEMBERSHIP_REQUIRED'; end if;
 vid:=coalesce(m.vendor_id,(payload->>'vendor_id')::uuid,'10000000-0000-4000-8000-000000000001'::uuid);
 if payload ? 'order_id' then select vendor_id into vid from public.orders where id=(payload->>'order_id')::uuid; end if;
 select * into v from public.vendors where id=vid and campus_id=m.campus_id;
 if v.id is null then raise exception 'VENDOR_SCOPE'; end if;
 perform pg_advisory_xact_lock(hashtextextended(vid::text,0));
 insert into private.rate_limits values(actor,action,date_trunc('minute',now()),1) on conflict(actor,operation,window_start) do update set count=private.rate_limits.count+1 returning count into n;
 if n>(case when action in('redeem','lookup') then 20 else 120 end) then raise exception 'RATE_LIMIT'; end if;
 day_local:=(now() at time zone 'Asia/Kolkata')::date;
 -- Reclaim every expired hold once, in the same serialized admission boundary.
 for o in select * from public.orders where vendor_id=vid and reservation='ACTIVE' and expires_at<=now() for update loop
   for line in select * from jsonb_array_elements(o.items) loop
     update public.menu_items set stock=stock+(line->>'quantity')::int where id=(line->>'item_id')::uuid;
     insert into public.stock_ledger(item_id,order_id,delta,reason,actor) values((line->>'item_id')::uuid,o.id,(line->>'quantity')::int,'EXPIRE',actor);
   end loop;
   update public.orders set status='EXPIRED',reservation='EXPIRED',payment=case when payment='SUCCEEDED' then 'REFUND_PENDING' else payment end,updated_at=now() where id=o.id;
 end loop;
 if action='offers' then
   result:='[]';
   s:=date_trunc('hour',now())+(ceil(extract(minute from now())/5)*5+10)*interval '1 minute';
   for n in 1..288 loop
     exit when s>now()+interval '24 hours' or jsonb_array_length(result)>=9;
     minutes_now:=extract(hour from s at time zone 'Asia/Kolkata')::int*60+extract(minute from s at time zone 'Asia/Kolkata')::int;
     if minutes_now>=v.open_minute+10 and minutes_now<v.close_minute then
       begin
         perform private.dispatch('reserve',jsonb_build_object('vendor_id',vid,'lines',payload->'lines','slot',s,'idempotency',gen_random_uuid()));
         raise exception using errcode='PT001',message='feasible';
       exception when sqlstate 'PT001' then result:=result||jsonb_build_array(s);when others then null;
       end;
     end if;
     s:=s+interval '5 minutes';
   end loop;
   return result;
 elsif action='cart' then
   if m.role<>'student' then raise exception 'STUDENT_REQUIRED'; end if;
   select * into i from public.menu_items where id=(payload->>'item_id')::uuid and vendor_id=vid;
   if i.id is null then raise exception 'ITEM_UNAVAILABLE'; end if;
   insert into public.carts(user_id) values(actor) on conflict do nothing;
   select c.lines into current_lines from public.carts c where user_id=actor for update;
   select coalesce((x->>'quantity')::int,0) into q from jsonb_array_elements(current_lines) x where x->>'item_id'=i.id::text;
   q:=coalesce(q,0)+(payload->>'delta')::int;
   if q<0 or q>10 or abs((payload->>'delta')::int)>10 then raise exception 'INVALID_QUANTITY';end if;
   select coalesce(jsonb_agg(x),'[]') into current_lines from jsonb_array_elements(current_lines) x where x->>'item_id'<>i.id::text;
   if q>0 then current_lines:=current_lines||jsonb_build_array(jsonb_build_object('item_id',i.id,'quantity',q,'price',i.price));end if;
   update public.carts set lines=current_lines,updated_at=now() where user_id=actor;
   return current_lines;
 elsif action='reserve' then
   if m.role not in('student','manager','operator') then raise exception 'ORDER_PERMISSION'; end if;
   idkey:=(payload->>'idempotency')::uuid;
   if idkey is null then raise exception 'IDEMPOTENCY_REQUIRED';end if;
   select * into o from public.orders where user_id=actor and idempotency=idkey;
   if o.id is not null then return to_jsonb(o);end if;
   if v.paused then raise exception 'OUTLET_PAUSED';end if;
   s:=(payload->>'slot')::timestamptz;
   if s is null or s<>date_trunc('minute',s) or mod(extract(minute from s)::int,5)<>0 or s<now()+interval '3 minutes' or s>now()+interval '24 hours' then raise exception 'INVALID_WINDOW';end if;
   minutes_now:=extract(hour from s at time zone 'Asia/Kolkata')::int*60+extract(minute from s at time zone 'Asia/Kolkata')::int;
   if minutes_now<v.open_minute+5 or minutes_now>=v.close_minute or not(extract(isodow from s at time zone 'Asia/Kolkata')::int=any(v.working_days)) or (s at time zone 'Asia/Kolkata')::date=any(v.holidays) then raise exception 'CLOSED';end if;
   lines:=payload->'lines';
   if jsonb_typeof(lines)<>'array' or jsonb_array_length(lines) not between 1 and 20 then raise exception 'INVALID_CART';end if;
   if (select count(*)<>count(distinct x->>'item_id') from jsonb_array_elements(lines)x)then raise exception 'DUPLICATE_ITEM';end if;
   oid:=gen_random_uuid();
   for line in select x from jsonb_array_elements(lines)x order by x->>'item_id' loop
     q:=(line->>'quantity')::int;
     if q is null or q not between 1 and 10 then raise exception 'INVALID_QUANTITY';end if;
     select * into i from public.menu_items where id=(line->>'item_id')::uuid and vendor_id=vid for update;
     if i.id is null or not i.active then raise exception 'ITEM_UNAVAILABLE';end if;
     if (line->>'price')::int is distinct from i.price then raise exception 'PRICE_CHANGED: review your cart and accept the current price';end if;
     if i.stock<q then raise exception 'OUT_OF_STOCK: %',i.name;end if;
     total:=total+i.price*q;
     snapshots:=snapshots||jsonb_build_array(jsonb_build_object('item_id',i.id,'name',i.name,'price',i.price,'quantity',q,'station',i.station,'minutes',i.minutes));
   end loop;
   insert into public.orders(id,user_id,vendor_id,idempotency,token,total,slot,expires_at,channel,items)values(oid,actor,vid,idkey,upper(substr(replace(oid::text,'-',''),1,5)),total,s,least(now()+interval '5 minutes',s-interval '2 minutes'),case when m.role='student' then 'digital' else 'walkin' end,snapshots);
   -- Dependencies: all preparation ends before packing; packing precedes handover.
   for line in select x from jsonb_array_elements(snapshots)x loop
     for q in 1..(line->>'quantity')::int loop
       select * into st from public.stations where vendor_id=vid and id=line->>'station';
       if st.paused then raise exception 'STATION_PAUSED';end if;
       cap:=st.parallel-case when m.role='student' then st.walk_in else 0 end;
       deadline:=s-interval '2 minutes';allocated:=false;
       while deadline-(line->>'minutes')::int*interval '1 minute'>=date_trunc('minute',now())+interval '1 minute' and deadline>=s-interval '30 minutes' loop
         start_at:=deadline-(line->>'minutes')::int*interval '1 minute';
         if not exists(select 1 from generate_series(start_at,deadline-interval '1 minute',interval '1 minute')tick where coalesce((select sum(a.units) from public.allocations a join public.orders x on x.id=a.order_id where a.vendor_id=vid and a.station=st.id and a.minute=tick and x.reservation in('ACTIVE','COMMITTED')),0)>=cap)then
           for t in select generate_series(start_at,deadline-interval '1 minute',interval '1 minute')loop
             insert into public.allocations values(oid,vid,st.id,t,1) on conflict(order_id,station,minute)do update set units=public.allocations.units+1;
           end loop;allocated:=true;exit;
         end if;
         deadline:=deadline-interval '1 minute';
       end loop;
       if not allocated then raise exception 'CAPACITY_FULL: choose a later collection window';end if;
     end loop;
     update public.menu_items set stock=stock-(line->>'quantity')::int where id=(line->>'item_id')::uuid;
     insert into public.stock_ledger(item_id,order_id,delta,reason,actor)values((line->>'item_id')::uuid,oid,-(line->>'quantity')::int,'RESERVE',actor);
     insert into public.preparation_jobs(order_id,vendor_id,station,name,quantity)values(oid,vid,line->>'station',line->>'name',(line->>'quantity')::int);
   end loop;
   for job in select 'packing'::text station,s-interval '1 minute' minute union all select 'pickup',s loop
     select * into st from public.stations where vendor_id=vid and id=job.station;
     cap:=st.parallel-case when m.role='student' then st.walk_in else 0 end;
     select coalesce(sum(a.units),0)into n from public.allocations a join public.orders x on x.id=a.order_id where a.vendor_id=vid and a.station=st.id and a.minute=job.minute and x.reservation in('ACTIVE','COMMITTED');
     if st.paused or n>=cap then raise exception 'COUNTER_FULL: choose a later collection window';end if;
     insert into public.allocations values(oid,vid,st.id,job.minute,1);
   end loop;
   select * into o from public.orders where id=oid;return to_jsonb(o);
 elsif action in('pay','cancel','advance','delay','job','pass','feedback') then
   select * into o from public.orders where id=(payload->>'order_id')::uuid for update;
   if o.id is null or (o.user_id<>actor and not private.member_vendor(o.vendor_id,array['manager','kitchen','pickup','operator']))then raise exception 'ORDER_SCOPE';end if;
   if action='pay' then
     if o.user_id<>actor then raise exception 'OWNER_REQUIRED';end if;
     if o.status='EXPIRED' then
       insert into public.payment_events(order_id,event)values(o.id,'LATE_CALLBACK_REJECTED')on conflict do nothing;
       return jsonb_build_object('error','EXPIRED','order',to_jsonb(o));
     end if;
     if o.payment='SUCCEEDED' then return to_jsonb(o);end if;
     if o.status<>'HELD' or o.reservation<>'ACTIVE' then raise exception 'PAYMENT_NOT_ALLOWED';end if;
     if payload->>'outcome'='failure' then
       update public.orders set payment='FAILED',updated_at=now() where id=o.id;
     elsif payload->>'outcome'='pending' then update public.orders set payment='PENDING',updated_at=now() where id=o.id;
     elsif payload->>'outcome'='success' then
       update public.orders set payment='SUCCEEDED',status='CONFIRMED',reservation='COMMITTED',updated_at=now() where id=o.id;
       insert into public.payment_events(order_id,event)values(o.id,'DEMO_SUCCEEDED')on conflict do nothing;
       delete from public.carts where user_id=actor;
     else raise exception 'INVALID_DEMO_OUTCOME';end if;
   elsif action='cancel' then
     if o.user_id<>actor and not private.member_vendor(vid,array['manager','operator'])then raise exception 'CANCEL_PERMISSION';end if;
     if o.status='CANCELLED' then return to_jsonb(o);end if;
     if o.status not in('HELD','CONFIRMED','ACCEPTED')then raise exception 'CANCELLATION_CLOSED: preparation has started';end if;
     for line in select * from jsonb_array_elements(o.items)loop
       update public.menu_items set stock=stock+(line->>'quantity')::int where id=(line->>'item_id')::uuid;
       insert into public.stock_ledger(item_id,order_id,delta,reason,actor)values((line->>'item_id')::uuid,o.id,(line->>'quantity')::int,'CANCEL',actor);
     end loop;
     update public.orders set status='CANCELLED',reservation='RELEASED',payment=case when payment='SUCCEEDED' then 'REFUNDED' else payment end,updated_at=now() where id=o.id;
     insert into public.payment_events(order_id,event)values(o.id,'DEMO_CANCELLED')on conflict do nothing;
   elsif action='advance' then
     if not private.member_vendor(vid,array['manager','kitchen','operator'])then raise exception 'STAFF_REQUIRED';end if;
     if not((o.status='CONFIRMED' and payload->>'status'='ACCEPTED')or(o.status='ACCEPTED' and payload->>'status'='PREPARING')or(o.status='PREPARING' and payload->>'status'='READY'))then raise exception 'INVALID_TRANSITION';end if;
     if payload->>'status'='READY' and exists(select 1 from public.preparation_jobs where order_id=o.id and not done)then raise exception 'TASKS_INCOMPLETE';end if;
     update public.orders set status=payload->>'status',updated_at=now() where id=o.id;
   elsif action='job' then
     if not private.member_vendor(vid,array['manager','kitchen','operator'])or o.status<>'PREPARING' then raise exception 'TASK_PERMISSION';end if;
     update public.preparation_jobs set done=true,finished_at=now() where id=(payload->>'job_id')::uuid and order_id=o.id;
     update public.orders set updated_at=now()where id=o.id;
   elsif action='delay' then
     if not private.member_vendor(vid,array['manager','kitchen','operator'])then raise exception 'STAFF_REQUIRED';end if;
     update public.orders set delayed=not delayed,updated_at=now()where id=o.id;
   elsif action='pass' then
     if o.user_id<>actor or o.payment<>'SUCCEEDED' or o.status in('CANCELLED','EXPIRED')then raise exception 'PASS_UNAVAILABLE';end if;
     -- Rotate only on explicit request; previously issued pass is revoked.
     secret:=encode(extensions.gen_random_bytes(32),'hex');
     code:=lpad((('x'||encode(extensions.gen_random_bytes(4),'hex'))::bit(32)::bigint%1000000)::text,6,'0');
     insert into private.pickup_tokens(order_id,vendor_id,digest,manual_code,day,expires_at)values(o.id,vid,encode(extensions.digest(secret,'sha256'),'hex'),code,(o.slot at time zone 'Asia/Kolkata')::date,o.slot+interval '2 hours')on conflict(order_id)do update set digest=excluded.digest,manual_code=excluded.manual_code,expires_at=excluded.expires_at where private.pickup_tokens.redeemed_at is null;
     return jsonb_build_object('secret',secret,'manual_code',code,'expires_at',o.slot+interval '2 hours');
   elsif action='feedback' then
     if o.user_id<>actor then raise exception 'OWNER_REQUIRED';end if;
     insert into public.feedback(order_id,user_id,message)values(o.id,actor,payload->>'message');
   end if;
   insert into public.audit_events(vendor_id,actor,action,detail)values(vid,actor,action,jsonb_build_object('order_id',o.id));
   select * into o from public.orders where id=o.id;return to_jsonb(o);
 elsif action in('lookup','redeem')then
   if not private.member_vendor(vid,array['pickup','manager','operator'])then raise exception 'PICKUP_PERMISSION';end if;
   select x.* into o from private.pickup_tokens p join public.orders x on x.id=p.order_id where p.vendor_id=vid and ((length(payload->>'credential')=64 and p.digest=encode(extensions.digest(payload->>'credential','sha256'),'hex'))or(p.manual_code=payload->>'credential' and p.day=day_local)) for update of x;
   if o.id is null then return jsonb_build_object('error','INVALID_PICKUP_CREDENTIAL');end if;
   if o.status='COLLECTED' then return jsonb_build_object('error','ALREADY_COLLECTED');end if;
   if exists(select 1 from private.pickup_tokens where order_id=o.id and expires_at<=now())then return jsonb_build_object('error','PICKUP_EXPIRED');end if;
   if o.payment<>'SUCCEEDED' or o.status<>'READY' then return jsonb_build_object('error','NOT_READY');end if;
   if action='redeem' then
     update private.pickup_tokens set redeemed_at=now()where order_id=o.id and redeemed_at is null;
     if not found then raise exception 'ALREADY_COLLECTED';end if;
     update public.orders set status='COLLECTED',updated_at=now()where id=o.id;
     insert into public.audit_events(vendor_id,actor,action,detail)values(vid,actor,'HANDOVER',jsonb_build_object('order_id',o.id));
   end if;
   return jsonb_build_object('token',o.token,'items',o.items,'status',case when action='redeem' then 'COLLECTED'else o.status end);
 elsif action='display' then
   if not private.member_vendor(vid,array['display','manager','operator'])then raise exception 'DISPLAY_PERMISSION';end if;
   select coalesce(jsonb_agg(jsonb_build_object('token',token,'status',status,'counter','A')),'[]')into result from public.orders where vendor_id=vid and status in('PREPARING','READY') and slot>now()-interval '2 hours';return result;
 elsif action in('stock','menu','station','settings')then
   if not private.member_vendor(vid,array['manager','operator'])then raise exception 'MANAGER_REQUIRED';end if;
   if action='stock' then
     if length(payload->>'reason')<5 then raise exception 'REASON_REQUIRED';end if;
     q:=(payload->>'delta')::int;if q=0 or abs(q)>1000 then raise exception 'INVALID_ADJUSTMENT';end if;
     update public.menu_items set stock=stock+q where id=(payload->>'item_id')::uuid and vendor_id=vid and stock+q>=0;
     if not found then raise exception 'INVALID_STOCK';end if;
     insert into public.stock_ledger(item_id,delta,reason,actor)values((payload->>'item_id')::uuid,q,payload->>'reason',actor);
   elsif action='menu' then
     if (payload->>'price')::int not between 100 and 100000 then raise exception 'INVALID_PRICE';end if;
     update public.menu_items set price=(payload->>'price')::int,active=(payload->>'active')::boolean where id=(payload->>'item_id')::uuid and vendor_id=vid;
   elsif action='station' then
     update public.stations set paused=(payload->>'paused')::boolean where vendor_id=vid and id=payload->>'station';
     if (payload->>'paused')::boolean then update public.orders set delayed=true,updated_at=now()where vendor_id=vid and reservation='COMMITTED' and status not in('COLLECTED','CANCELLED') and id in(select order_id from public.allocations where station=payload->>'station' and minute>=now());end if;
   elsif action='settings' then
     update public.vendors set paused=(payload->>'paused')::boolean,open_minute=(payload->>'open_minute')::int,close_minute=(payload->>'close_minute')::int,working_days=array(select jsonb_array_elements_text(payload->'working_days')::int),holidays=array(select jsonb_array_elements_text(payload->'holidays')::date)where id=vid;
   end if;
   insert into public.audit_events(vendor_id,actor,action,detail)values(vid,actor,action,payload-'credential');return jsonb_build_object('ok',true);
 elsif action='control' then
   if m.role not in('admin','operator')then raise exception 'ADMIN_REQUIRED';end if;
   select jsonb_build_object('orders',count(*),'completed',count(*)filter(where status='COLLECTED'),'gov',coalesce(sum(total)filter(where payment='SUCCEEDED'),0),'issues',(select count(*)from public.feedback f join public.orders x on x.id=f.order_id join public.vendors z on z.id=x.vendor_id where z.campus_id=m.campus_id))into result from public.orders x join public.vendors z on z.id=x.vendor_id where z.campus_id=m.campus_id;return result;
 end if;
 raise exception 'UNKNOWN_OPERATION';
end $$;
revoke all on function private.dispatch(text,jsonb) from public;
grant execute on function private.dispatch(text,jsonb) to authenticated;
create function public.campus_api(action text,payload jsonb default '{}')returns jsonb language sql security invoker set search_path='' as $$select private.dispatch(action,payload)$$;
revoke all on function public.campus_api(text,jsonb)from public,anon;
grant execute on function public.campus_api(text,jsonb)to authenticated;

-- Private invalidation notices contain no order payload. RLS authorizes each subscription.
create function private.broadcast_order()returns trigger language plpgsql security definer set search_path='' as $$begin
 perform realtime.send(jsonb_build_object('changed',true),'changed','user:'||new.user_id::text,true);
 perform realtime.send(jsonb_build_object('changed',true),'changed','vendor:'||new.vendor_id::text,true);
 return new;end$$;
revoke all on function private.broadcast_order()from public;
create trigger order_notice after insert or update on public.orders for each row execute function private.broadcast_order();
create policy private_order_topics on realtime.messages for select to authenticated using(extension='broadcast' and (realtime.topic()='user:'||(select auth.uid())::text or exists(select 1 from public.memberships m where m.user_id=(select auth.uid()) and m.role in('manager','kitchen','pickup','display','operator') and realtime.topic()='vendor:'||m.vendor_id::text)));
