-- Proposed, funded Campus credits. One credit is one simulated paise, never real money.
create table public.reward_campaigns(id uuid primary key default gen_random_uuid(),campus_id uuid not null references public.campuses,vendor_id uuid not null,title text not null,active boolean not null default true,starts_at timestamptz not null,ends_at timestamptz not null,welcome int not null default 500 check(welcome between 0 and 5000),earn_bps int not null default 200 check(earn_bps between 0 and 1000),redeem_bps int not null default 1000 check(redeem_bps between 0 and 2000),max_redeem int not null default 2000 check(max_redeem between 0 and 10000),min_order int not null default 2000 check(min_order>=0),funding_limit int not null default 100000 check(funding_limit>=0),issued int not null default 0 check(issued>=0 and issued<=funding_limit),check(ends_at>starts_at),foreign key(vendor_id,campus_id)references public.vendors(id,campus_id),unique(id,campus_id));
create table private.reward_accounts(user_id uuid not null references auth.users,campaign_id uuid not null references public.reward_campaigns,balance int not null default 0 check(balance>=0),reserved int not null default 0 check(reserved>=0 and reserved<=balance),primary key(user_id,campaign_id));
create table public.reward_ledger(id uuid primary key default gen_random_uuid(),user_id uuid not null,campus_id uuid not null,campaign_id uuid not null,order_id uuid,kind text not null check(kind in('WELCOME','HOLD','REDEEM','RELEASE','RESTORE','EARN')),delta int not null,reserved_delta int not null default 0,created_at timestamptz not null default private.demo_now(),foreign key(user_id,campus_id)references public.memberships(user_id,campus_id),foreign key(campaign_id,campus_id)references public.reward_campaigns(id,campus_id),foreign key(order_id,user_id)references public.orders(id,user_id),unique(order_id,kind));
create unique index reward_welcome_once on public.reward_ledger(user_id,campaign_id,kind)where order_id is null;
create index reward_history_owner on public.reward_ledger(user_id,created_at desc);
alter table public.reward_campaigns enable row level security;alter table public.reward_ledger enable row level security;alter table private.reward_accounts enable row level security;
revoke all on public.reward_campaigns,public.reward_ledger from anon,authenticated;
grant select on public.reward_campaigns,public.reward_ledger to authenticated;
create policy rewards_campus on public.reward_campaigns for select to authenticated using(private.own_campus(campus_id));
create policy rewards_owner on public.reward_ledger for select to authenticated using(user_id=(select auth.uid()));
alter table public.orders add column subtotal int;
alter table public.orders add column reward_points int not null default 0 check(reward_points>=0);
alter table public.orders add column reward_campaign_id uuid;
alter table public.orders add foreign key(reward_campaign_id,campus_id)references public.reward_campaigns(id,campus_id);
insert into public.reward_campaigns(id,campus_id,vendor_id,title,starts_at,ends_at)values('50000000-0000-4000-8000-000000000001','00000000-0000-4000-8000-000000000001','10000000-0000-4000-8000-000000000001','Campus Break Credits · proposed demo','2026-12-01T00:00:00+05:30','2027-12-31T23:59:59+05:30');

create function private.rewards(action text,payload jsonb)returns jsonb language plpgsql security definer set search_path='' as $$
declare m public.memberships;c public.reward_campaigns;a private.reward_accounts;history jsonb;grant_amount int;begin
select * into m from public.memberships where user_id=auth.uid();if m.user_id is null then raise exception 'AUTH_REQUIRED';end if;
if action='reward_campaign' then
 if m.role not in('manager','operator')then raise exception 'MANAGER_REQUIRED';end if;
 select * into c from public.reward_campaigns where id=(payload->>'campaign_id')::uuid and vendor_id=m.vendor_id for update;
 if c.id is null or length(payload->>'reason')not between 5 and 200 then raise exception 'REWARDS_UNAVAILABLE';end if;
 update public.reward_campaigns set active=(payload->>'active')::boolean,welcome=(payload->>'welcome')::int,earn_bps=(payload->>'earn_bps')::int,redeem_bps=(payload->>'redeem_bps')::int,max_redeem=(payload->>'max_redeem')::int,funding_limit=(payload->>'funding_limit')::int where id=c.id;
 insert into public.audit_events(vendor_id,actor,action,detail)values(m.vendor_id,m.user_id,'REWARD_CAMPAIGN',payload);
 return jsonb_build_object('ok',true);
end if;
if m.role<>'student' then raise exception 'STUDENT_REQUIRED';end if;
select * into c from public.reward_campaigns where campus_id=m.campus_id order by active desc,ends_at desc limit 1;
if c.id is null then return jsonb_build_object('campaign',null,'balance',0,'reserved',0,'history','[]'::jsonb);end if;
if action='rewards_claim' then
 select * into c from public.reward_campaigns where id=c.id for update;
 if not c.active or private.demo_now()<c.starts_at or private.demo_now()>=c.ends_at then raise exception 'REWARDS_UNAVAILABLE';end if;
 insert into private.reward_accounts(user_id,campaign_id)values(m.user_id,c.id)on conflict do nothing;
 select * into a from private.reward_accounts where user_id=m.user_id and campaign_id=c.id for update;
 if not exists(select 1 from public.reward_ledger where user_id=m.user_id and campaign_id=c.id and kind='WELCOME')then
  grant_amount:=least(c.welcome,c.funding_limit-c.issued);
  update public.reward_campaigns set issued=issued+grant_amount where id=c.id;
  update private.reward_accounts set balance=balance+grant_amount where user_id=m.user_id and campaign_id=c.id;
  insert into public.reward_ledger(user_id,campus_id,campaign_id,kind,delta)values(m.user_id,m.campus_id,c.id,'WELCOME',grant_amount);
 end if;
end if;
select * into a from private.reward_accounts where user_id=m.user_id and campaign_id=c.id;
select coalesce(jsonb_agg(x),'[]')into history from(select kind,delta,reserved_delta,order_id,created_at from public.reward_ledger where user_id=m.user_id order by created_at desc limit 50)x;
return jsonb_build_object('campaign',to_jsonb(c),'balance',coalesce(a.balance,0),'reserved',coalesce(a.reserved,0),'available',coalesce(a.balance-a.reserved,0),'claimed',exists(select 1 from public.reward_ledger where user_id=m.user_id and campaign_id=c.id and kind='WELCOME'),'history',history);
end$$;
revoke all on function private.rewards(text,jsonb)from public,authenticated;

create function private.reward_order_hold()returns trigger language plpgsql security definer set search_path='' as $$
declare c public.reward_campaigns;a private.reward_accounts;role_name text;begin
new.subtotal:=new.total;
if new.reward_points=0 then return new;end if;
select role into role_name from public.memberships where user_id=new.user_id;
select * into c from public.reward_campaigns where vendor_id=new.vendor_id and active and starts_at<=private.demo_now() and ends_at>private.demo_now()order by ends_at desc limit 1 for update;
if role_name<>'student' or c.id is null or new.channel<>'digital' or new.subtotal<c.min_order or new.reward_points>least(c.max_redeem,new.subtotal*c.redeem_bps/10000)then raise exception 'REWARDS_UNAVAILABLE';end if;
select * into a from private.reward_accounts where user_id=new.user_id and campaign_id=c.id for update;
if a.user_id is null or a.balance-a.reserved<new.reward_points then raise exception 'REWARDS_BALANCE';end if;
new.reward_campaign_id:=c.id;new.total:=new.subtotal-new.reward_points;
update private.reward_accounts set reserved=reserved+new.reward_points where user_id=new.user_id and campaign_id=c.id;
return new;end$$;
revoke all on function private.reward_order_hold()from public,authenticated;
create trigger reward_order_hold before insert on public.orders for each row execute function private.reward_order_hold();

create function private.reward_order_event()returns trigger language plpgsql security definer set search_path='' as $$
declare c public.reward_campaigns;amount int;begin
if TG_OP='INSERT' then
 if new.reward_points>0 then insert into public.reward_ledger(user_id,campus_id,campaign_id,order_id,kind,delta,reserved_delta)values(new.user_id,new.campus_id,new.reward_campaign_id,new.id,'HOLD',0,new.reward_points);end if;return new;
end if;
if new.reward_points>0 and new.payment='SUCCEEDED' and old.payment<>'SUCCEEDED' then
 update private.reward_accounts set balance=balance-new.reward_points,reserved=reserved-new.reward_points where user_id=new.user_id and campaign_id=new.reward_campaign_id;
 insert into public.reward_ledger(user_id,campus_id,campaign_id,order_id,kind,delta,reserved_delta)values(new.user_id,new.campus_id,new.reward_campaign_id,new.id,'REDEEM',-new.reward_points,-new.reward_points);
end if;
if new.reward_points>0 and new.reservation in('RELEASED','EXPIRED')and old.reservation not in('RELEASED','EXPIRED')then
 if exists(select 1 from public.reward_ledger where order_id=new.id and kind='REDEEM')then
  update private.reward_accounts set balance=balance+new.reward_points where user_id=new.user_id and campaign_id=new.reward_campaign_id;
  insert into public.reward_ledger(user_id,campus_id,campaign_id,order_id,kind,delta)values(new.user_id,new.campus_id,new.reward_campaign_id,new.id,'RESTORE',new.reward_points);
 else
  update private.reward_accounts set reserved=reserved-new.reward_points where user_id=new.user_id and campaign_id=new.reward_campaign_id;
  insert into public.reward_ledger(user_id,campus_id,campaign_id,order_id,kind,delta,reserved_delta)values(new.user_id,new.campus_id,new.reward_campaign_id,new.id,'RELEASE',0,-new.reward_points);
 end if;
end if;
if new.status='COLLECTED' and old.status<>'COLLECTED' and new.channel='digital' then
 select * into c from public.reward_campaigns where vendor_id=new.vendor_id and active and starts_at<=private.demo_now() and ends_at>private.demo_now()order by ends_at desc limit 1 for update;
 if c.id is not null then
  amount:=least(new.total*c.earn_bps/10000,c.funding_limit-c.issued);
  if amount>0 then
   update public.reward_campaigns set issued=issued+amount where id=c.id;
   insert into private.reward_accounts(user_id,campaign_id,balance)values(new.user_id,c.id,amount)on conflict(user_id,campaign_id)do update set balance=reward_accounts.balance+excluded.balance;
   insert into public.reward_ledger(user_id,campus_id,campaign_id,order_id,kind,delta)values(new.user_id,new.campus_id,c.id,new.id,'EARN',amount);
  end if;
 end if;
end if;return new;end$$;
revoke all on function private.reward_order_event()from public,authenticated;
create trigger reward_order_event after insert or update on public.orders for each row execute function private.reward_order_event();

do $$declare source text;begin
select pg_get_functiondef('private.commerce_dispatch(text,jsonb)'::regprocedure)into source;
source:=replace(source,'expires_at,channel,items)values(oid','expires_at,channel,items,reward_points)values(oid');
source:=replace(source,'end,snapshots);','end,snapshots,coalesce((payload->>''reward_points'')::int,0));');execute source;
select pg_get_functiondef('private.dispatch(text,jsonb)'::regprocedure)into source;
source:=replace(source,'return private.commerce_dispatch(action,payload);','if action in(''rewards'',''rewards_claim'',''reward_campaign'')then return private.rewards(action,payload);end if;return private.commerce_dispatch(action,payload);');execute source;
end$$;
