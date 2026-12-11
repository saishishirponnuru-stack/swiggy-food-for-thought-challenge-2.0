-- Business time can move for demonstrations. Activity arrival and security throttles cannot.
alter table public.orders add column recorded_at timestamptz not null default statement_timestamp();
alter table public.notifications add column recorded_at timestamptz not null default statement_timestamp();
alter table public.reward_ledger add column recorded_at timestamptz not null default statement_timestamp();
create index order_owner_recorded on public.orders(user_id,recorded_at desc);
create index order_vendor_recorded on public.orders(vendor_id,recorded_at desc);
create index notification_owner_recorded on public.notifications(user_id,recorded_at desc);
do $$declare source text;begin
select pg_get_functiondef('private.commerce_dispatch(text,jsonb)'::regprocedure)into source;
source:=replace(source,'insert into private.rate_limits values(actor,action,date_trunc(''minute'',private.demo_now()),1) on conflict(actor,operation,window_start) do update set count=private.rate_limits.count+1 returning count into n;
 if n>(case when action in(''redeem'',''lookup'') then 20 else 120 end) then raise exception ''RATE_LIMIT''; end if;','');execute source;
select pg_get_functiondef('private.rewards(text,jsonb)'::regprocedure)into source;source:=replace(source,'order by created_at desc limit 50','order by recorded_at desc,created_at desc limit 50');execute source;
select pg_get_functiondef('private.expire_holds()'::regprocedure)into source;source:=replace(source,'delete from private.rate_limits where window_start<private.demo_now()-interval ''1 day''','delete from private.rate_limits where window_start<statement_timestamp()-interval ''1 day''');execute source;
end$$;
create or replace function public.campus_api(action text,payload jsonb default '{}')returns jsonb language plpgsql security definer set search_path='' as $$
declare actor uuid:=auth.uid();requests int;begin
if actor is null then raise exception 'AUTH_REQUIRED';end if;
insert into private.rate_limits values(actor,action,date_trunc('minute',statement_timestamp()),1)on conflict(actor,operation,window_start)do update set count=private.rate_limits.count+1 returning count into requests;
if requests>(case when action in('lookup','redeem')then 20 else 120 end)then raise exception 'RATE_LIMIT';end if;
return private.dispatch(action,payload);end$$;
revoke all on function public.campus_api(text,jsonb)from public,anon;grant execute on function public.campus_api(text,jsonb)to authenticated;
notify pgrst,'reload schema';
