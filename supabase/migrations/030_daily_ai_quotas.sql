-- ============================================================
-- Rovinna — Migration 030 : quotas IA gratuits par jour
-- À exécuter dans : Supabase Dashboard → SQL Editor
-- ============================================================

-- Une ligne = une fonction gratuite consommée pour un jour donné.
-- 'scan'  : lecture d'étiquette depuis l'appareil photo / galerie
-- 'search': génération de la fiche vin depuis la recherche manuelle
create table if not exists public.ai_daily_quotas (
  user_id    uuid not null references public.profiles(id) on delete cascade,
  kind       text not null check (kind in ('scan', 'search')),
  day        date not null default (timezone('Europe/Brussels', now())::date),
  created_at timestamptz not null default now(),
  primary key (user_id, kind, day)
);

alter table public.ai_daily_quotas enable row level security;

-- Création conditionnelle (pas de DROP POLICY) pour éviter toute alerte
-- « destructive operation » dans le SQL Editor de Supabase.
do $$
begin
  if not exists (
    select 1 from pg_policies
    where schemaname = 'public'
      and tablename = 'ai_daily_quotas'
      and policyname = 'ai_daily_quotas_select_own'
  ) then
    execute $sql$
      create policy "ai_daily_quotas_select_own"
        on public.ai_daily_quotas for select
        using (auth.uid() = user_id);
    $sql$;
  end if;

  if not exists (
    select 1 from pg_policies
    where schemaname = 'public'
      and tablename = 'ai_daily_quotas'
      and policyname = 'ai_daily_quotas_insert_own'
  ) then
    execute $sql$
      create policy "ai_daily_quotas_insert_own"
        on public.ai_daily_quotas for insert
        with check (auth.uid() = user_id);
    $sql$;
  end if;
end $$;

-- Volontairement : aucune policy update/delete pour l'utilisateur.
-- Le quota se réinitialise uniquement au changement de jour.
