-- ============================================================
-- Rovinna — Migration 001 : schéma initial
-- À exécuter dans : Supabase Dashboard → SQL Editor
-- ============================================================

-- ── Extensions ────────────────────────────────────────────────
create extension if not exists "uuid-ossp";

-- ── Table : profiles ─────────────────────────────────────────
-- Liée à auth.users (1-1). Contient tout ce qui est public
-- ou nécessaire à l'app (pseudo, xp, streak, préférences).

create table if not exists public.profiles (
  id                   uuid primary key references auth.users(id) on delete cascade,
  username             text unique,                        -- pseudo public (@...)
  avatar_url           text,
  wine_level           text not null default 'debutant'    -- debutant|amateur|passionne|expert
                         check (wine_level in ('debutant','amateur','passionne','expert')),
  favorite_styles      text[] not null default '{}',       -- rouge|blanc|rose|bulles
  favorite_regions     text[] not null default '{}',
  xp                   integer not null default 0,
  streak               integer not null default 0,
  last_activity_date   date,
  onboarding_completed boolean not null default false,
  created_at           timestamptz not null default now(),
  updated_at           timestamptz not null default now()
);

-- Index sur le username pour la recherche d'amis
create index if not exists profiles_username_idx on public.profiles (lower(username));

-- ── RLS : profiles ───────────────────────────────────────────
alter table public.profiles enable row level security;

-- Tout le monde peut lire les profils (classements, recherche d'amis)
create policy "profiles_select_public"
  on public.profiles for select
  using (true);

-- Seul l'utilisateur peut modifier son propre profil
create policy "profiles_update_own"
  on public.profiles for update
  using (auth.uid() = id);

-- Insert uniquement sur son propre id
create policy "profiles_insert_own"
  on public.profiles for insert
  with check (auth.uid() = id);

-- ── Trigger : updated_at auto ────────────────────────────────
create or replace function public.handle_updated_at()
returns trigger language plpgsql as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

create trigger profiles_updated_at
  before update on public.profiles
  for each row execute procedure public.handle_updated_at();

-- ── Trigger : créer un profil vide à l'inscription ───────────
create or replace function public.handle_new_user()
returns trigger language plpgsql security definer as $$
begin
  insert into public.profiles (id)
  values (new.id)
  on conflict (id) do nothing;
  return new;
end;
$$;

create trigger on_auth_user_created
  after insert on auth.users
  for each row execute procedure public.handle_new_user();

-- ── Table : friendships ──────────────────────────────────────
-- Relation d'amitié bidirectionnelle (pending → accepted).

create table if not exists public.friendships (
  id          uuid primary key default uuid_generate_v4(),
  requester_id uuid not null references public.profiles(id) on delete cascade,
  addressee_id uuid not null references public.profiles(id) on delete cascade,
  status      text not null default 'pending'
                check (status in ('pending','accepted','blocked')),
  created_at  timestamptz not null default now(),
  unique (requester_id, addressee_id)
);

alter table public.friendships enable row level security;

create policy "friendships_select_own"
  on public.friendships for select
  using (auth.uid() = requester_id or auth.uid() = addressee_id);

create policy "friendships_insert_own"
  on public.friendships for insert
  with check (auth.uid() = requester_id);

create policy "friendships_update_addressee"
  on public.friendships for update
  using (auth.uid() = addressee_id or auth.uid() = requester_id);

-- ── Table : wine_sessions ────────────────────────────────────
-- Une session de dégustation (quiz, dégustation libre, etc.)

create table if not exists public.wine_sessions (
  id          uuid primary key default uuid_generate_v4(),
  user_id     uuid not null references public.profiles(id) on delete cascade,
  session_type text not null default 'quiz'
                check (session_type in ('quiz','tasting','challenge')),
  score       integer not null default 0,
  xp_earned   integer not null default 0,
  metadata    jsonb,                                       -- données spécifiques à la session
  completed_at timestamptz not null default now()
);

alter table public.wine_sessions enable row level security;

create policy "sessions_select_own"
  on public.wine_sessions for select
  using (auth.uid() = user_id);

create policy "sessions_insert_own"
  on public.wine_sessions for insert
  with check (auth.uid() = user_id);

-- ── Vue : leaderboard ────────────────────────────────────────
-- Top joueurs par XP (public).

create or replace view public.leaderboard as
  select
    id,
    username,
    avatar_url,
    xp,
    streak,
    wine_level
  from public.profiles
  where username is not null
  order by xp desc;

-- ── Fonction : update_xp ─────────────────────────────────────
-- Ajoute de l'XP et met à jour le streak.

create or replace function public.add_xp(
  p_user_id uuid,
  p_xp      integer
)
returns void language plpgsql security definer as $$
declare
  v_last_date date;
  v_today     date := current_date;
begin
  select last_activity_date into v_last_date
  from public.profiles
  where id = p_user_id;

  update public.profiles
  set
    xp = xp + p_xp,
    streak = case
      when v_last_date = v_today - interval '1 day' then streak + 1
      when v_last_date = v_today then streak
      else 1
    end,
    last_activity_date = v_today
  where id = p_user_id;
end;
$$;
