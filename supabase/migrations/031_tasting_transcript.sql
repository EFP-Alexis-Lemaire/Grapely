-- ============================================================
-- Rovinna — Migration 031 : conversation complète des dégustations
-- À exécuter dans : Supabase Dashboard → SQL Editor
-- ============================================================

-- Conserve l'intégralité de l'échange avec Goutte pour pouvoir le
-- retrouver depuis l'historique (l'ancien format ne gardait que les
-- notes utilisateur dans overall_notes et le dernier message IA).
alter table public.tasting_bottles
  add column if not exists chat_transcript jsonb;

comment on column public.tasting_bottles.chat_transcript is
  'Conversation complète de la dégustation : [{ "role": "user" | "goutte", "text": "..." }]';
