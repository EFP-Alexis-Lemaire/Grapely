-- ============================================================
-- Grapely — Migration 019 : historique des sessions mémo
-- Une ligne par session terminée (pour le graphique 7 jours).
-- À appliquer : supabase db query --linked -f supabase/migrations/019_memo_sessions.sql
-- ============================================================

create table if not exists public.memo_sessions (
  id         uuid primary key default uuid_generate_v4(),
  user_id    uuid not null references public.profiles(id) on delete cascade,
  total      integer not null default 0,
  correct    integer not null default 0,
  created_at timestamptz not null default now()
);

create index if not exists memo_sessions_user_created_idx
  on public.memo_sessions (user_id, created_at desc);

alter table public.memo_sessions enable row level security;

drop policy if exists "memo_sessions_select_own" on public.memo_sessions;
create policy "memo_sessions_select_own"
  on public.memo_sessions for select
  using (auth.uid() = user_id);

drop policy if exists "memo_sessions_insert_own" on public.memo_sessions;
create policy "memo_sessions_insert_own"
  on public.memo_sessions for insert
  with check (auth.uid() = user_id);
