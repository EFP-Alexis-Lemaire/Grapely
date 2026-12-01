-- ============================================================
-- Rovinna — Migration 026 : restrictions temporaires (chat/publication)
-- - profiles.restricted_until : date jusqu'à laquelle l'utilisateur
--   ne peut ni publier ni commenter. NULL = aucune restriction.
-- - RLS : insertion bloquée si banned = true OU restricted_until > now().
-- ============================================================

alter table public.profiles
  add column if not exists restricted_until timestamptz;

-- Mettre à jour la policy d'insertion des posts (banni OU restreint)
drop policy if exists "posts_insert_not_banned" on public.posts;
create policy "posts_insert_not_banned"
  on public.posts for insert
  with check (
    auth.uid() = user_id
    and not exists (
      select 1 from public.profiles p
      where p.id = auth.uid()
        and (p.banned = true or (p.restricted_until is not null and p.restricted_until > now()))
    )
  );

-- Idem pour les commentaires
drop policy if exists "post_comments_insert_not_banned" on public.post_comments;
create policy "post_comments_insert_not_banned"
  on public.post_comments for insert
  with check (
    auth.uid() = user_id
    and not exists (
      select 1 from public.profiles p
      where p.id = auth.uid()
        and (p.banned = true or (p.restricted_until is not null and p.restricted_until > now()))
    )
    and exists (
      select 1 from public.posts p
      where p.id = post_comments.post_id
        and (
          auth.uid() = p.user_id
          or exists (
            select 1 from public.friendships f
            where f.status = 'accepted'
              and (
                (f.requester_id = auth.uid() and f.addressee_id = p.user_id)
                or (f.addressee_id = auth.uid() and f.requester_id = p.user_id)
              )
          )
        )
    )
  );

-- Admin : peut modifier restricted_until et banned
-- (la policy profiles_admin_update existe déjà, elle couvre tout)