create function private.campus_roles(payload jsonb)returns jsonb language plpgsql security definer set search_path='' as $$
declare m public.memberships;target public.memberships;next_role text:=payload->>'role';vid uuid:=(payload->>'vendor_id')::uuid;begin
select * into m from public.memberships where user_id=auth.uid();if m.role not in('admin','operator')then raise exception 'ADMIN_REQUIRED';end if;
select * into target from public.memberships where user_id=(payload->>'user_id')::uuid and campus_id=m.campus_id for update;
if target.user_id is null or target.user_id=m.user_id or target.role in('admin','operator')or next_role is null or next_role not in('student','manager','kitchen','pickup','display')then raise exception 'ROLE_SCOPE';end if;
if coalesce(length(payload->>'reason'),0)not between 5 and 200 then raise exception 'REASON_REQUIRED';end if;
if next_role='student'then vid:=null;elsif not exists(select 1 from public.vendors where id=vid and campus_id=m.campus_id)then raise exception 'VENDOR_SCOPE';end if;
update public.memberships set role=next_role,vendor_id=vid where user_id=target.user_id;
insert into public.audit_events(vendor_id,actor,action,detail)values(vid,m.user_id,'CAMPUS_ROLE',jsonb_build_object('user_id',target.user_id,'from',target.role,'to',next_role,'reason',payload->>'reason'));
return jsonb_build_object('ok',true);end$$;
revoke all on function private.campus_roles(jsonb)from public,authenticated;
do $$declare source text;begin
select pg_get_functiondef('private.campus_admin(text,jsonb)'::regprocedure)into source;
source:=replace(source,'''roles'',(select coalesce(jsonb_agg(x),''[]'')','''members'',(select coalesce(jsonb_agg(jsonb_build_object(''user_id'',user_id,''role'',role,''vendor_id'',vendor_id)),''[]'')from public.memberships where campus_id=m.campus_id),''roles'',(select coalesce(jsonb_agg(x),''[]'')');execute source;
select pg_get_functiondef('private.dispatch(text,jsonb)'::regprocedure)into source;source:=replace(source,'return private.commerce_dispatch(action,payload);','if action=''campus_role''then return private.campus_roles(payload);end if;return private.commerce_dispatch(action,payload);');execute source;end$$;
