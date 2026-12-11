create or replace function public.campus_api(action text,payload jsonb default '{}')returns jsonb language plpgsql security definer set search_path='' as $$
declare request_actor uuid:=auth.uid();requests int;begin
if request_actor is null then raise exception 'AUTH_REQUIRED';end if;
insert into private.rate_limits values(request_actor,action,date_trunc('minute',statement_timestamp()),1)on conflict(actor,operation,window_start)do update set count=private.rate_limits.count+1 returning count into requests;
if requests>(case when action in('lookup','redeem')then 20 else 120 end)then raise exception 'RATE_LIMIT';end if;
return private.dispatch(action,payload);end$$;
