create table private.demo_clock(id boolean primary key default true check(id),base timestamptz,started timestamptz not null default clock_timestamp());
alter table private.demo_clock enable row level security;
insert into private.demo_clock(id)values(true);
create function private.demo_now()returns timestamptz language sql volatile security definer set search_path='' as $$select coalesce(base+(clock_timestamp()-started),statement_timestamp())from private.demo_clock where id$$;
revoke all on function private.demo_now()from public;
grant execute on function private.demo_now()to authenticated;
alter function private.dispatch(text,jsonb)rename to commerce_dispatch;
revoke execute on function private.commerce_dispatch(text,jsonb)from authenticated;
do $$declare source text;begin select pg_get_functiondef('private.commerce_dispatch(text,jsonb)'::regprocedure)into source;execute replace(source,'now()','private.demo_now()');end$$;
alter table public.orders alter column created_at set default private.demo_now();
alter table public.orders alter column updated_at set default private.demo_now();
create function private.dispatch(action text,payload jsonb)returns jsonb language plpgsql security definer set search_path='' as $$
declare actor uuid:=auth.uid();role_name text;begin
if actor is null then raise exception 'AUTH_REQUIRED';end if;
select role into role_name from public.memberships where user_id=actor;
if role_name is null then raise exception 'MEMBERSHIP_REQUIRED';end if;
if action='clock' then return jsonb_build_object('now',private.demo_now(),'simulated',(select base is not null from private.demo_clock where id));end if;
if action='demo_clock' then
 if role_name<>'operator' then raise exception 'DEMO_OPERATOR_REQUIRED';end if;
 if not exists(select 1 from public.memberships m join public.campuses c on c.id=m.campus_id where m.user_id=actor and c.dataset='demo')then raise exception 'DEMO_ONLY';end if;
 update private.demo_clock set base=(payload->>'base')::timestamptz,started=clock_timestamp()where id;
 insert into public.audit_events(actor,action,detail)values(actor,'DEMO_CLOCK',payload);
 return jsonb_build_object('now',private.demo_now());
end if;
return private.commerce_dispatch(action,payload);
end$$;
revoke all on function private.dispatch(text,jsonb)from public;
grant execute on function private.dispatch(text,jsonb)to authenticated;
