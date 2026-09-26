-- ============================================================
-- Grapely — Migration 008 : cave enrichie
-- À exécuter dans : Supabase Dashboard → SQL Editor
-- ============================================================

alter table public.tasting_bottles
  add column if not exists wine_color    text default null
    check (wine_color in ('rouge', 'blanc', 'rosé', 'bulles', 'autre')),
  add column if not exists wine_region   text default null,
  add column if not exists quantity      integer not null default 1,
  add column if not exists drink_before  date default null,
  add column if not exists comment       text default null;
