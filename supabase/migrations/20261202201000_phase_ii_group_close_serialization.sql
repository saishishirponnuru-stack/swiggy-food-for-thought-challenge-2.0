do $$declare source text;marker text:='and expires_at>private.demo_now();';begin
select pg_get_functiondef('private.features(text,jsonb)'::regprocedure)into source;if position(marker in source)=0 then raise exception 'Expected invitation lookup not found';end if;
source:=replace(source,marker,'and expires_at>private.demo_now() for update;');execute source;end$$;
