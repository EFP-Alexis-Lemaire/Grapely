-- ============================================================
-- Rovinna — Migration 029 : avatar du provider OAuth par défaut
-- À exécuter dans : Supabase Dashboard → SQL Editor
-- ============================================================

-- URL d'avatar telle que Supabase Auth la stocke pour Google / Apple.
create or replace function public.provider_avatar_from_metadata(meta jsonb)
returns text language sql immutable as $$
  select coalesce(
    nullif(meta->>'avatar_url', ''),
    nullif(meta->>'picture', ''),
    nullif(meta->>'image', ''),
    nullif(meta->>'photo_url', ''),
    nullif(meta->>'photo', '')
  );
$$;

-- À la création du compte, on copie l'avatar du provider dans profiles
-- pour que les autres membres le voient (auth.users n'est pas lisible
-- côté client). Une photo déjà choisie n'est jamais écrasée.
create or replace function public.handle_new_user()
returns trigger language plpgsql security definer as $$
declare
  v_avatar text := public.provider_avatar_from_metadata(new.raw_user_meta_data);
begin
  insert into public.profiles (id, avatar_url)
  values (new.id, v_avatar)
  on conflict (id) do update
    set avatar_url = coalesce(public.profiles.avatar_url, excluded.avatar_url);
  return new;
end;
$$;

-- Rattrapage des comptes existants sans avatar choisi.
update public.profiles p
set avatar_url = public.provider_avatar_from_metadata(u.raw_user_meta_data)
from auth.users u
where p.id = u.id
  and p.avatar_url is null
  and public.provider_avatar_from_metadata(u.raw_user_meta_data) is not null;
