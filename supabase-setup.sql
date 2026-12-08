-- Kin Tea POS: Supabase setup (run once in SQL Editor)
create table if not exists public.pos_docs (
  col        text        not null,
  id         text        not null,
  data       jsonb       not null default '{}'::jsonb,
  updated_at timestamptz not null default now(),
  primary key (col, id)
);

-- speeds up "today's sales" and similar lookups
create index if not exists pos_docs_col_day_idx on public.pos_docs (col, (data->>'day'));

-- only signed-in shop accounts can read/write
alter table public.pos_docs enable row level security;

drop policy if exists "shop staff read"   on public.pos_docs;
drop policy if exists "shop staff insert" on public.pos_docs;
drop policy if exists "shop staff update" on public.pos_docs;
drop policy if exists "shop staff delete" on public.pos_docs;

create policy "shop staff read"   on public.pos_docs for select to authenticated using (true);
create policy "shop staff insert" on public.pos_docs for insert to authenticated with check (true);
create policy "shop staff update" on public.pos_docs for update to authenticated using (true) with check (true);
create policy "shop staff delete" on public.pos_docs for delete to authenticated using (true);

revoke all on public.pos_docs from anon;
grant select, insert, update, delete on public.pos_docs to authenticated;
