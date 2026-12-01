-- ============================================================
-- Rovinna — Migration 012 : données privées (date de naissance, majorité)
-- Table séparée de `profiles` (publique) : la date de naissance ne doit
-- JAMAIS être lisible publiquement. RLS strict : le user ne voit que sa ligne.
-- À appliquer : supabase db query --linked -f supabase/migrations/012_private_profiles.sql
-- ============================================================

create table if not exists public.private_profiles (
  id              uuid primary key references auth.users(id) on delete cascade,
  birthdate       date,
  age_verified    boolean not null default false,
  age_verified_at timestamptz,
  created_at      timestamptz not null default now(),
  updated_at      timestamptz not null default now()
);

alter table public.private_profiles enable row level security;

drop policy if exists "private_profiles_select_own" on public.private_profiles;
create policy "private_profiles_select_own"
  on public.private_profiles for select
  using (auth.uid() = id);

drop policy if exists "private_profiles_insert_own" on public.private_profiles;
create policy "private_profiles_insert_own"
  on public.private_profiles for insert
  with check (auth.uid() = id);

drop policy if exists "private_profiles_update_own" on public.private_profiles;
create policy "private_profiles_update_own"
  on public.private_profiles for update
  using (auth.uid() = id);

drop policy if exists "private_profiles_delete_own" on public.private_profiles;
create policy "private_profiles_delete_own"
  on public.private_profiles for delete
  using (auth.uid() = id);

drop trigger if exists private_profiles_updated_at on public.private_profiles;
create trigger private_profiles_updated_at
  before update on public.private_profiles
  for each row execute procedure public.handle_updated_at();
