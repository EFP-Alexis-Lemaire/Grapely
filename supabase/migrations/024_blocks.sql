-- ============================================================
-- Rovinna — Migration 024 : blocage d'utilisateurs (exigence Apple
-- pour les apps à contenu tiers : signalement + filtrage + blocage)
-- Bloquer = ne plus voir aucun contenu de la personne (posts,
-- commentaires) + plus de notifs croisées. Réversible.
-- À appliquer : supabase db query --linked -f supabase/migrations/024_blocks.sql
-- ============================================================

create table if not exists public.blocks (
  blocker_id uuid not null references public.profiles(id) on delete cascade,
  blocked_id uuid not null references public.profiles(id) on delete cascade,
  created_at timestamptz not null default now(),
  primary key (blocker_id, blocked_id),
  check (blocker_id != blocked_id)
);

alter table public.blocks enable row level security;

drop policy if exists "blocks_select_own" on public.blocks;
create policy "blocks_select_own"
  on public.blocks for select
  using (auth.uid() = blocker_id);

drop policy if exists "blocks_insert_own" on public.blocks;
create policy "blocks_insert_own"
  on public.blocks for insert
  with check (auth.uid() = blocker_id);

drop policy if exists "blocks_delete_own" on public.blocks;
create policy "blocks_delete_own"
  on public.blocks for delete
  using (auth.uid() = blocker_id);

-- Pas de policy update : on bloque ou on débloque, rien d'autre.
