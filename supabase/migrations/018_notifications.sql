-- ============================================================
-- Rovinna — Migration 018 : notifications push + préférences
-- - profiles.push_token : token Expo Push (nullable)
-- - profiles.notif_prefs : jsonb { commercial, drops_reminder,
--   friend_post, mention, event_new, friend_milestone, streak_danger }
-- - profiles.newsletter_optin : oui/non (exploitation ultérieure)
-- - profiles.notif_onboarding_done : étape d'inscription faite
-- Les policies update_own existantes couvrent ces colonnes
-- (seuls les champs premium sont verrouillés par trigger).
-- À appliquer : supabase db query --linked -f supabase/migrations/018_notifications.sql
-- ============================================================

alter table public.profiles
  add column if not exists push_token text,
  add column if not exists notif_prefs jsonb not null default '{
    "commercial": true,
    "drops_reminder": true,
    "friend_post": true,
    "mention": true,
    "event_new": true,
    "friend_milestone": true,
    "streak_danger": true
  }',
  add column if not exists newsletter_optin boolean not null default false,
  add column if not exists notif_onboarding_done boolean not null default false;

create index if not exists profiles_push_token_idx
  on public.profiles (push_token)
  where push_token is not null;
