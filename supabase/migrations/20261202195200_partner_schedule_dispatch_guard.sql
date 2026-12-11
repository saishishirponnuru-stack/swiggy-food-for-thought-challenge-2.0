do $$declare source text;marker text:='elsif action=''settings'' then';begin
select pg_get_functiondef('private.commerce_dispatch(text,jsonb)'::regprocedure)into source;
if position(marker in source)=0 then raise exception 'Expected settings dispatch was not found';end if;
source:=replace(source,marker,marker||' perform private.assert_vendor_schedule(vid,payload);');execute source;
end$$;
