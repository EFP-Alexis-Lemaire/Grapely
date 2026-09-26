-- ============================================================
-- Grapely — Migration 015 : verrouiller les RPC au seul appelant
-- add_xp, increment_free_tastings, award_drop, check_drops_expiry
-- étaient appelables pour N'IMPORTE QUEL user_id (triche XP,
-- gouttes offertes, compteurs d'autrui modifiés).
-- Désormais : auth.uid() doit égaler p_user_id.
-- À appliquer : supabase db query --linked -f supabase/migrations/015_lock_rpc_to_self.sql
-- ============================================================

create or replace function public.add_xp(
  p_user_id uuid,
  p_xp      integer
)
returns void language plpgsql security definer as $$
declare
  v_last_date date;
  v_today     date := current_date;
begin
  if auth.uid() is distinct from p_user_id then
    raise exception 'forbidden: xp can only be awarded to self';
  end if;

  select last_activity_date into v_last_date
  from public.profiles
  where id = p_user_id;

  update public.profiles
  set
    xp = xp + p_xp,
    streak = case
      when v_last_date = v_today - interval '1 day' then streak + 1
      when v_last_date = v_today then streak
      else 1
    end,
    last_activity_date = v_today
  where id = p_user_id;
end;
$$;

create or replace function public.increment_free_tastings(p_user_id uuid)
returns void language plpgsql security definer as $$
begin
  if auth.uid() is distinct from p_user_id then
    raise exception 'forbidden: own counter only';
  end if;

  update public.profiles
  set free_tastings_used = free_tastings_used + 1
  where id = p_user_id;
end;
$$;

create or replace function public.award_drop(p_user_id uuid)
returns integer language plpgsql security definer as $$
declare
  v_today           date := current_date;
  v_last_drop       date;
  v_last_activity   date;
  v_drops           integer;
  v_streak          integer;
  v_drops_today     integer;
  v_gained          integer := 0;
begin
  if auth.uid() is distinct from p_user_id then
    raise exception 'forbidden: own drops only';
  end if;

  select drops, drops_earned_today, last_drop_date, last_activity_date, streak
  into v_drops, v_drops_today, v_last_drop, v_last_activity, v_streak
  from public.profiles
  where id = p_user_id;

  -- Si déjà une goutte gagnée aujourd'hui → pas de doublon
  if v_last_drop = v_today then
    return 0;
  end if;

  -- Perte des gouttes si absence > 1 jour
  if v_last_activity is not null and v_last_activity < v_today - interval '1 day' then
    v_drops := 0;
    v_streak := 0;
  end if;

  -- Gain d'une goutte
  v_drops := v_drops + 1;
  v_gained := 1;

  -- Mise à jour streak
  if v_last_activity = v_today - interval '1 day' then
    v_streak := v_streak + 1;
  elsif v_last_activity != v_today then
    v_streak := 1;
  end if;

  update public.profiles set
    drops              = v_drops,
    drops_earned_today = 1,
    last_drop_date     = v_today,
    last_activity_date = v_today,
    streak             = v_streak
  where id = p_user_id;

  return v_gained;
end;
$$;

create or replace function public.check_drops_expiry(p_user_id uuid)
returns integer language plpgsql security definer as $$
declare
  v_last_activity date;
  v_drops         integer;
  v_today         date := current_date;
begin
  if auth.uid() is distinct from p_user_id then
    raise exception 'forbidden: own drops only';
  end if;

  select last_activity_date, drops
  into v_last_activity, v_drops
  from public.profiles
  where id = p_user_id;

  if v_last_activity is not null
     and v_last_activity < v_today - interval '1 day'
     and v_drops > 0 then

    update public.profiles set
      drops = 0,
      streak = 0,
      drops_earned_today = 0
    where id = p_user_id;

    return 0;
  end if;

  return v_drops;
end;
$$;
