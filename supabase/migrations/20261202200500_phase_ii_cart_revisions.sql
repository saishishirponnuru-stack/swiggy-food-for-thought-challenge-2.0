alter table public.carts add column revision bigint not null default 0;
create function private.cart_revision()returns trigger language plpgsql set search_path='' as $$begin new.revision:=old.revision+1;return new;end$$;
revoke all on function private.cart_revision()from public,authenticated;
create trigger cart_revision before update on public.carts for each row execute function private.cart_revision();
do $$declare source text;begin select pg_get_functiondef('private.commerce_dispatch(text,jsonb)'::regprocedure)into source;if position('delete from public.carts where user_id=actor;'in source)=0 then raise exception 'Expected checkout cart clear not found';end if;source:=replace(source,'delete from public.carts where user_id=actor;','update public.carts set lines=''[]''::jsonb,updated_at=private.demo_now()where user_id=actor;');execute source;end$$;
notify pgrst,'reload schema';
