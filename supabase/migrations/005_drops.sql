-- ============================================================
-- Grapely — Migration 005 : système de gouttes
-- À exécuter dans : Supabase Dashboard → SQL Editor
-- ============================================================

alter table public.profiles
  add column if not exists drops             integer not null default 0,
  add column if not exists drops_earned_today integer not null default 0,
  add column if not exists last_drop_date    date;

-- Fonction award_drop :
-- - Vérifie si la personne a déjà gagné une goutte aujourd'hui
-- - Met à jour le streak si besoin
-- - Remet drops à 0 si absence > 1 jour
-- - Retourne le nombre de gouttes gagnées (0 ou 1)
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

-- Fonction check_drops_expiry :
-- Appelée au chargement de l'app — remet drops à 0 si absent depuis > 1 jour
create or replace function public.check_drops_expiry(p_user_id uuid)
returns integer language plpgsql security definer as $$
declare
  v_last_activity date;
  v_drops         integer;
  v_today         date := current_date;
begin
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
