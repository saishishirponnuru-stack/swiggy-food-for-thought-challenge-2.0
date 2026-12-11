do $$declare source text;begin
select pg_get_functiondef('private.discovery(text,jsonb)'::regprocedure)into source;
source:=replace(source,'candidate jsonb;reason text;','candidate jsonb;quoted jsonb;reason text;');
source:=replace(source,'order by minutes,price,id limit 24 loop','order by minutes,price,id limit 60 loop
  begin quoted:=private.quote_line(jsonb_build_object(''item_id'',i.id,''quantity'',1),v.id,m.role);exception when others then continue;end;
  if (quoted->>''price'')::int>budget or (quoted->>''stock_quantity'')::int>i.stock-i.walk_in_stock then continue;end if;');
source:=replace(source,'jsonb_build_object(''item_id'',i.id,''quantity'',1,''price'',i.price)','quoted');
source:=replace(source,' end loop;
 if jsonb_array_length(choices)=0 then','  exit when jsonb_array_length(choices)>=24;
 end loop;
 if jsonb_array_length(choices)=0 then');execute source;
end$$;
