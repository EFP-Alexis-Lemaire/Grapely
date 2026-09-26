import { supabase } from '@/lib/supabase';

export const MAX_SOMMELIER_CONVERSATIONS = 20;

export interface StoredMessage {
  id: string;
  role: 'user' | 'sommelier';
  text: string;
  imageUri?: string;
}

export interface SommelierConversation {
  id: string;
  title: string;
  messages: StoredMessage[];
  createdAt: string;
  updatedAt: string;
}

function rowToConversation(row: any): SommelierConversation {
  return {
    id: row.id,
    title: row.title,
    messages: Array.isArray(row.messages) ? row.messages : [],
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  };
}

export function conversationTitle(messages: StoredMessage[]): string {
  const first = messages.find(m => m.role === 'user' && m.text.trim());
  if (!first) return 'Nouvelle conversation';
  const t = first.text.trim().replace(/\s+/g, ' ');
  return t.length > 48 ? `${t.slice(0, 45)}…` : t;
}

export function stripForStorage(messages: StoredMessage[]): StoredMessage[] {
  return messages
    .filter(m => !m.id.startsWith('welcome'))
    .map(({ id, role, text, imageUri }) => ({
      id,
      role,
      text,
      ...(imageUri && !imageUri.startsWith('file:') && !imageUri.startsWith('data:')
        ? { imageUri }
        : {}),
    }));
}

export async function listConversations(userId: string): Promise<SommelierConversation[]> {
  const { data, error } = await supabase
    .from('sommelier_conversations')
    .select('*')
    .eq('user_id', userId)
    .order('updated_at', { ascending: false })
    .limit(MAX_SOMMELIER_CONVERSATIONS);

  if (error) throw error;
  return (data ?? []).map(rowToConversation);
}

export async function saveConversation(
  userId: string,
  conversationId: string | null,
  messages: StoredMessage[],
): Promise<string | null> {
  const stored = stripForStorage(messages);
  if (stored.length === 0) return conversationId;

  const title = conversationTitle(stored);

  if (conversationId) {
    const { error } = await supabase
      .from('sommelier_conversations')
      .update({ title, messages: stored })
      .eq('id', conversationId)
      .eq('user_id', userId);
    if (error) throw error;
    return conversationId;
  }

  const { data: existing, error: listError } = await supabase
    .from('sommelier_conversations')
    .select('id')
    .eq('user_id', userId)
    .order('updated_at', { ascending: true });

  if (listError) throw listError;

  const rows = existing ?? [];
  if (rows.length >= MAX_SOMMELIER_CONVERSATIONS) {
    const overflow = rows.length - MAX_SOMMELIER_CONVERSATIONS + 1;
    const toDelete = rows.slice(0, overflow).map(r => r.id);
    await supabase.from('sommelier_conversations').delete().in('id', toDelete);
  }

  const { data, error } = await supabase
    .from('sommelier_conversations')
    .insert({ user_id: userId, title, messages: stored })
    .select('id')
    .single();

  if (error) throw error;
  return data.id as string;
}

export async function deleteConversation(userId: string, id: string): Promise<void> {
  const { error } = await supabase
    .from('sommelier_conversations')
    .delete()
    .eq('id', id)
    .eq('user_id', userId);
  if (error) throw error;
}
