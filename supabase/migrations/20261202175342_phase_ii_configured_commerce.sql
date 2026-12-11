alter table public.menu_items add column configuration jsonb not null default '[]' check(jsonb_typeof(configuration)='array');
alter table public.menu_items add column dietary text not null default 'veg' check(dietary in('veg','egg','nonveg'));
alter table public.menu_items add column allergens text not null default 'Not verified. Ask the canteen about ingredients and cross-contact.';
alter table public.menu_items add column keywords text[] not null default '{}';
alter table public.menu_items add column available_from int not null default 0 check(available_from between 0 and 1439);
alter table public.menu_items add column available_to int not null default 1440 check(available_to between 1 and 1440 and available_to>available_from);
alter table public.menu_items add column available_days int[] not null default '{1,2,3,4,5,6,7}' check(available_days<@array[1,2,3,4,5,6,7]);
create table private.cart_requests(actor uuid not null references auth.users,request_id uuid not null,request jsonb not null,response jsonb not null,created_at timestamptz not null default private.demo_now(),primary key(actor,request_id));
alter table private.cart_requests enable row level security;

create function private.quote_line(line jsonb,vid uuid,role_name text)returns jsonb language plpgsql security definer set search_path='' as $$
declare i public.menu_items;g jsonb;opt jsonb;selected text[];canonical text[]:='{}';labels text[]:='{}';ids text[];price int;duration int;units int:=1;q int;count_selected int;
begin
select * into i from public.menu_items where id=(line->>'item_id')::uuid and vendor_id=vid;
if i.id is null or not i.active then raise exception 'ITEM_UNAVAILABLE';end if;
q:=(line->>'quantity')::int;if q is null or q not between 1 and 10 then raise exception 'INVALID_QUANTITY';end if;
if jsonb_typeof(coalesce(line->'options','[]'))<>'array' then raise exception 'INVALID_CUSTOMIZATION';end if;
select coalesce(array_agg(x order by x),'{}')into selected from jsonb_array_elements_text(coalesce(line->'options','[]'))x;
if cardinality(selected)>20 or cardinality(selected)<>(select count(distinct x)from unnest(selected)x)then raise exception 'INVALID_CUSTOMIZATION';end if;
price:=i.price;duration:=i.minutes;
for g in select * from jsonb_array_elements(i.configuration)loop
 ids:='{}';count_selected:=0;
 for opt in select * from jsonb_array_elements(g->'options')loop
  if opt->>'id'=any(selected)then ids:=array_append(ids,opt->>'id');end if;
 end loop;
 if cardinality(ids)=0 and coalesce((g->>'min')::int,0)>0 then
  select array_agg(x->>'id')into ids from jsonb_array_elements(g->'options')x where coalesce((x->>'default')::boolean,false) and coalesce((x->>'active')::boolean,true);
 end if;
 ids:=coalesce(ids,'{}');
 if cardinality(ids)<coalesce((g->>'min')::int,0) or cardinality(ids)>coalesce((g->>'max')::int,1)then raise exception 'INVALID_CUSTOMIZATION';end if;
 for opt in select * from jsonb_array_elements(g->'options')loop
  if opt->>'id'=any(ids)then
   if not coalesce((opt->>'active')::boolean,true)then raise exception 'INVALID_CUSTOMIZATION';end if;
   canonical:=array_append(canonical,opt->>'id');labels:=array_append(labels,opt->>'label');
   price:=price+coalesce((opt->>'price')::int,0);duration:=duration+coalesce((opt->>'minutes')::int,0);units:=units+coalesce((opt->>'units')::int,0);
  end if;
 end loop;
end loop;
if exists(select 1 from unnest(selected)x where not(x=any(canonical)))or price not between 100 and 100000 or duration not between 1 and 20 or units not between 1 and 5 then raise exception 'INVALID_CUSTOMIZATION';end if;
select coalesce(array_agg(x order by x),'{}')into canonical from unnest(canonical)x;
return jsonb_build_object('key',i.id::text||':'||array_to_string(canonical,','),'item_id',i.id,'name',i.name,'image',i.image,'options',canonical,'option_names',labels,'price',price,'quantity',q,'stock_quantity',q*units,'station',i.station,'minutes',duration);
end$$;
revoke all on function private.quote_line(jsonb,uuid,text)from public,authenticated;

create function private.cart_update(payload jsonb)returns jsonb language plpgsql security definer set search_path='' as $$
#variable_conflict use_column
declare actor uuid:=auth.uid();m public.memberships;previous private.cart_requests;current_lines jsonb;change jsonb;line jsonb;quoted jsonb;i public.menu_items;q int;delta int;key text;request_id uuid:=(payload->>'request_id')::uuid;vid uuid:='10000000-0000-4000-8000-000000000001';
begin
select * into m from public.memberships where user_id=actor;
if m.role is distinct from 'student' then raise exception 'STUDENT_REQUIRED';end if;
if request_id is null then raise exception 'IDEMPOTENCY_REQUIRED';end if;
if not exists(select 1 from public.vendors where id=vid and campus_id=m.campus_id)then raise exception 'VENDOR_SCOPE';end if;
perform pg_advisory_xact_lock(hashtextextended(vid::text,0));
select * into previous from private.cart_requests where cart_requests.actor=actor and cart_requests.request_id=request_id;
if found then
 if previous.request<>payload then raise exception 'IDEMPOTENCY_MISMATCH';end if;
 return previous.response;
end if;
insert into public.carts(user_id)values(actor)on conflict do nothing;
select c.lines into current_lines from public.carts c where user_id=actor for update;
if coalesce((payload->>'clear')::boolean,false)then current_lines:='[]';
else
 if jsonb_typeof(payload->'changes')<>'array' or jsonb_array_length(payload->'changes')not between 1 and 20 then raise exception 'INVALID_CART';end if;
 for change in select * from jsonb_array_elements(payload->'changes')loop
  delta:=(change->>'delta')::int;if delta is null or delta=0 or abs(delta)>10 then raise exception 'INVALID_QUANTITY';end if;
  quoted:=private.quote_line(change||jsonb_build_object('quantity',1),vid,m.role);key:=quoted->>'key';
  select x into line from jsonb_array_elements(current_lines)x where coalesce(x->>'key',x->>'item_id'||':')=key;
  q:=coalesce((line->>'quantity')::int,0)+delta;
  if q not between 0 and 10 then raise exception 'INVALID_QUANTITY';end if;
  current_lines:=coalesce((select jsonb_agg(x)from jsonb_array_elements(current_lines)x where coalesce(x->>'key',x->>'item_id'||':')<>key),'[]');
  if q>0 then
   quoted:=private.quote_line(change||jsonb_build_object('quantity',q),vid,m.role);
   select * into i from public.menu_items where id=(quoted->>'item_id')::uuid;
   if (quoted->>'stock_quantity')::int+coalesce((select sum(coalesce((x->>'stock_quantity')::int,(x->>'quantity')::int))from jsonb_array_elements(current_lines)x where x->>'item_id'=i.id::text),0)>i.stock-i.walk_in_stock then raise exception 'OUT_OF_STOCK';end if;
   if q+coalesce((select sum((x->>'quantity')::int)from jsonb_array_elements(current_lines)x where x->>'item_id'=i.id::text),0)>10 then raise exception 'INVALID_QUANTITY';end if;
   current_lines:=current_lines||jsonb_build_array(quoted);
  end if;
 end loop;
end if;
if jsonb_array_length(current_lines)>20 then raise exception 'INVALID_CART';end if;
update public.carts set lines=current_lines,updated_at=private.demo_now()where user_id=actor;
insert into private.cart_requests values(actor,request_id,payload,current_lines,private.demo_now());
return current_lines;end$$;
revoke all on function private.cart_update(jsonb)from public,authenticated;

-- Extend the existing admission engine, retaining its stock locks and resource transaction.
do $$declare source text;begin
select pg_get_functiondef('private.commerce_dispatch(text,jsonb)'::regprocedure)into source;
source:=replace(source,'count(distinct x->>''item_id'')','count(distinct (x->>''item_id'',coalesce(x->''options'',''[]''::jsonb)))');
source:=replace(source,'if (line->>''price'')::int is distinct from i.price then',
'i.price:=(private.quote_line(line,vid,m.role)->>''price'')::int;i.minutes:=(private.quote_line(line,vid,m.role)->>''minutes'')::int;
if minutes_now<i.available_from or minutes_now>=i.available_to or not(extract(isodow from s at time zone ''Asia/Kolkata'')::int=any(i.available_days))then raise exception ''ITEM_UNAVAILABLE'';end if;
if (line->>''price'')::int is distinct from i.price then');
source:=replace(source,'<q then raise exception ''OUT_OF_STOCK:', '<(private.quote_line(line,vid,m.role)->>''stock_quantity'')::int then raise exception ''OUT_OF_STOCK:');
source:=replace(source,'jsonb_build_object(''item_id'',i.id,''name'',i.name,''price'',i.price,''quantity'',q,''station'',i.station,''minutes'',i.minutes)','private.quote_line(line,vid,m.role)');
source:=replace(source,'stock=stock-(line->>''quantity'')::int','stock=stock-coalesce((line->>''stock_quantity'')::int,(line->>''quantity'')::int)');
source:=replace(source,'stock=stock+(line->>''quantity'')::int','stock=stock+coalesce((line->>''stock_quantity'')::int,(line->>''quantity'')::int)');
source:=replace(source,'-(line->>''quantity'')::int,''RESERVE'',actor);','-coalesce((line->>''stock_quantity'')::int,(line->>''quantity'')::int),''RESERVE'',actor) on conflict(order_id,item_id,reason)where order_id is not null do update set delta=public.stock_ledger.delta+excluded.delta;');
source:=replace(source,'(line->>''quantity'')::int,''CANCEL'',actor);','coalesce((line->>''stock_quantity'')::int,(line->>''quantity'')::int),''CANCEL'',actor) on conflict(order_id,item_id,reason)where order_id is not null do update set delta=public.stock_ledger.delta+excluded.delta;');
source:=replace(source,'(line->>''quantity'')::int,''EXPIRE'',actor);','coalesce((line->>''stock_quantity'')::int,(line->>''quantity'')::int),''EXPIRE'',actor) on conflict(order_id,item_id,reason)where order_id is not null do update set delta=public.stock_ledger.delta+excluded.delta;');
source:=replace(source,'line->>''name'',(line->>''quantity'')::int);','(line->>''name'')||case when jsonb_array_length(coalesce(line->''option_names'',''[]''))>0 then '' · ''||(select string_agg(x,'', '')from jsonb_array_elements_text(line->''option_names'')x)else ''''end,(line->>''quantity'')::int);');
execute source;
select pg_get_functiondef('private.expire_holds()'::regprocedure)into source;
source:=replace(source,'stock=stock+(line->>''quantity'')::int','stock=stock+coalesce((line->>''stock_quantity'')::int,(line->>''quantity'')::int)');
source:=replace(source,'(line->>''quantity'')::int,''EXPIRE'');','coalesce((line->>''stock_quantity'')::int,(line->>''quantity'')::int),''EXPIRE'') on conflict(order_id,item_id,reason)where order_id is not null do update set delta=public.stock_ledger.delta+excluded.delta;');execute source;
select pg_get_functiondef('private.dispatch(text,jsonb)'::regprocedure)into source;
source:=replace(source,'return private.commerce_dispatch(action,payload);','if action=''cart_update''then return private.cart_update(payload);end if;return private.commerce_dispatch(action,payload);');execute source;
end$$;
