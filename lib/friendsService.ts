import { supabase } from '@/lib/supabase';

export type FriendshipStatus = 'pending' | 'accepted' | 'blocked';

export interface Friend {
  id: string;
  username: string;
  wineLevel?: string;
  xp?: number;
  avatarUrl?: string | null;
  streak?: number;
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
    .select('id, username, wine_level, xp, avatar_url, streak')
    .in('id', ids);
  if (error) throw error;
  return ((data ?? []) as any[]).map((p) => ({
    id: p.id,
    username: p.username ?? '...',
    wineLevel: p.wine_level,
    xp: p.xp,
    avatarUrl: p.avatar_url ?? null,
    streak: p.streak ?? 0,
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
    .select('id, username, wine_level, xp, avatar_url, streak')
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
    avatarUrl: p.avatar_url ?? null,
    streak: p.streak ?? 0,
  }));
}

// ── Actions ─────────────────────────────────────────────────────────────────

async function notifyFriend(action: string, payload: Record<string, unknown>) {
  try {
    const { data: { session } } = await supabase.auth.getSession();
    if (!session) return;
    await supabase.functions.invoke('notify-friends', { body: { action, ...payload } });
  } catch (_) {}
}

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
  void notifyFriend('friend_request', { to_user_id: addresseeId });
}

export async function acceptRequest(friendshipId: string): Promise<void> {
  // Récupérer le demandeur pour le notifier
  const { data: row } = await supabase
    .from('friendships')
    .select('requester_id')
    .eq('id', friendshipId)
    .maybeSingle();
  const { error } = await supabase
    .from('friendships')
    .update({ status: 'accepted' })
    .eq('id', friendshipId);
  if (error) throw error;
  if (row?.requester_id) void notifyFriend('friend_accepted', { to_user_id: row.requester_id });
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

// ── Blocage ─────────────────────────────────────────────────────────────────
// Bloquer = ne plus voir aucun contenu de la personne + couper l'amitié.
// Débloquer = simple suppression de la ligne.

export async function fetchBlockedIds(me: string): Promise<string[]> {
  const { data, error } = await supabase
    .from('blocks')
    .select('blocked_id')
    .eq('blocker_id', me);
  if (error) throw error;
  return ((data ?? []) as any[]).map((r) => r.blocked_id as string);
}

export async function fetchBlockedUsers(me: string): Promise<Friend[]> {
  const ids = await fetchBlockedIds(me);
  return hydrateFriends(ids);
}

export async function blockUser(me: string, userId: string): Promise<void> {
  if (me === userId) return;
  // Couper l'amitié éventuelle dans les 2 sens
  await removeFriend(me, userId).catch(() => {});
  const { error } = await supabase.from('blocks').insert({
    blocker_id: me,
    blocked_id: userId,
  });
  // Déjà bloqué → rien à faire
  if (error && (error as any).code !== '23505') throw error;
}

export async function unblockUser(me: string, userId: string): Promise<void> {
  const { error } = await supabase
    .from('blocks')
    .delete()
    .eq('blocker_id', me)
    .eq('blocked_id', userId);
  if (error) throw error;
}
