-- ============================================================
-- Rovinna — Migration 025 : interface admin de modération
-- - profiles.is_admin : flag admin (à poser manuellement en SQL).
-- - profiles.banned  : compte banni (plus de publication).
-- - RLS : les admins lisent tous les signalements et peuvent
--   masquer/supprimer posts & commentaires, bannir des comptes.
-- ============================================================

alter table public.profiles
  add column if not exists is_admin boolean not null default false;

alter table public.profiles
  add column if not exists banned boolean not null default false;

-- Lecture complète des signalements pour les admins
drop policy if exists "reports_admin_select" on public.reports;
create policy "reports_admin_select"
  on public.reports for select
  using (exists (
    select 1 from public.profiles p
    where p.id = auth.uid() and p.is_admin = true
  ));

-- Admin : masquer / supprimer des posts
drop policy if exists "posts_admin_update" on public.posts;
create policy "posts_admin_update"
  on public.posts for update
  using (exists (
    select 1 from public.profiles p
    where p.id = auth.uid() and p.is_admin = true
  ));

drop policy if exists "posts_admin_delete" on public.posts;
create policy "posts_admin_delete"
  on public.posts for delete
  using (exists (
    select 1 from public.profiles p
    where p.id = auth.uid() and p.is_admin = true
  ));

-- Admin : masquer / supprimer des commentaires
drop policy if exists "post_comments_admin_update" on public.post_comments;
create policy "post_comments_admin_update"
  on public.post_comments for update
  using (exists (
    select 1 from public.profiles p
    where p.id = auth.uid() and p.is_admin = true
  ));

drop policy if exists "post_comments_admin_delete" on public.post_comments;
create policy "post_comments_admin_delete"
  on public.post_comments for delete
  using (exists (
    select 1 from public.profiles p
    where p.id = auth.uid() and p.is_admin = true
  ));

-- Admin : bannir / débannir un compte (mise à jour du flag banned uniquement)
drop policy if exists "profiles_admin_update" on public.profiles;
create policy "profiles_admin_update"
  on public.profiles for update
  using (exists (
    select 1 from public.profiles p
    where p.id = auth.uid() and p.is_admin = true
  ));

-- Empêcher les comptes bannis de publier
drop policy if exists "posts_insert_not_banned" on public.posts;
create policy "posts_insert_not_banned"
  on public.posts for insert
  with check (
    auth.uid() = user_id
    and not exists (
      select 1 from public.profiles p
      where p.id = auth.uid() and p.banned = true
    )
  );

drop policy if exists "post_comments_insert_not_banned" on public.post_comments;
create policy "post_comments_insert_not_banned"
  on public.post_comments for insert
  with check (
    auth.uid() = user_id
    and not exists (
      select 1 from public.profiles p
      where p.id = auth.uid() and p.banned = true
    )
  );
-- � ex�cuter manuellement pour te nommer admin (remplace par ton pseudo) :

-- Admin : supprimer un signalement (ignorer)
drop policy if exists "reports_admin_delete" on public.reports;
create policy "reports_admin_delete"
  on public.reports for delete
  using (exists (
    select 1 from public.profiles p
    where p.id = auth.uid() and p.is_admin = true
  ));
-- update public.profiles set is_admin = true where username = 'TON_PSEUDO';
