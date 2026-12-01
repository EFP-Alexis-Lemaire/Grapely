-- ============================================================
-- Rovinna — Migration 023 : modération (signalements + auto-masquage)
-- - reports : 1 ligne par (signaleur, cible). Cible = post,
--   commentaire ou profil.
-- - posts.is_hidden / post_comments.is_hidden : masqués du feed.
-- - report_content() : enregistre (idempotent) puis masque
--   automatiquement à 3 signaleurs distincts. Retourne true si
--   la cible vient d'être masquée par cet appel.
-- File admin : select * from reports order by created_at desc.
-- À appliquer : supabase db query --linked -f supabase/migrations/023_moderation.sql
-- ============================================================

create table if not exists public.reports (
  id          uuid primary key default uuid_generate_v4(),
  reporter_id uuid not null references public.profiles(id) on delete cascade,
  target_type text not null check (target_type in ('post', 'comment', 'profile')),
  target_id   uuid not null,
  reason      text not null,
  created_at  timestamptz not null default now(),
  unique (reporter_id, target_type, target_id)
);

create index if not exists reports_target_idx
  on public.reports (target_type, target_id);

alter table public.reports enable row level security;

drop policy if exists "reports_insert_own" on public.reports;
create policy "reports_insert_own"
  on public.reports for insert
  with check (auth.uid() = reporter_id);

drop policy if exists "reports_select_own" on public.reports;
create policy "reports_select_own"
  on public.reports for select
  using (auth.uid() = reporter_id);

-- Visibilité : contenus masqués exclus (le feed filtre dessus)
alter table public.posts
  add column if not exists is_hidden boolean not null default false;

alter table public.post_comments
  add column if not exists is_hidden boolean not null default false;

create or replace function public.report_content(
  p_reporter    uuid,
  p_target_type text,
  p_target_id   uuid,
  p_reason      text
)
returns boolean language plpgsql security definer as $$
declare
  v_count  integer;
  v_hidden boolean := false;
begin
  if auth.uid() is distinct from p_reporter then
    raise exception 'forbidden: report as self only';
  end if;

  insert into public.reports (reporter_id, target_type, target_id, reason)
  values (p_reporter, p_target_type, p_target_id, p_reason)
  on conflict (reporter_id, target_type, target_id) do nothing;

  -- Auto-masquage à 3 signaleurs distincts (posts + commentaires)
  if p_target_type in ('post', 'comment') then
    select count(distinct reporter_id) into v_count
    from public.reports
    where target_type = p_target_type and target_id = p_target_id;

    if v_count >= 3 then
      if p_target_type = 'post' then
        update public.posts set is_hidden = true
        where id = p_target_id and is_hidden = false;
      else
        update public.post_comments set is_hidden = true
        where id = p_target_id and is_hidden = false;
      end if;
      v_hidden := true;
    end if;
  end if;

  return v_hidden;
end;
$$;
