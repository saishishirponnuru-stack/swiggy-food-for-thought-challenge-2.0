-- Discovery executes the same rollback-only admission checks as checkout.
create function private.discovery(action text,payload jsonb)returns jsonb language plpgsql security definer set search_path='' as $$
#variable_conflict use_column
declare m public.memberships;v public.vendors;i public.menu_items;now_at timestamptz:=private.demo_now();s timestamptz;slots jsonb;choices jsonb:='[]';options jsonb:='[]';candidate jsonb;reason text;minutes int:=coalesce((payload->>'minutes')::int,20);budget int:=coalesce((payload->>'budget')::int,8000);end_at timestamptz;local_day date;local_minute int;
begin
select * into m from public.memberships where user_id=auth.uid();
if m.role is distinct from 'student' then raise exception 'STUDENT_REQUIRED';end if;
select * into v from public.vendors where campus_id=m.campus_id and id='10000000-0000-4000-8000-000000000001';
if v.id is null then raise exception 'VENDOR_SCOPE';end if;
if minutes not between 5 and 120 or budget not between 100 and 100000 then raise exception 'INVALID_DISCOVERY_INPUT';end if;
end_at:=now_at+minutes*interval '1 minute';
s:=date_trunc('hour',now_at)+(ceil(extract(minute from now_at)/5)*5+15)*interval '1 minute';
while s<=now_at+interval '2 hours' loop
 local_day:=(s at time zone 'Asia/Kolkata')::date;
 local_minute:=extract(hour from s at time zone 'Asia/Kolkata')::int*60+extract(minute from s at time zone 'Asia/Kolkata')::int;
 if not v.paused and extract(isodow from s at time zone 'Asia/Kolkata')::int=any(v.working_days) and not(local_day=any(v.holidays)) and local_minute>=v.open_minute+10 and local_minute<v.close_minute then options:=options||jsonb_build_array(s);end if;
 s:=s+interval '5 minutes';
end loop;
if action='group_options' then return jsonb_build_object('options',options,'now',now_at);end if;
if v.paused then reason:='PAUSED';
elsif not exists(select 1 from public.menu_items where vendor_id=v.id and active and category<>'QA' and price<=budget)then reason:='BUDGET';
elsif not exists(select 1 from public.menu_items where vendor_id=v.id and active and category<>'QA' and price<=budget and stock>walk_in_stock)then reason:='STOCK';
else
 for i in select * from public.menu_items where vendor_id=v.id and active and category<>'QA' and stock>walk_in_stock and price<=budget and (not coalesce((payload->>'vegetarian')::boolean,false) or vegetarian) order by minutes,price,id limit 24 loop
  slots:=private.commerce_dispatch('offers',jsonb_build_object('lines',jsonb_build_array(jsonb_build_object('item_id',i.id,'quantity',1,'price',i.price))));
  select value into candidate from jsonb_array_elements(slots)where value#>>'{}' is not null and (value#>>'{}')::timestamptz<=end_at order by (value#>>'{}')::timestamptz limit 1;
  if candidate is not null then choices:=choices||jsonb_build_array(jsonb_build_object('item',to_jsonb(i),'slot',candidate));end if;
 end loop;
 if jsonb_array_length(choices)=0 then
  if jsonb_array_length(options)=0 then reason:='CLOSED';
  elsif (options->>0)::timestamptz>end_at then reason:='BREAK_TOO_SHORT';
  else reason:='CAPACITY';end if;
 end if;
end if;
return jsonb_build_object('candidates',choices,'reason',reason,'now',now_at,'next_collection',options->0,'open_minute',v.open_minute,'close_minute',v.close_minute,'paused',v.paused);
end$$;
revoke all on function private.discovery(text,jsonb)from public,authenticated;

-- Preserve every previously issued 16-hex invitation. Normalize pasted codes at the boundary.
do $$declare source text;begin
select pg_get_functiondef('private.features(text,jsonb)'::regprocedure)into source;
source:=replace(source,'upper(payload->>''code'')','upper(regexp_replace(trim(payload->>''code''),''\s'','''',''g''))');
source:=replace(source,'if (payload->>''slot'')::timestamptz<', 'if payload->>''slot'' is null then raise exception ''GROUP_WINDOW_RANGE'';end if; if (payload->>''slot'')::timestamptz<');
source:=replace(source,'''members'',(select count(*)', '''is_owner'',g.owner_id=actor,''my_order'',(select jsonb_build_object(''token'',token,''status'',status)from public.orders where group_id=g.id and user_id=actor order by created_at desc limit 1),''members'',(select count(*)');
execute source;
select pg_get_functiondef('private.dispatch(text,jsonb)'::regprocedure)into source;
source:=replace(source,'return private.commerce_dispatch(action,payload);','if action in(''quickpick'',''group_options'')then return private.discovery(action,payload);end if;return private.commerce_dispatch(action,payload);');execute source;
end$$;

create function private.group_manage(action text,payload jsonb)returns jsonb language plpgsql security definer set search_path='' as $$
declare m public.memberships;g public.groups;begin
select * into m from public.memberships where user_id=auth.uid();
if m.role is distinct from 'student' then raise exception 'STUDENT_REQUIRED';end if;
select * into g from public.groups where code=upper(trim(payload->>'code')) and campus_id=m.campus_id for update;
if g.id is null or not exists(select 1 from public.group_members where group_id=g.id and user_id=m.user_id)then raise exception 'GROUP_NOT_FOUND_OR_EXPIRED';end if;
if action='group_close' then
 if g.owner_id<>m.user_id then raise exception 'OWNER_REQUIRED';end if;
 update public.groups set expires_at=least(expires_at,private.demo_now())where id=g.id;
else
 delete from public.group_members where group_id=g.id and user_id=m.user_id;
 if g.owner_id=m.user_id then update public.groups set expires_at=least(expires_at,private.demo_now())where id=g.id;end if;
end if;
return jsonb_build_object('ok',true);end$$;
revoke all on function private.group_manage(text,jsonb)from public,authenticated;
do $$declare source text;begin select pg_get_functiondef('private.dispatch(text,jsonb)'::regprocedure)into source;execute replace(source,'return private.commerce_dispatch(action,payload);','if action in(''group_close'',''group_leave'')then return private.group_manage(action,payload);end if;return private.commerce_dispatch(action,payload);');end$$;
