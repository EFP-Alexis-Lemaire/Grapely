-- ============================================================
-- Grapely — Migration 006 : système de dégustation
-- À exécuter dans : Supabase Dashboard → SQL Editor
-- ============================================================

-- ── Colonne free_tastings_used sur profiles ───────────────────────────────────
alter table public.profiles
  add column if not exists free_tastings_used integer not null default 0;

-- ── Table : tasting_sessions ──────────────────────────────────────────────────
create table if not exists public.tasting_sessions (
  id              uuid primary key default uuid_generate_v4(),
  user_id         uuid not null references public.profiles(id) on delete cascade,
  course_id       text not null,
  bottle_count    integer not null default 1,
  status          text not null default 'setup'
                    check (status in ('setup','tasting','completed')),
  method_seen     boolean not null default false,
  created_at      timestamptz not null default now(),
  completed_at    timestamptz
);

alter table public.tasting_sessions enable row level security;

create policy "tasting_sessions_own"
  on public.tasting_sessions for all
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

-- ── Table : tasting_bottles ───────────────────────────────────────────────────
create table if not exists public.tasting_bottles (
  id              uuid primary key default uuid_generate_v4(),
  session_id      uuid not null references public.tasting_sessions(id) on delete cascade,
  user_id         uuid not null references public.profiles(id) on delete cascade,
  position        integer not null default 1,
  photo_url       text,
  wine_name       text,
  ai_analysis     jsonb,
  eye_notes       text,
  nose_notes      text,
  mouth_notes     text,
  overall_notes   text,
  ai_feedback     text,
  stars           integer check (stars between 1 and 5),
  buy_again       boolean,
  created_at      timestamptz not null default now()
);

alter table public.tasting_bottles enable row level security;

create policy "tasting_bottles_own"
  on public.tasting_bottles for all
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

-- ── Vue cave ──────────────────────────────────────────────────────────────────
create or replace view public.user_cave as
  select
    tb.id,
    tb.user_id,
    tb.wine_name,
    tb.photo_url,
    tb.stars,
    tb.ai_feedback,
    tb.eye_notes,
    tb.nose_notes,
    tb.mouth_notes,
    tb.overall_notes,
    ts.course_id,
    tb.created_at
  from public.tasting_bottles tb
  join public.tasting_sessions ts on ts.id = tb.session_id
  where tb.stars is not null
  order by tb.created_at desc;

-- ── Storage bucket photos bouteilles ─────────────────────────────────────────
insert into storage.buckets (id, name, public)
values ('tasting-photos', 'tasting-photos', true)
on conflict (id) do nothing;

create policy "tasting_photos_upload"
  on storage.objects for insert
  with check (
    bucket_id = 'tasting-photos'
    and auth.uid()::text = (storage.foldername(name))[1]
  );

create policy "tasting_photos_read"
  on storage.objects for select
  using (bucket_id = 'tasting-photos');

create policy "tasting_photos_delete"
  on storage.objects for delete
  using (
    bucket_id = 'tasting-photos'
    and auth.uid()::text = (storage.foldername(name))[1]
  );
