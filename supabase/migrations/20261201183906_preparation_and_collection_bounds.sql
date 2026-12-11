alter table public.vendors add column max_ready_hold_minutes int not null default 10 check(max_ready_hold_minutes between 1 and 60);
alter table public.orders add column accepted_at timestamptz;
alter table public.orders add column preparing_at timestamptz;
alter table public.orders add column ready_at timestamptz;
alter table public.orders add column collected_at timestamptz;
alter table public.orders add column disposition text check(disposition in('no_show','discarded'));
create function private.order_times()returns trigger language plpgsql security definer set search_path='' as $$
declare due timestamptz;hold_minutes int;finished timestamptz;begin
if new.status is distinct from old.status then
 if new.status='ACCEPTED' then new.accepted_at:=private.demo_now();end if;
 if new.status='PREPARING' then
  select min(minute)into due from public.allocations where order_id=new.id and station not in('packing','pickup');
  if private.demo_now()<due then raise exception 'PREPARATION_NOT_DUE: follow the reserved preparation window';end if;
  new.preparing_at:=private.demo_now();
 end if;
 if new.status='READY' then
  select max_ready_hold_minutes into hold_minutes from public.vendors where id=new.vendor_id;
  select max(finished_at)into finished from public.preparation_jobs where order_id=new.id;
  if private.demo_now()<new.slot-hold_minutes*interval '1 minute' then raise exception 'READY_TOO_EARLY: preserve the merchant collection policy';end if;
  if finished<new.slot-hold_minutes*interval '1 minute' then raise exception 'PREPARED_TOO_EARLY: manager must resolve this order';end if;
  new.ready_at:=private.demo_now();
 end if;
 if new.status='COLLECTED' then new.collected_at:=private.demo_now();end if;
end if;return new;end$$;
revoke all on function private.order_times()from public;
create trigger order_times before update on public.orders for each row execute function private.order_times();
do $$declare source text;begin
select pg_get_functiondef('private.commerce_dispatch(text,jsonb)'::regprocedure)into source;
source:=replace(source,'if o.payment<>''SUCCEEDED'' or o.status<>''READY'' then return jsonb_build_object(''error'',''NOT_READY'');end if;',
'if o.payment<>''SUCCEEDED'' or o.status<>''READY'' then return jsonb_build_object(''error'',''NOT_READY'');end if;
if o.ready_at is null or private.demo_now()>o.ready_at+(select max_ready_hold_minutes from public.vendors where id=vid)*interval ''1 minute'' then return jsonb_build_object(''error'',''READY_HOLD_EXCEEDED: ask the merchant to resolve this order'');end if;');
source:=replace(source,'update public.vendors set paused=(payload->>''paused'')::boolean,open_minute=', 'update public.vendors set max_ready_hold_minutes=coalesce((payload->>''max_ready_hold_minutes'')::int,max_ready_hold_minutes),paused=(payload->>''paused'')::boolean,open_minute=');
execute source;end$$;
create function private.dispose_order(payload jsonb)returns jsonb language plpgsql security definer set search_path='' as $$
declare m public.memberships;o public.orders;begin
select * into m from public.memberships where user_id=auth.uid();
if m.role not in('manager','operator')or m.vendor_id is null then raise exception 'MANAGER_REQUIRED';end if;
perform pg_advisory_xact_lock(hashtextextended(m.vendor_id::text,0));
select * into o from public.orders where id=(payload->>'order_id')::uuid and vendor_id=m.vendor_id for update;
if o.id is null then raise exception 'ORDER_SCOPE';end if;
if o.status='CANCELLED'and o.disposition is not null then return to_jsonb(o);end if;
if o.status not in('PREPARING','READY')or length(payload->>'reason')not between 5 and 500 then raise exception 'INVALID_DISPOSITION';end if;
update public.orders set status='CANCELLED',reservation='RELEASED',disposition='discarded',payment=case when payment='SUCCEEDED'then'REFUNDED'else payment end,updated_at=private.demo_now()where id=o.id returning * into o;
insert into public.audit_events(vendor_id,actor,action,detail)values(m.vendor_id,m.user_id,'PREPARED_DISPOSITION',jsonb_build_object('order_id',o.id,'reason',payload->>'reason','stock_returned',false));
insert into public.payment_events(order_id,event)values(o.id,'DEMO_DISPOSITION_REFUND')on conflict do nothing;
return to_jsonb(o);end$$;
revoke all on function private.dispose_order(jsonb)from public,authenticated;
do $$declare source text;begin select pg_get_functiondef('private.dispatch(text,jsonb)'::regprocedure)into source;execute replace(source,'return private.commerce_dispatch(action,payload);','if action=''dispose''then return private.dispose_order(payload);end if;return private.commerce_dispatch(action,payload);');end$$;
