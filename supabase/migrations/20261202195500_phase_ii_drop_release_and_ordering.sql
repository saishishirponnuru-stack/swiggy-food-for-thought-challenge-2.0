alter table public.food_batches add column recorded_at timestamptz not null default statement_timestamp();
do $$declare source text;begin
select pg_get_functiondef('private.features(text,jsonb)'::regprocedure)into source;source:=replace(source,'coalesce(b.release_at,private.demo_now())','coalesce(b.release_at,b.collection_start-interval ''1 hour'')');execute source;
select pg_get_functiondef('private.drop_list()'::regprocedure)into source;source:=replace(replace(source,'order by x.collection_start desc','order by x.collection_start desc,x.recorded_at desc'),'order by b.collection_start desc limit 30','order by b.collection_start desc,b.recorded_at desc limit 30');execute source;end$$;
notify pgrst,'reload schema';
