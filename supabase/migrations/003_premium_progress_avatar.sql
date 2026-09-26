-- ============================================================
-- Grapely — Migration 003 : premium, progression leçons, avatar
-- À exécuter dans : Supabase Dashboard → SQL Editor
-- ============================================================

alter table public.profiles
  add column if not exists is_premium        boolean not null default false,
  add column if not exists premium_since     timestamptz,
  add column if not exists lesson_progress   jsonb not null default '{}';
  -- lesson_progress structure :
  -- { "bourgogne": { "step": 2, "score": 80, "completed": false, "startedAt": "2026-01-01" } }

-- Storage bucket pour les avatars
insert into storage.buckets (id, name, public)
values ('avatars', 'avatars', true)
on conflict (id) do nothing;

-- RLS storage : chaque user peut uploader dans son propre dossier
create policy "avatars_upload_own"
  on storage.objects for insert
  with check (
    bucket_id = 'avatars'
    and auth.uid()::text = (storage.foldername(name))[1]
  );

create policy "avatars_update_own"
  on storage.objects for update
  using (
    bucket_id = 'avatars'
    and auth.uid()::text = (storage.foldername(name))[1]
  );

create policy "avatars_read_public"
  on storage.objects for select
  using (bucket_id = 'avatars');

create policy "avatars_delete_own"
  on storage.objects for delete
  using (
    bucket_id = 'avatars'
    and auth.uid()::text = (storage.foldername(name))[1]
  );
