-- ============================================================
-- Grapely — Migration 004 : système mémo (SRS)
-- À exécuter dans : Supabase Dashboard → SQL Editor
-- ============================================================

create table if not exists public.memo_cards (
  id              uuid primary key default uuid_generate_v4(),
  user_id         uuid not null references public.profiles(id) on delete cascade,
  course_id       text not null,        -- ex: 'bases'
  activity_id     text not null,        -- ex: 'b_q1'
  activity_type   text not null,        -- qcm | pair | sort | fill | spot (pas slide)

  -- Scores SRS
  score           integer not null default 0,  -- 0-10, moyenne glissante
  times_seen      integer not null default 0,
  times_correct   integer not null default 0,
  last_seen_at    timestamptz,
  next_review_at  timestamptz default now(),   -- date optimale de prochaine revue

  -- État
  pinned          boolean not null default false,
  mastered        boolean not null default false,  -- score >= 9 sur 3+ essais

  created_at      timestamptz not null default now(),
  updated_at      timestamptz not null default now(),

  unique (user_id, activity_id)
);

-- Index pour les requêtes de session
create index if not exists memo_cards_user_review_idx
  on public.memo_cards (user_id, next_review_at, pinned, mastered);

-- RLS
alter table public.memo_cards enable row level security;

create policy "memo_select_own"
  on public.memo_cards for select
  using (auth.uid() = user_id);

create policy "memo_insert_own"
  on public.memo_cards for insert
  with check (auth.uid() = user_id);

create policy "memo_update_own"
  on public.memo_cards for update
  using (auth.uid() = user_id);

create policy "memo_delete_own"
  on public.memo_cards for delete
  using (auth.uid() = user_id);

-- Trigger updated_at
create trigger memo_cards_updated_at
  before update on public.memo_cards
  for each row execute procedure public.handle_updated_at();
