-- Read-only verification; run in Supabase SQL Editor.
select c.relname as table_name,c.relrowsecurity as rls_enabled,
has_table_privilege('anon',c.oid,'SELECT') as anon_read,
has_table_privilege('anon',c.oid,'INSERT') as anon_insert,
has_table_privilege('authenticated',c.oid,'SELECT') as authenticated_read
from pg_class c join pg_namespace n on n.oid=c.relnamespace
where n.nspname='public' and c.relname='aurora_records';

select policyname,cmd,roles,qual,with_check
from pg_policies where schemaname='public' and tablename='aurora_records'
order by policyname;
