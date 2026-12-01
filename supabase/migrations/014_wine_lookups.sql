-- ============================================================
-- Rovinna — Migration 014 : recherche de vins (IA + wishlist)
-- Chaque recherche IA est mise en cache par utilisateur (clé
-- normalisée) : 1 recherche = 1 ligne. Les gratuits sont
-- limités à 1 ligne ; les favoris (wishlist) sont rejouables.
-- À appliquer : supabase db query --linked -f supabase/migrations/014_wine_lookups.sql
-- ============================================================

create table if not exists public.wine_lookups (
  id            uuid primary key default uuid_generate_v4(),
  user_id       uuid not null references public.profiles(id) on delete cascade,
  wine_name     text not null,                 -- nom affiché
  wine_name_key text not null,                 -- lower(trim(nom)) pour le cache
  wine_data     jsonb not null,                -- fiche IA : région, cépages, description...
  is_favorite   boolean not null default false,
  created_at    timestamptz not null default now(),
  unique (user_id, wine_name_key)
);

create index if not exists wine_lookups_user_idx
  on public.wine_lookups (user_id, created_at desc);
create index if not exists wine_lookups_fav_idx
  on public.wine_lookups (user_id) where is_favorite;

alter table public.wine_lookups enable row level security;

-- Strictement privé : chacun ne voit que ses recherches
drop policy if exists "wine_lookups_select_own" on public.wine_lookups;
create policy "wine_lookups_select_own"
  on public.wine_lookups for select
  using (auth.uid() = user_id);

drop policy if exists "wine_lookups_insert_own" on public.wine_lookups;
create policy "wine_lookups_insert_own"
  on public.wine_lookups for insert
  with check (auth.uid() = user_id);

drop policy if exists "wine_lookups_update_own" on public.wine_lookups;
create policy "wine_lookups_update_own"
  on public.wine_lookups for update
  using (auth.uid() = user_id);

drop policy if exists "wine_lookups_delete_own" on public.wine_lookups;
create policy "wine_lookups_delete_own"
  on public.wine_lookups for delete
  using (auth.uid() = user_id);
