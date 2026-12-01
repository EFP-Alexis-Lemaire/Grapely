-- ============================================================
-- Rovinna — Migration 017 : badges de série (streak milestones)
-- - profiles.streak_milestones : paliers déjà fêtés (5/10/100/1000),
--   pour ne publier qu'une fois par palier même si la série retombe.
-- - posts.type accepte 'streak' (publication auto du palier).
-- À appliquer : supabase db query --linked -f supabase/migrations/017_streak_milestones.sql
-- ============================================================

alter table public.profiles
  add column if not exists streak_milestones integer[] not null default '{}';

alter table public.posts drop constraint if exists posts_type_check;
alter table public.posts
  add constraint posts_type_check
  check (type in ('lesson', 'exam', 'tasting', 'manual', 'streak'));
