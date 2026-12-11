create table private.payment_secret(id boolean primary key default true check(id),secret text not null check(length(secret)>=64));
alter table private.payment_secret enable row level security;
alter table public.orders add column tender text not null default 'demo' check(tender in('demo','cash','external_upi'));
create function private.valid_demo_event(actor uuid,order_id text,outcome text,tender text,signature text)returns boolean language sql stable security definer set search_path='' as $$select coalesce(signature=encode(extensions.hmac('campus-demo-v1:'||actor::text||':'||order_id||':'||outcome||':'||tender,secret,'sha256'),'hex'),false)from private.payment_secret where id$$;
revoke all on function private.valid_demo_event(uuid,text,text,text,text)from public,authenticated;
do $$declare source text;begin
select pg_get_functiondef('private.commerce_dispatch(text,jsonb)'::regprocedure)into source;
source:=replace(source,'if action=''pay'' then','if action=''pay'' then if not coalesce(private.valid_demo_event(actor,payload->>''order_id'',payload->>''outcome'',coalesce(payload->>''tender'',''demo''),payload->>''signature''),false)then raise exception ''INVALID_PROVIDER_EVENT'';end if; if (m.role=''student'' and coalesce(payload->>''tender'',''demo'')<>''demo'')or(m.role<>''student'' and coalesce(payload->>''tender'',''demo'')not in(''cash'',''external_upi''))then raise exception ''INVALID_TENDER'';end if;');
source:=replace(source,'set payment=''SUCCEEDED'',status=''CONFIRMED''','set tender=coalesce(payload->>''tender'',''demo''),payment=''SUCCEEDED'',status=''CONFIRMED''');
execute source;end$$;

create function private.expire_holds()returns int language plpgsql security definer set search_path='' as $$
declare vid uuid;o public.orders;line jsonb;released int:=0;begin
for vid in select distinct vendor_id from public.orders where reservation='ACTIVE' and expires_at<=private.demo_now()order by vendor_id loop
 perform pg_advisory_xact_lock(hashtextextended(vid::text,0));
 for o in select * from public.orders where vendor_id=vid and reservation='ACTIVE' and expires_at<=private.demo_now()for update loop
   for line in select x from jsonb_array_elements(o.items)x order by x->>'item_id' loop
    update public.menu_items set stock=stock+(line->>'quantity')::int where id=(line->>'item_id')::uuid and vendor_id=vid;
    insert into public.stock_ledger(item_id,order_id,delta,reason)values((line->>'item_id')::uuid,o.id,(line->>'quantity')::int,'EXPIRE');
   end loop;
   update public.orders set status='EXPIRED',reservation='EXPIRED',updated_at=private.demo_now()where id=o.id;
   released:=released+1;
 end loop;
end loop;
delete from private.rate_limits where window_start<private.demo_now()-interval '1 day';
return released;end$$;
revoke all on function private.expire_holds()from public,authenticated;
create extension if not exists pg_cron;
select cron.schedule('campus-demo-expiry','* * * * *','select private.expire_holds()');
create index notification_owner_date on public.notifications(user_id,created_at desc);
create index batch_vendor_start on public.food_batches(vendor_id,collection_start);
create index group_member_user on public.group_members(user_id);
