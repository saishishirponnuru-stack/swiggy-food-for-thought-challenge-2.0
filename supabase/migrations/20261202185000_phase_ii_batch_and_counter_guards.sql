create function private.batch_manage(payload jsonb)returns jsonb language plpgsql security definer set search_path='' as $$
declare m public.memberships;b public.food_batches;begin
select * into m from public.memberships where user_id=auth.uid();select * into b from public.food_batches where id=(payload->>'batch_id')::uuid;
if m.role not in('manager','operator')or m.vendor_id is distinct from b.vendor_id or b.id is null then raise exception 'BATCH_SCOPE';end if;
perform pg_advisory_xact_lock(hashtextextended(b.vendor_id::text,0));
if coalesce(length(payload->>'reason'),0)not between 5 and 200 then raise exception 'REASON_REQUIRED';end if;
update public.food_batches set cancelled_at=coalesce(cancelled_at,private.demo_now()),paused=true where id=b.id;
insert into public.audit_events(vendor_id,actor,action,detail)values(b.vendor_id,m.user_id,'BATCH_CANCEL',payload);
return jsonb_build_object('ok',true,'note','New admission stopped. Existing orders remain and require individual resolution.');end$$;
revoke all on function private.batch_manage(jsonb)from public,authenticated;
do $$declare source text;begin
select pg_get_functiondef('private.features(text,jsonb)'::regprocedure)into source;
source:=replace(source,'update public.food_batches set paused=','perform pg_advisory_xact_lock(hashtextextended(b.vendor_id::text,0));
   if b.cancelled_at is not null then raise exception ''BATCH_UNAVAILABLE'';end if;
   update public.food_batches set paused=');
source:=replace(source,'perform private.commerce_dispatch(''sweep'',jsonb_build_object(''vendor_id'',b.vendor_id));','select * into b from public.food_batches where id=b.id;
   if b.paused or b.cancelled_at is not null or coalesce(b.release_at,private.demo_now())>private.demo_now()then raise exception ''BATCH_UNAVAILABLE'';end if;
   perform private.commerce_dispatch(''sweep'',jsonb_build_object(''vendor_id'',b.vendor_id));');
source:=replace(source,'insert into public.food_batches(vendor_id,item_id,title,quantity_cap,collection_start,collection_end)values(m.vendor_id,i.id,payload->>''title'',(payload->>''quantity_cap'')::int,(payload->>''collection_start'')::timestamptz,(payload->>''collection_end'')::timestamptz)',
'if (payload->>''release_at'')::timestamptz>(payload->>''collection_end'')::timestamptz then raise exception ''INVALID_SCHEDULE'';end if;
   insert into public.food_batches(vendor_id,item_id,title,quantity_cap,collection_start,collection_end,release_at)values(m.vendor_id,i.id,payload->>''title'',(payload->>''quantity_cap'')::int,(payload->>''collection_start'')::timestamptz,(payload->>''collection_end'')::timestamptz,(payload->>''release_at'')::timestamptz)');
source:=replace(source,'if (payload->>''price'')::int is distinct from i.price then raise exception ''PRICE_CHANGED'';end if;',
'i.price:=(private.quote_line(jsonb_build_object(''item_id'',i.id,''quantity'',1),b.vendor_id,m.role)->>''price'')::int;
   if (payload->>''price'')::int is distinct from i.price then raise exception ''PRICE_CHANGED'';end if;');execute source;
select pg_get_functiondef('private.notify_ready()'::regprocedure)into source;
source:=replace(source,''' is ready at Counter A.''',''' is ready at ''||(select counter_name from public.vendors where id=new.vendor_id)||''.''');execute source;
select pg_get_functiondef('private.commerce_dispatch(text,jsonb)'::regprocedure)into source;
source:=replace(source,'''counter'',''A''','''counter'',v.counter_name');execute source;
select pg_get_functiondef('private.campus_admin(text,jsonb)'::regprocedure)into source;
source:=replace(source,'if action=''campus_settings'' then','if action=''campus_settings'' then
 if coalesce((payload->>''open_minute'')::int,-1)not between 0 and 1439 or coalesce((payload->>''close_minute'')::int,-1)not between 1 and 1440 or (payload->>''close_minute'')::int<=(payload->>''open_minute'')::int or jsonb_typeof(payload->''working_days'')is distinct from ''array'' or jsonb_array_length(payload->''working_days'')not between 1 and 7 or exists(select 1 from jsonb_array_elements_text(payload->''working_days'')day where day::int not between 1 and 7)or jsonb_typeof(payload->''holidays'')is distinct from ''array'' then raise exception ''INVALID_SCHEDULE'';end if;');
source:=replace(source,'reservation=''COMMITTED''and slot>=','reservation in(''ACTIVE'',''COMMITTED'')and slot>=');
source:=replace(source,'if exists(select 1 from public.orders where vendor_id=v.id',
'if exists(select 1 from public.orders where vendor_id=v.id and reservation in(''ACTIVE'',''COMMITTED'')and slot>=private.demo_now()and status not in(''COLLECTED'',''CANCELLED'')and (not(extract(isodow from slot at time zone ''Asia/Kolkata'')::int=any(array(select jsonb_array_elements_text(payload->''working_days'')::int)))or (slot at time zone ''Asia/Kolkata'')::date=any(array(select jsonb_array_elements_text(payload->''holidays'')::date))))then raise exception ''CAPACITY_COMMITTED'';end if;
 if exists(select 1 from public.orders where vendor_id=v.id');
source:=replace(source,'(break_item->>''start'')::int not between','coalesce((break_item->>''start'')::int,-1)not between');
source:=replace(source,'(break_item->>''end'')::int not between','coalesce((break_item->>''end'')::int,-1)not between');execute source;
select pg_get_functiondef('private.dispatch(text,jsonb)'::regprocedure)into source;source:=replace(source,'return private.commerce_dispatch(action,payload);','if action=''batch_cancel''then return private.batch_manage(payload);end if;return private.commerce_dispatch(action,payload);');execute source;
end$$;
