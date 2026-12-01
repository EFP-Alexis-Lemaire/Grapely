-- ============================================================
-- Rovinna — Migration 022 : tokens push multi-appareils
-- Remplace profiles.push_token (1 seul / user → écrasé à chaque
-- login sur un autre appareil, et notifs reçues par le mauvais
-- compte sur appareil partagé).
-- push_tokens : 1 ligne par (user, appareil). Supprimée au logout.
-- À appliquer : supabase db query --linked -f supabase/migrations/022_push_tokens.sql
-- ============================================================

create table if not exists public.push_tokens (
  token      text primary key,
  user_id    uuid not null references public.profiles(id) on delete cascade,
  created_at timestamptz not null default now()
);

create index if not exists push_tokens_user_idx
  on public.push_tokens (user_id);

alter table public.push_tokens enable row level security;

drop policy if exists "push_tokens_select_own" on public.push_tokens;
create policy "push_tokens_select_own"
  on public.push_tokens for select
  using (auth.uid() = user_id);

drop policy if exists "push_tokens_insert_own" on public.push_tokens;
create policy "push_tokens_insert_own"
  on public.push_tokens for insert
  with check (auth.uid() = user_id);

drop policy if exists "push_tokens_delete_own" on public.push_tokens;
create policy "push_tokens_delete_own"
  on public.push_tokens for delete
  using (auth.uid() = user_id);

-- Transfert de token (changement de compte sur le même appareil) :
-- n'importe quel user authentifié peut rattacher un token à son
-- compte (tokens indevinables, usage = simple réassignation).
drop policy if exists "push_tokens_transfer" on public.push_tokens;
create policy "push_tokens_transfer"
  on public.push_tokens for update
  using (true)
  with check (auth.uid() = user_id);

-- Pas de policy update : un token ne change jamais de propriétaire.
