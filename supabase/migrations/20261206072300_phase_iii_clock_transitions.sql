-- Commit natural expirations before a rewind and immediately after a forward jump.
create function private.before_clock_change() returns trigger language plpgsql security definer set search_path='' as $$
declare old_time timestamptz := private.demo_now(); target timestamptz := coalesce(new.base, statement_timestamp());
begin
 if target < old_time then
   perform private.expire_holds();
   update public.groups set expires_at=target where expires_at<=old_time and expires_at>target;
   update private.pickup_tokens set real_deadline=statement_timestamp()
     where redeemed_at is null and expires_at<=old_time and real_deadline>statement_timestamp();
 end if;
 return new;
end $$;
create function private.after_clock_change() returns trigger language plpgsql security definer set search_path='' as $$
begin perform private.expire_holds();return new;end $$;
revoke all on function private.before_clock_change(), private.after_clock_change() from public;
create trigger before_demo_clock before update on private.demo_clock for each row execute function private.before_clock_change();
create trigger after_demo_clock after update on private.demo_clock for each row execute function private.after_clock_change();
do $$ declare src text;begin
 select pg_get_functiondef('private.dispatch(text,jsonb)'::regprocedure) into src;
 src:=replace(src,'''frozen'',(select frozen','''revision'',(select started from private.demo_clock where id),''frozen'',(select frozen');
 execute src;
end $$;
