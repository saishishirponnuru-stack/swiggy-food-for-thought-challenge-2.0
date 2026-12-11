-- Retain historical IDs; classification changes discovery, never order snapshots.
alter table public.menu_items add column internal_fixture boolean generated always as
(category='QA' or id between '60000000-0000-4000-8000-000000000001'::uuid and '60000000-0000-4000-8000-000000000004'::uuid) stored;
alter table private.demo_clock add column frozen boolean not null default false;
create or replace function private.demo_now() returns timestamptz language sql volatile security definer set search_path='' as $$
  select case when frozen then base else coalesce(base+(clock_timestamp()-started),statement_timestamp()) end from private.demo_clock where id
$$;
-- Apply commands behind the existing operator-only, demo-tenant-checked dispatcher.
do $$ declare src text; begin
select pg_get_functiondef('private.dispatch(text,jsonb)'::regprocedure) into src;
src:=replace(src,'''simulated'',(select base','''frozen'',(select frozen from private.demo_clock where id),''simulated'',(select base');
src:=replace(src,'update private.demo_clock set base=(payload->>''base'')::timestamptz,started=clock_timestamp()where id;', $clock$
 if payload ? 'command' and payload->>'command' not in ('freeze','resume','5','15','30') then raise exception 'INVALID_CLOCK'; end if;
 perform 1 from private.demo_clock where id for update;
 update private.demo_clock set base=case
   when payload->>'command' in ('freeze','resume') then private.demo_now()
   when payload ? 'command' then private.demo_now()+(payload->>'command')::int*interval '1 minute'
   else (payload->>'base')::timestamptz end,
 frozen=case when payload->>'command'='freeze' then true when payload->>'command' in ('5','15','30') then frozen else false end,
 started=clock_timestamp() where id;
 $clock$);
execute src;
select pg_get_functiondef('private.discovery(text,jsonb)'::regprocedure) into src;
src:=replace(src,'category<>''QA''','not internal_fixture');
src:=replace(src,'*5+15','*5+10');
src:=replace(src,'if v.paused then reason:=''PAUSED'';', 'if v.paused then reason:=''PAUSED''; elsif jsonb_array_length(options)=0 then reason:=''CLOSED''; elsif (options->>0)::timestamptz>end_at then reason:=''BREAK_TOO_SHORT'';');
src:=replace(src,'jsonb_build_object(''lines'',jsonb_build_array(quoted))','jsonb_build_object(''lines'',jsonb_build_array(quoted),''until'',end_at,''first_only'',true)');
execute src;
select pg_get_functiondef('private.commerce_dispatch(text,jsonb)'::regprocedure) into src;
src:=replace(src,'or jsonb_array_length(result)>=9','or s>(payload->>''until'')::timestamptz or jsonb_array_length(result)>=case when payload->>''first_only''=''true'' then 1 else 9 end');
execute src;
end $$;

-- Reuse an existing batch per scenario window; keep referenced historical batches untouched.
do $$ declare src text;begin
select pg_get_functiondef('private.demo_scenario(jsonb)'::regprocedure) into src;
src:=replace(src,'if kind=''drop'' then drop_result:=','if kind=''drop'' then select jsonb_build_object(''id'',b.id) into drop_result from public.food_batches b where b.item_id=fixture_ids[4] and b.collection_start=(payload->>''base'')::timestamptz+interval ''30 minutes'' and b.cancelled_at is null order by b.recorded_at limit 1; end if; if kind=''drop'' and drop_result is null then drop_result:=');
src:=replace(src,'set base=(payload','set frozen=false,base=(payload');
execute src;
end $$;
-- Index live commitments for repeated batch reads.
create index if not exists orders_batch_commitment on public.orders(batch_id) where batch_id is not null and reservation in ('ACTIVE','COMMITTED');
