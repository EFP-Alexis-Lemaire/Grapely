import { supabase } from '@/lib/supabase';

export type FriendshipStatus = 'pending' | 'accepted' | 'blocked';

export interface Friend {
  id: string;
  username: string;
  wineLevel?: string;
  xp?: number;
}

export interface FriendshipRow {
  id: string;
  requester_id: string;
  addressee_id: string;
  status: FriendshipStatus;
}

function otherId(row: FriendshipRow, me: string): string {
  return row.requester_id === me ? row.addressee_id : row.requester_id;
}

// ── Toutes mes relations (pour construire amis + demandes) ──────────────────

export async function fetchMyFriendships(me: string): Promise<FriendshipRow[]> {
  const { data, error } = await supabase
    .from('friendships')
    .select('*')
    .or(`requester_id.eq.${me},addressee_id.eq.${me}`);
  if (error) throw error;
  return (data ?? []) as FriendshipRow[];
}

async function hydrateFriends(ids: string[]): Promise<Friend[]> {
  if (ids.length === 0) return [];
  const { data, error } = await supabase
    .from('profiles')
    .select('id, username, wine_level, xp')
    .in('id', ids);
  if (error) throw error;
  return ((data ?? []) as any[]).map((p) => ({
    id: p.id,
    username: p.username ?? '...',
    wineLevel: p.wine_level,
    xp: p.xp,
  }));
}

export async function fetchFriends(me: string): Promise<Friend[]> {
  const rows = await fetchMyFriendships(me);
  const ids = rows.filter((r) => r.status === 'accepted').map((r) => otherId(r, me));
  return hydrateFriends(ids);
}

/** Demandes reçues en attente (je suis destinataire). */
export async function fetchIncomingRequests(me: string): Promise<{ friendshipId: string; from: Friend }[]> {
  const rows = await fetchMyFriendships(me);
  const incoming = rows.filter((r) => r.status === 'pending' && r.addressee_id === me);
  const profiles = await hydrateFriends(incoming.map((r) => r.requester_id));
  const byId = new Map(profiles.map((p) => [p.id, p]));
  return incoming.map((r) => ({
    friendshipId: r.id,
    from: byId.get(r.requester_id) ?? { id: r.requester_id, username: '...' },
  }));
}

/** Demandes envoyées en attente (je suis demandeur). */
export async function fetchOutgoingIds(me: string): Promise<string[]> {
  const rows = await fetchMyFriendships(me);
  return rows
    .filter((r) => r.status === 'pending' && r.requester_id === me)
    .map((r) => r.addressee_id);
}

// ── Recherche par pseudo ────────────────────────────────────────────────────

export async function searchByUsername(query: string, me: string): Promise<Friend[]> {
  const q = query.trim().toLowerCase().replace(/^@/, '');
  if (q.length < 2) return [];
  const { data, error } = await supabase
    .from('profiles')
    .select('id, username, wine_level, xp')
    .ilike('username', `%${q}%`)
    .neq('id', me)
    .not('username', 'is', null)
    .limit(10);
  if (error) throw error;
  return ((data ?? []) as any[]).map((p) => ({
    id: p.id,
    username: p.username,
    wineLevel: p.wine_level,
    xp: p.xp,
  }));
}

// ── Actions ─────────────────────────────────────────────────────────────────

export async function sendRequest(me: string, addresseeId: string): Promise<void> {
  // Anti-doublon (les 2 sens) — la contrainte unique ne couvre qu'un sens
  const rows = await fetchMyFriendships(me);
  const exists = rows.some(
    (r) =>
      (r.requester_id === me && r.addressee_id === addresseeId) ||
      (r.requester_id === addresseeId && r.addressee_id === me)
  );
  if (exists) throw new Error('Relation déjà existante');
  const { error } = await supabase.from('friendships').insert({
    requester_id: me,
    addressee_id: addresseeId,
    status: 'pending',
  });
  if (error) throw error;
}

export async function acceptRequest(friendshipId: string): Promise<void> {
  const { error } = await supabase
    .from('friendships')
    .update({ status: 'accepted' })
    .eq('id', friendshipId);
  if (error) throw error;
}

export async function declineRequest(friendshipId: string): Promise<void> {
  const { error } = await supabase.from('friendships').delete().eq('id', friendshipId);
  if (error) throw error;
}

export async function removeFriend(me: string, friendId: string): Promise<void> {
  const rows = await fetchMyFriendships(me);
  const rel = rows.find(
    (r) =>
      (r.requester_id === me && r.addressee_id === friendId) ||
      (r.requester_id === friendId && r.addressee_id === me)
  );
  if (!rel) return;
  const { error } = await supabase.from('friendships').delete().eq('id', rel.id);
  if (error) throw error;
}
