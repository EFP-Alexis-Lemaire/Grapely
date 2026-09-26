-- ============================================================
-- Grapely — Migration 002 : leçon active sur le profil
-- À exécuter dans : Supabase Dashboard → SQL Editor
-- ============================================================

alter table public.profiles
  add column if not exists current_lesson_id text default null,
  add column if not exists lessons_completed  text[] not null default '{}';

-- Commentaires
comment on column public.profiles.current_lesson_id  is 'ID de la leçon en cours (cf. data/lessons.ts)';
comment on column public.profiles.lessons_completed  is 'Liste des IDs de leçons terminées (badge obtenu)';
