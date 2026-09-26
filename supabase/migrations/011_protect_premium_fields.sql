-- Prevent clients authenticated as regular users from editing subscription state.
-- Subscription fields must be updated only by trusted server contexts such as
-- service_role webhooks or future App Store / RevenueCat sync jobs.

create or replace function public.prevent_client_premium_update()
returns trigger
language plpgsql
as $$
begin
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
