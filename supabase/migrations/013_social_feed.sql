-- ============================================================
-- Grapely — Migration 013 : feed social (posts, commentaires, amis)
-- Posts auto (leçon / examen / dégustation) + posts manuels,
-- commentaires avec réponses (parent_id), mentions @pseudo.
-- Visibilité : soi-même + amis acceptés uniquement.
-- À appliquer : supabase db query --linked -f supabase/migrations/013_social_feed.sql
-- ============================================================

-- ── Table : posts ─────────────────────────────────────────────
create table if not exists public.posts (
  id                 uuid primary key default uuid_generate_v4(),
  user_id            uuid not null references public.profiles(id) on delete cascade,
  type               text not null
                       check (type in ('lesson', 'exam', 'tasting', 'manual')),
  title              text not null,
  body               text,
  metadata           jsonb,                       -- { lesson_id, stars, score, wine_name, ... }
  mentioned_user_ids uuid[] not null default '{}',
  created_at         timestamptz not null default now()
);

create index if not exists posts_user_created_idx
  on public.posts (user_id, created_at desc);
create index if not exists posts_created_idx
  on public.posts (created_at desc);

alter table public.posts enable row level security;

-- Lecture : soi-même + amis acceptés (dans les 2 sens)
drop policy if exists "posts_select_friends" on public.posts;
create policy "posts_select_friends"
  on public.posts for select
  using (
    auth.uid() = user_id
    or exists (
      select 1 from public.friendships f
      where f.status = 'accepted'
        and (
          (f.requester_id = auth.uid() and f.addressee_id = posts.user_id)
          or (f.addressee_id = auth.uid() and f.requester_id = posts.user_id)
        )
    )
  );

drop policy if exists "posts_insert_own" on public.posts;
create policy "posts_insert_own"
  on public.posts for insert
  with check (auth.uid() = user_id);

drop policy if exists "posts_delete_own" on public.posts;
create policy "posts_delete_own"
  on public.posts for delete
  using (auth.uid() = user_id);

-- ── Table : post_comments ─────────────────────────────────────
create table if not exists public.post_comments (
  id                 uuid primary key default uuid_generate_v4(),
  post_id            uuid not null references public.posts(id) on delete cascade,
  user_id            uuid not null references public.profiles(id) on delete cascade,
  parent_id          uuid references public.post_comments(id) on delete cascade,
  body               text not null,
  mentioned_user_ids uuid[] not null default '{}',
  created_at         timestamptz not null default now()
);

create index if not exists post_comments_post_idx
  on public.post_comments (post_id, created_at asc);

alter table public.post_comments enable row level security;

-- Lecture : si le post parent est visible
drop policy if exists "post_comments_select_visible" on public.post_comments;
create policy "post_comments_select_visible"
  on public.post_comments for select
  using (
    exists (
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

drop policy if exists "post_comments_insert_visible" on public.post_comments;
create policy "post_comments_insert_visible"
  on public.post_comments for insert
  with check (
    auth.uid() = user_id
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

drop policy if exists "post_comments_delete_own" on public.post_comments;
create policy "post_comments_delete_own"
  on public.post_comments for delete
  using (auth.uid() = user_id);

-- ── Friendships : permettre de retirer / annuler ──────────────
drop policy if exists "friendships_delete_own" on public.friendships;
create policy "friendships_delete_own"
  on public.friendships for delete
  using (auth.uid() = requester_id or auth.uid() = addressee_id);
