-- ============================================================
-- Rovinna — Migration 016 : autoriser le SQL direct sur is_premium
-- Le trigger 011 bloquait aussi l'éditeur SQL du dashboard
-- (pas de JWT → pas de rôle service_role). Or un accès SQL
-- direct = déjà un accès total : le verrou ne protégeait que
-- contre les clients API, pas contre le dashboard.
-- Règle : JWT absent (SQL direct) ou service_role → OK ;
-- sinon (client anon/authenticated) → bloqué.
-- À appliquer : supabase db query --linked -f supabase/migrations/016_premium_trigger_direct_sql.sql
-- ============================================================

create or replace function public.prevent_client_premium_update()
returns trigger
language plpgsql
as $$
begin
  -- Accès direct SQL (dashboard, psql) : pas de JWT → déjà tout-puissant
  if auth.jwt() is null then
    return new;
  end if;

  if auth.role() = 'service_role' then
    return new;
  end if;

  if new.is_premium is distinct from old.is_premium
    or new.premium_since is distinct from old.premium_since
    or new.stripe_customer_id is distinct from old.stripe_customer_id then
    raise exception 'subscription fields cannot be updated by clients';
  end if;

  return new;
end;
$$;

drop trigger if exists protect_premium_fields on public.profiles;
create trigger protect_premium_fields
  before update on public.profiles
  for each row execute procedure public.prevent_client_premium_update();
