-- Apply visibility and fixture grouping before the list limit, so QA traffic cannot
-- push legitimate campaigns out of discovery. Never merge independent campaigns.
alter table public.food_batches add column internal_fixture boolean generated always as (
 title ~ '^(QA fictional batch|Browser QA · afternoon batch|Phase II single-portion batch)( |$)'
) stored;
create function private.visible_drops(payload jsonb) returns jsonb language plpgsql security definer set search_path='' as $$
declare member public.memberships; snapshot timestamptz:=private.demo_now(); history boolean:=payload->>'view'='past'; result jsonb;
begin
 select * into member from public.memberships where user_id=auth.uid();
 if member.role is distinct from 'student' then raise exception 'STUDENT_REQUIRED';end if;
 with ranked as (
   select b.id,row_number() over (
    partition by case when i.internal_fixture and b.title='Demo · fresh snack batch' then concat_ws('|',b.item_id,b.collection_start,b.collection_end,b.title) else b.id::text end
    order by (b.cancelled_at is not null),b.recorded_at,b.id) as replica
   from public.food_batches b join public.menu_items i on i.id=b.item_id join public.vendors v on v.id=b.vendor_id
   where v.campus_id=member.campus_id and
    case when nullif(payload->>'campaign','') is not null then b.title=payload->>'campaign'
    when history then not b.internal_fixture and b.collection_end<=snapshot
    else not b.internal_fixture and b.collection_end>snapshot end
 ), selected as (
   select b.* from ranked r join public.food_batches b on b.id=r.id where r.replica=1
   order by case when history then b.collection_start end desc,b.collection_start,b.recorded_at desc,b.id limit 30
 ), cards as (
   select b.*,to_jsonb(i) item,p.portions confirmed_portions,
     greatest(0,least(b.quantity_cap-p.portions,i.stock-i.walk_in_stock)) remaining,
     exists(select 1 from public.drop_reminders dr where dr.user_id=member.user_id and dr.batch_id=b.id) reminder
   from selected b join public.menu_items i on i.id=b.item_id
   cross join lateral(select coalesce(sum((l->>'quantity')::int),0) portions from public.orders o cross join lateral jsonb_array_elements(o.items) l where o.batch_id=b.id and o.reservation in ('ACTIVE','COMMITTED')) p
 )
 select coalesce(jsonb_agg(cards order by case when history then collection_start end desc,collection_start,recorded_at desc,id),'[]'::jsonb) into result from cards;
 return result;
end $$;
revoke all on function private.visible_drops(jsonb) from public,authenticated;
do $$ declare src text;begin
 select pg_get_functiondef('private.dispatch(text,jsonb)'::regprocedure) into src;
 if strpos(src,'return private.drop_list()')=0 then raise exception 'Unexpected dispatcher version';end if;
 execute replace(src,'return private.drop_list()','return private.visible_drops(payload)');
end $$;
