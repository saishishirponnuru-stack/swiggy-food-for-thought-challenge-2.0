-- Qualify conflicts as columns while retaining local variables elsewhere.
do $$declare source text;begin select pg_get_functiondef('private.commerce_dispatch(text,jsonb)'::regprocedure)into source;execute replace(source,E'\ndeclare\n',E'\n#variable_conflict use_column\ndeclare\n');end$$;
