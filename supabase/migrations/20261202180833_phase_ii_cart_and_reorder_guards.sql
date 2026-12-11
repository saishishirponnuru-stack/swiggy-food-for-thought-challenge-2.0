do $$declare source text;begin
select pg_get_functiondef('private.cart_update(jsonb)'::regprocedure)into source;
source:=replace(source,'request_id uuid:=','requested_id uuid:=');
source:=replace(source,'if request_id is null','if requested_id is null');
source:=replace(source,'cart_requests.actor=actor and cart_requests.request_id=request_id','cart_requests.actor=auth.uid() and cart_requests.request_id=requested_id');
source:=replace(source,'values(actor,request_id,payload,current_lines','values(actor,requested_id,payload,current_lines');
source:=replace(source,'quoted:=private.quote_line(change||jsonb_build_object(''quantity'',1),vid,m.role);key:=quoted->>''key'';',
'if delta<0 then
 key:=change->>''item_id''||'':''||(select coalesce(string_agg(x,'',''order by x),'''')from jsonb_array_elements_text(coalesce(change->''options'',''[]''))x);
 select x into line from jsonb_array_elements(current_lines)x where coalesce(x->>''key'',x->>''item_id''||'':'')=key;
 if line is null or (line->>''quantity'')::int+delta<0 then raise exception ''INVALID_QUANTITY'';end if;
 q:=(line->>''quantity'')::int+delta;
 current_lines:=coalesce((select jsonb_agg(x)from jsonb_array_elements(current_lines)x where coalesce(x->>''key'',x->>''item_id''||'':'')<>key),''[]'');
 if q>0 then current_lines:=current_lines||jsonb_build_array(line||jsonb_build_object(''quantity'',q,''stock_quantity'',coalesce((line->>''stock_quantity'')::int,(line->>''quantity'')::int)/(line->>''quantity'')::int*q));end if;
 continue;
end if;
quoted:=private.quote_line(change||jsonb_build_object(''quantity'',1),vid,m.role);key:=quoted->>''key'';');
execute source;
select pg_get_functiondef('private.features(text,jsonb)'::regprocedure)into source;
source:=replace(source,'current_lines:=current_lines||jsonb_build_array(jsonb_build_object(''item_id'',i.id,''quantity'',(line->>''quantity'')::int,''price'',i.price));','current_lines:=current_lines||jsonb_build_array(private.quote_line(line,m.vendor_id::uuid,''student''));');
-- Students have no staff vendor membership; derive the scoped original order vendor.
source:=replace(source,'private.quote_line(line,m.vendor_id::uuid,''student'')','private.quote_line(line,o.vendor_id,''student'')');execute source;
select pg_get_functiondef('private.commerce_dispatch(text,jsonb)'::regprocedure)into source;
source:=replace(source,'oid:=gen_random_uuid();','if exists(select 1 from jsonb_array_elements(lines)x group by x->>''item_id'' having sum((x->>''quantity'')::int)>10)then raise exception ''INVALID_QUANTITY'';end if;oid:=gen_random_uuid();');execute source;
end$$;
