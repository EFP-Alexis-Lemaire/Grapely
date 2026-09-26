-- ============================================================
-- Grapely — Migration 007 : résultats d'examens + badges
-- À exécuter dans : Supabase Dashboard → SQL Editor
-- ============================================================

create table if not exists public.exam_results (
  id          uuid primary key default uuid_generate_v4(),
  user_id     uuid not null references public.profiles(id) on delete cascade,
  course_id   text not null,
  score       integer not null,       -- nb de bonnes réponses
  total       integer not null,       -- nb total de questions
  stars       integer not null,       -- 1-5 étoiles
  passed      boolean not null,       -- score >= 50%
  best_stars  integer not null default 0, -- meilleur score historique
  attempt     integer not null default 1, -- numéro de tentative
  created_at  timestamptz not null default now()
);

alter table public.exam_results enable row level security;

create policy "exam_results_own"
  on public.exam_results for all
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

-- Colonne best_exam_stars sur profiles (pour affichage rapide)
alter table public.profiles
  add column if not exists exam_badges jsonb not null default '{}';
  -- Structure : { "bourgogne": { "stars": 4, "passed": true, "date": "2026-01-01" } }
