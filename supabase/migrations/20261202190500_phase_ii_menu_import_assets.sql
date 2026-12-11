do $$declare source text;begin
select pg_get_functiondef('private.menu_import(jsonb)'::regprocedure)into source;
source:=replace(source,'row->>''category''not in(''Breakfast'',''Meals'',''Snacks'',''Drinks'')','row->>''category''not in(''Breakfast'',''Meals'',''Rice'',''Snacks'',''Drinks'',''Sweets'')');
source:=replace(source,'row->>''image''not in(''dosa'',''meals'',''idli'',''rice'',''samosa'',''chai'',''pesarattu'',''lime'')','not exists(select 1 from public.menu_items asset where asset.vendor_id=m.vendor_id and asset.image=row->>''image'')');
source:=replace(source,'vegetarian=(row->>''vegetarian'')::boolean,','vegetarian=(row->>''vegetarian'')::boolean,dietary=case when (row->>''vegetarian'')::boolean then ''veg'' when i.dietary=''egg''then ''egg''else ''nonveg''end,');execute source;
end$$;
