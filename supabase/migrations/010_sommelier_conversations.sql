-- Conversations du Sommelier IA (max 20 par user, enforced côté app)
create table if not exists public.sommelier_conversations (
  id          uuid primary key default uuid_generate_v4(),
  user_id     uuid not null references public.profiles(id) on delete cascade,
  title       text not null default 'Nouvelle conversation',
  messages    jsonb not null default '[]'::jsonb,
  created_at  timestamptz not null default now(),
  updated_at  timestamptz not null default now()
);

create index if not exists sommelier_conversations_user_updated_idx
  on public.sommelier_conversations (user_id, updated_at desc);

alter table public.sommelier_conversations enable row level security;

create policy "sommelier_conversations_select_own"
  on public.sommelier_conversations for select
  using (auth.uid() = user_id);

create policy "sommelier_conversations_insert_own"
  on public.sommelier_conversations for insert
  with check (auth.uid() = user_id);

create policy "sommelier_conversations_update_own"
  on public.sommelier_conversations for update
  using (auth.uid() = user_id);

create policy "sommelier_conversations_delete_own"
  on public.sommelier_conversations for delete
  using (auth.uid() = user_id);

create trigger sommelier_conversations_updated_at
  before update on public.sommelier_conversations
  for each row execute procedure public.handle_updated_at();
