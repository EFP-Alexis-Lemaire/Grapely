-- Fonction increment_free_tastings
create or replace function public.increment_free_tastings(p_user_id uuid)
returns void language plpgsql security definer as $$
begin
  update public.profiles
  set free_tastings_used = free_tastings_used + 1
  where id = p_user_id;
end;
$$;
