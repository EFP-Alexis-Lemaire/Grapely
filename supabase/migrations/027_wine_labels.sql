-- ============================================================
-- Rovinna — Migration 027 : photos d'étiquettes partagées
-- Les utilisateurs peuvent (avec consentement) uploader la photo
-- de l'étiquette d'un vin. Une seule photo par vin (clé normalisée),
-- partagée entre tous les utilisateurs (lecture publique).
-- ============================================================

create table if not exists public.wine_labels (
  id            uuid primary key default uuid_generate_v4(),
  wine_name     text not null,
  wine_name_key text not null unique,
  photo_url     text not null,
  uploaded_by   uuid references public.profiles(id) on delete set null,
  created_at    timestamptz not null default now(),
  updated_at    timestamptz not null default now()
);

create index if not exists wine_labels_key_idx on public.wine_labels (wine_name_key);

alter table public.wine_labels enable row level security;

-- Lecture publique (authentifié) : tout le monde voit les étiquettes
drop policy if exists "wine_labels_select_all" on public.wine_labels;
create policy "wine_labels_select_all"
  on public.wine_labels for select
  using (auth.uid() is not null);

-- Insertion / mise à jour par l'utilisateur authentifié (sa propre photo)
drop policy if exists "wine_labels_insert_own" on public.wine_labels;
create policy "wine_labels_insert_own"
  on public.wine_labels for insert
  with check (auth.uid() = uploaded_by);

drop policy if exists "wine_labels_update_own" on public.wine_labels;
create policy "wine_labels_update_own"
  on public.wine_labels for update
  using (auth.uid() = uploaded_by);