-- ============================================================
-- Rovinna — Migration 028 : millésime de la bouteille en cave
-- À exécuter dans : Supabase Dashboard → SQL Editor
-- ============================================================

alter table public.tasting_bottles
  add column if not exists vintage text default null;

-- Anciennes bouteilles : on récupère l'année présente dans le nom si elle existe
-- (ex. "Chablis Drouhin-Vaudon 2022" → 2022).
update public.tasting_bottles
   set vintage = substring(wine_name from '[0-9]{4}')
 where vintage is null
   and wine_name is not null
   and wine_name ~ '(18|19|20)[0-9]{2}';

comment on column public.tasting_bottles.vintage is
  'Millésime / année de la bouteille (différent de drink_before, année limite de consommation)';
