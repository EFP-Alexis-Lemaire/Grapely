-- ============================================================
-- Rovinna — Migration 020 : quotas IA journaliers anti-abus
-- ai_usage : 1 ligne par (user, jour). Seul le service_role y
-- touche (RLS activé sans policy). L'incrément est atomique
-- via bump_ai_usage (vrai = encore du quota).
-- À appliquer : supabase db query --linked -f supabase/migrations/020_ai_quotas.sql
-- ============================================================

create table if not exists public.ai_usage (
  user_id uuid not null references public.profiles(id) on delete cascade,
  day     date not null,
  count   integer not null default 1,
  primary key (user_id, day)
);

alter table public.ai_usage enable row level security;
-- Aucune policy : seuls le service_role et les fonctions
-- security definer y accèdent. Les clients sont refusés.

create or replace function public.bump_ai_usage(
  p_user_id uuid,
  p_day     date,
  p_limit   integer
)
returns boolean language plpgsql security definer as $$
declare
  v_count integer;
begin
  insert into public.ai_usage (user_id, day, count)
  values (p_user_id, p_day, 1)
  on conflict (user_id, day)
  do update set count = public.ai_usage.count + 1
  returning public.ai_usage.count into v_count;

  return v_count <= p_limit;
end;
$$;
