do $$ declare src text;begin
select pg_get_functiondef('private.demo_scenario(jsonb)'::regprocedure) into src;
src:=replace(replace(src,'quantity_cap,walk_in_stock,release_at','quantity_cap,release_at'),'''30 minutes'',10,1,starts','''30 minutes'',10,starts');execute src;
select pg_get_functiondef('private.commerce_dispatch(text,jsonb)'::regprocedure) into src;
src:=replace(src,'job record;','last_capacity text; job record;');
src:=replace(src,'when raise_exception then null;', $err$when raise_exception then
 if sqlerrm like 'COUNTER_FULL%' then last_capacity:='COLLECTION_CAPACITY';
 elsif sqlerrm like 'CAPACITY_FULL%' or sqlerrm like 'STATION_PAUSED%' then last_capacity:='PREPARATION_CAPACITY';end if;$err$);
src:=replace(src,'return result;'||chr(10)||' elsif action=''cart''', $result$
 if payload->>'diagnostics'='true' then return jsonb_build_object('slots',result,'reason',last_capacity);end if;
 return result;
 elsif action='cart'$result$);
execute src;
select pg_get_functiondef('private.discovery(text,jsonb)'::regprocedure) into src;
src:=replace(src,'*5+10','*5+case when action=''group_options'' then 15 else 10 end');
src:=replace(src,'''first_only'',true','''first_only'',true,''diagnostics'',true');
src:=replace(src,'select value into candidate','reason:=coalesce(slots->>''reason'',reason);slots:=slots->''slots''; select value into candidate');
src:=replace(src,'else reason:=''CAPACITY''','else reason:=coalesce(reason,''CAPACITY'')');
execute src;
end $$;
-- Limit pass lifetime by elapsed wall time even when a recording is frozen or rewound.
alter table private.pickup_tokens add column real_deadline timestamptz default (statement_timestamp()+interval '2 hours');
create function private.refresh_pickup_deadline() returns trigger language plpgsql set search_path='' as $$
begin new.real_deadline:=statement_timestamp()+interval '2 hours';return new;end $$;
create trigger refresh_pass_deadline before update of digest on private.pickup_tokens for each row execute function private.refresh_pickup_deadline();
do $$ declare src text;begin
select pg_get_functiondef('private.commerce_dispatch(text,jsonb)'::regprocedure) into src;
src:=replace(src,'where order_id=o.id and expires_at<=private.demo_now()','where order_id=o.id and (expires_at<=private.demo_now() or real_deadline<=statement_timestamp())');execute src;
end $$;