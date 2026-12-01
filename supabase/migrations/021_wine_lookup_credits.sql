-- ============================================================
-- Rovinna — Migration 021 : crédit recherche vin indélébile
-- 1 ligne par utilisateur = sa recherche gratuite consommée.
-- Pas de policy delete/update : même le propriétaire ne peut ni
-- la modifier ni la supprimer (supprimer sa fiche ne redonne
-- pas de recherche). Seul l'insert de sa propre ligne est permis.
-- À appliquer : supabase db query --linked -f supabase/migrations/021_wine_lookup_credits.sql
-- ============================================================

create table if not exists public.wine_lookup_credits (
  user_id     uuid primary key references public.profiles(id) on delete cascade,
  consumed_at timestamptz not null default now()
);

alter table public.wine_lookup_credits enable row level security;

drop policy if exists "wine_lookup_credits_select_own" on public.wine_lookup_credits;
create policy "wine_lookup_credits_select_own"
  on public.wine_lookup_credits for select
  using (auth.uid() = user_id);

drop policy if exists "wine_lookup_credits_insert_own" on public.wine_lookup_credits;
create policy "wine_lookup_credits_insert_own"
  on public.wine_lookup_credits for insert
  with check (auth.uid() = user_id);

-- Volontairement : aucune policy update/delete.
