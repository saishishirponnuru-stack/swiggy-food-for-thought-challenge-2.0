create function private.capacity_summary(payload jsonb)returns jsonb language plpgsql security definer set search_path='' as $$
declare m public.memberships;v public.vendors;result jsonb;begin
select * into m from public.memberships where user_id=auth.uid();if m.role not in('manager','operator','admin')then raise exception 'MANAGER_REQUIRED';end if;
select * into v from public.vendors where id=coalesce(m.vendor_id,(payload->>'vendor_id')::uuid,'10000000-0000-4000-8000-000000000001'::uuid)and campus_id=m.campus_id;if v.id is null then raise exception 'VENDOR_SCOPE';end if;
with minutes as(select s.id,s.parallel,s.walk_in,s.paused,tick.minute,coalesce(sum(a.units)filter(where o.id is not null),0)::int booked
from public.stations s cross join generate_series(date_trunc('minute',private.demo_now()),date_trunc('minute',private.demo_now())+interval '59 minutes',interval '1 minute')tick(minute)
left join public.allocations a on a.vendor_id=s.vendor_id and a.station=s.id and a.minute=tick.minute
left join public.orders o on o.id=a.order_id and(o.reservation='COMMITTED'or o.reservation='ACTIVE'and o.expires_at>private.demo_now())
where s.vendor_id=v.id group by s.id,s.parallel,s.walk_in,s.paused,tick.minute),buckets as(select id,parallel,walk_in,paused,date_trunc('hour',minute)+floor(extract(minute from minute)/5)*interval '5 minutes' bucket_at,max(booked)booked_peak,min(greatest(0,parallel-booked))total_left,min(case when paused then 0 else greatest(0,parallel-walk_in-booked)end)digital_left from minutes group by id,parallel,walk_in,paused,bucket_at)
select coalesce(jsonb_agg(buckets order by id,bucket_at),'[]')into result from buckets;return result;end$$;
revoke all on function private.capacity_summary(jsonb)from public,authenticated;
create function private.merchant_issue(payload jsonb)returns jsonb language plpgsql security definer set search_path='' as $$
declare m public.memberships;fid uuid;begin
select * into m from public.memberships where user_id=auth.uid();if m.role not in('manager','operator')then raise exception 'MANAGER_REQUIRED';end if;
if coalesce(length(payload->>'reason'),0)not between 5 and 200 then raise exception 'REASON_REQUIRED';end if;
update public.feedback set resolved=true where id=(payload->>'issue_id')::uuid and order_id in(select id from public.orders where vendor_id=m.vendor_id)returning id into fid;if fid is null then raise exception 'ISSUE_SCOPE';end if;
insert into public.audit_events(vendor_id,actor,action,detail)values(m.vendor_id,m.user_id,'MERCHANT_ISSUE',payload);return jsonb_build_object('ok',true);end$$;
revoke all on function private.merchant_issue(jsonb)from public,authenticated;
do $$declare source text;begin select pg_get_functiondef('private.dispatch(text,jsonb)'::regprocedure)into source;source:=replace(source,'return private.commerce_dispatch(action,payload);','if action=''capacity_summary''then return private.capacity_summary(payload);end if;if action=''merchant_issue''then return private.merchant_issue(payload);end if;return private.commerce_dispatch(action,payload);');execute source;end$$;
