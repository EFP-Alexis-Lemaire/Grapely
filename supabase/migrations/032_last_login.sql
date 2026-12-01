-- ============================================================
-- Rovinna — Migration 032 : last_login_at pour l'admin / analytics
-- À exécuter dans : Supabase Dashboard → SQL Editor
-- ============================================================

alter table public.profiles
  add column if not exists last_login_at timestamptz;

comment on column public.profiles.last_login_at is
  'Dernière connexion enregistrée par l''app (mise à jour au démarrage de session).';

create index if not exists profiles_last_login_at_idx
  on public.profiles (last_login_at desc);