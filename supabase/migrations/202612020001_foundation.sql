-- Aurora Foundation: private per-user synchronization records.
begin;
create table public.aurora_records (
 user_id uuid not null references auth.users(id) on delete cascade,
 id uuid not null,
 kind text not null check (kind in ('agenda','habit','habit_log','routine','goal','project','journal','focus','note','settings','inbox','career','review','automation','alert','flashcard')),
 payload jsonb not null default '{}'::jsonb check (jsonb_typeof(payload) = 'object'),
 updated_at timestamptz not null default now(),
 deleted_at timestamptz,
 primary key (user_id,id)
);
alter table public.aurora_records enable row level security;
revoke all on public.aurora_records from public, anon, authenticated;
grant select, insert, update on public.aurora_records to authenticated;
create policy aurora_read on public.aurora_records for select to authenticated using ((select auth.uid()) = user_id);
create policy aurora_insert on public.aurora_records for insert to authenticated with check ((select auth.uid()) = user_id);
create policy aurora_update on public.aurora_records for update to authenticated using ((select auth.uid()) = user_id) with check ((select auth.uid()) = user_id);
create index aurora_records_sync on public.aurora_records(user_id,updated_at);
create function public.aurora_touch() returns trigger language plpgsql set search_path = '' as $$ begin new.updated_at = now(); return new; end; $$;
create trigger aurora_touch before update on public.aurora_records for each row execute function public.aurora_touch();
commit;
