-- Solo metadatos. Ejecutar explícitamente en el proyecto/entorno identificado.
-- No usa funciones comerciales ni modifica filas, roles o esquema.
begin read only;
select version, name from supabase_migrations.schema_migrations order by version;
select r.signature, to_regprocedure(r.signature) is not null as present
from (values
 ('public.cash_close_v31(uuid,numeric,numeric,text)'),
 ('public.add_order_items_v23(uuid,jsonb)'),
 ('public.close_order_v2(uuid,text)'),
 ('public.cash_open_v31(numeric)'),
 ('public.cash_move_v32(uuid,text,numeric,text,text)')
) r(signature);
select p.proname, pg_get_function_identity_arguments(p.oid) as args,
 p.prosecdef as security_definer, p.proconfig,
 has_function_privilege('anon',p.oid,'execute') as anon_execute,
 has_function_privilege('authenticated',p.oid,'execute') as authenticated_execute
from pg_proc p join pg_namespace n on n.oid=p.pronamespace
where n.nspname='public'
order by p.proname, args;
select tablename,policyname,roles,cmd,qual,with_check
from pg_policies where schemaname='public' order by tablename,policyname;
select c.relname, c.relrowsecurity, c.reloptions
from pg_class c join pg_namespace n on n.oid=c.relnamespace
where n.nspname='public' and c.relkind in ('r','v') order by c.relname;
commit;
