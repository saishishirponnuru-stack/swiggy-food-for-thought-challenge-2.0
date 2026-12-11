-- Existing/unspecified release times retain Phase I immediate admission semantics.
-- An explicitly scheduled release still prevents early admission.
do $$declare source text;begin select pg_get_functiondef('private.features(text,jsonb)'::regprocedure)into source;source:=replace(source,'coalesce(b.release_at,b.collection_start-interval ''1 hour'')','coalesce(b.release_at,private.demo_now())');execute source;end$$;
