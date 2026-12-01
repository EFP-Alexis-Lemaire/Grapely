import { useEffect, useState } from 'react';
import {
  ActivityIndicator, Alert, Pressable, StyleSheet, Text, TextInput, View,
} from 'react-native';
import { Fonts } from '@/constants/fonts';
import UserAvatar from '@/components/UserAvatar';
import { formatXP, getLevelInfo, LEVEL_THRESHOLDS } from '@/lib/levels';
import {
  acceptRequest, declineRequest, fetchBlockedUsers, fetchFriends, fetchIncomingRequests,
  fetchOutgoingIds, removeFriend, searchByUsername, sendRequest, unblockUser,
  type Friend,
} from '@/lib/friendsService';

// ── Mes amis : recherche, demandes, liste ───────────────────────────────────

function streakLabel(streak: number | undefined): string | null {
  if (!streak || streak < 1) return null;
  return `🔥 ${streak} jour${streak > 1 ? 's' : ''} d'affilée`;
}

function FriendInfo({ friend, status }: { friend: Friend; status?: string | null }) {
  const xp = friend.xp ?? 0;
  const declared = LEVEL_THRESHOLDS.find((l) => l.level === friend.wineLevel);
  const levelLabel = declared?.label ?? getLevelInfo(xp).current.label;

  return (
    <View style={S.info}>
      <UserAvatar username={friend.username} avatarUrl={friend.avatarUrl} size={44} />
      <View style={S.infoText}>
        <Text style={S.name} numberOfLines={1}>@{friend.username}</Text>
        <View style={S.metaRow}>
          <View style={S.levelPill}>
            <Text style={S.levelPillText}>{levelLabel}</Text>
          </View>
          <Text style={S.xp}>{formatXP(xp)}</Text>
        </View>
        {!!status && <Text style={S.status} numberOfLines={1}>{status}</Text>}
      </View>
    </View>
  );
}

export default function FriendsView({ myId, onChanged }: { myId: string; onChanged: () => void }) {
  const [friends, setFriends] = useState<Friend[]>([]);
  const [blocked, setBlocked] = useState<Friend[]>([]);
  const [incoming, setIncoming] = useState<{ friendshipId: string; from: Friend }[]>([]);
  const [outgoingIds, setOutgoingIds] = useState<string[]>([]);
  const [query, setQuery] = useState('');
  const [results, setResults] = useState<Friend[]>([]);
  const [loading, setLoading] = useState(true);
  const [searching, setSearching] = useState(false);

  useEffect(() => { void refresh(); }, [myId]);

  // Recherche avec petit debounce
  useEffect(() => {
    if (query.trim().length < 2) { setResults([]); return; }
    setSearching(true);
    const t = setTimeout(async () => {
      try { setResults(await searchByUsername(query, myId)); }
      catch { setResults([]); }
      finally { setSearching(false); }
    }, 350);
    return () => clearTimeout(t);
  }, [query]);

  async function refresh() {
    setLoading(true);
    try {
      const [f, inc, out, bl] = await Promise.all([
        fetchFriends(myId),
        fetchIncomingRequests(myId),
        fetchOutgoingIds(myId),
        fetchBlockedUsers(myId),
      ]);
      setFriends(f);
      setIncoming(inc);
      setOutgoingIds(out);
      setBlocked(bl);
    } catch {
      Alert.alert('Erreur', 'Impossible de charger les amis.');
    } finally {
      setLoading(false);
    }
  }

  async function handleSend(friend: Friend) {
    try {
      await sendRequest(myId, friend.id);
      setOutgoingIds((prev) => [...prev, friend.id]);
    } catch (err: any) {
      Alert.alert('Erreur', err?.message ?? "Impossible d'envoyer la demande.");
    }
  }

  async function handleAccept(friendshipId: string) {
    try {
      await acceptRequest(friendshipId);
      await refresh();
      onChanged();
    } catch { Alert.alert('Erreur', "Impossible d'accepter."); }
  }

  async function handleDecline(friendshipId: string) {
    try {
      await declineRequest(friendshipId);
      await refresh();
    } catch { Alert.alert('Erreur', "Impossible de refuser."); }
  }

  function handleRemove(friend: Friend) {
    Alert.alert('Retirer', `Retirer @${friend.username} de tes amis ?`, [
      { text: 'Annuler', style: 'cancel' },
      { text: 'Retirer', style: 'destructive', onPress: async () => {
        try {
          await removeFriend(myId, friend.id);
          await refresh();
          onChanged();
        } catch { Alert.alert('Erreur', 'Impossible de retirer cet ami.'); }
      }},
    ]);
  }

  const friendIds = new Set(friends.map((f) => f.id));
  const hasQuery = query.trim().length >= 2;

  if (loading) {
    return (
      <View style={S.center}>
        <ActivityIndicator color="#8B0030" />
      </View>
    );
  }

  return (
    <View style={S.container}>
      {/* ── Recherche ── */}
      <View style={S.searchBar}>
        <Text style={S.searchIcon}>⌕</Text>
        <TextInput
          style={S.searchInput}
          placeholder="Rechercher un pseudo..."
          placeholderTextColor="#9E8A8F"
          value={query}
          onChangeText={setQuery}
          autoCapitalize="none"
          autoCorrect={false}
        />
        {searching && <ActivityIndicator color="#8B0030" size="small" />}
      </View>

      {/* ── Résultats de recherche ── */}
      {hasQuery && !searching && (
        <>
          <Text style={S.sectionTitle}>Résultats ({results.length})</Text>
          {results.length === 0 ? (
            <View style={S.card}>
              <Text style={S.empty}>Aucun membre trouvé pour « {query.trim()} ».</Text>
            </View>
          ) : (
            <View style={S.card}>
              {results.map((r) => (
                <View key={r.id} style={S.row}>
                  <FriendInfo friend={r} status={streakLabel(r.streak)} />
                  {friendIds.has(r.id) ? (
                    <Text style={S.already}>Ami ✓</Text>
                  ) : outgoingIds.includes(r.id) ? (
                    <Text style={S.sent}>Demandé ✓</Text>
                  ) : (
                    <Pressable style={S.addBtn} onPress={() => void handleSend(r)}>
                      <Text style={S.addBtnText}>+ Ajouter</Text>
                    </Pressable>
                  )}
                </View>
              ))}
            </View>
          )}
        </>
      )}

      {/* ── Demandes reçues ── */}
      {incoming.length > 0 && (
        <>
          <Text style={S.sectionTitle}>Demandes reçues ({incoming.length})</Text>
          <View style={S.card}>
            {incoming.map(({ friendshipId, from }) => (
              <View key={friendshipId} style={S.row}>
                <FriendInfo friend={from} status="Veut être ton ami" />
                <Pressable style={S.acceptBtn} onPress={() => void handleAccept(friendshipId)}>
                  <Text style={S.acceptBtnText}>Accepter</Text>
                </Pressable>
                <Pressable style={S.declineBtn} onPress={() => void handleDecline(friendshipId)}>
                  <Text style={S.declineBtnText}>✕</Text>
                </Pressable>
              </View>
            ))}
          </View>
        </>
      )}

      {/* ── Liste ── */}
      <Text style={S.sectionTitle}>Mes amis ({friends.length})</Text>
      {friends.length === 0 ? (
        <View style={S.card}>
          <Text style={S.empty}>Pas encore d'amis. Cherche un pseudo ci-dessus ! 🍷</Text>
        </View>
      ) : (
        <View style={S.card}>
          {friends.map((f) => (
            <View key={f.id} style={S.row}>
              <FriendInfo friend={f} status={streakLabel(f.streak)} />
              <Pressable onPress={() => handleRemove(f)} hitSlop={8}>
                <Text style={S.remove}>Retirer</Text>
              </Pressable>
            </View>
          ))}
        </View>
      )}

      {/* ── Bloqués ── */}
      {blocked.length > 0 && (
        <>
          <Text style={S.sectionTitle}>Bloqués ({blocked.length})</Text>
          <View style={S.card}>
            {blocked.map((f) => (
              <View key={f.id} style={S.row}>
                <FriendInfo friend={f} status="Contenus masqués" />
                <Pressable
                  onPress={async () => {
                    try {
                      await unblockUser(myId, f.id);
                      await refresh();
                      onChanged();
                    } catch {
                      Alert.alert('Erreur', 'Impossible de débloquer.');
                    }
                  }}
                  hitSlop={8}
                >
                  <Text style={S.unblock}>Débloquer</Text>
                </Pressable>
              </View>
            ))}
          </View>
        </>
      )}
    </View>
  );
}

const S = StyleSheet.create({
  container: { gap: 12 },
  center: { padding: 32, alignItems: 'center' },
  searchBar: {
    flexDirection: 'row', alignItems: 'center', gap: 8,
    backgroundColor: '#fff', borderWidth: 1, borderColor: '#E8D5DB',
    borderRadius: 12, paddingHorizontal: 12, paddingVertical: 10,
  },
  searchIcon: { fontSize: 16, color: '#9E8A8F' },
  searchInput: { flex: 1, fontFamily: Fonts.body, fontSize: 14, color: '#1A0008' },
  card: {
    backgroundColor: '#fff', borderRadius: 14, borderWidth: 1,
    borderColor: '#E8D5DB', paddingHorizontal: 14, paddingVertical: 6,
  },
  sectionTitle: { fontFamily: Fonts.bodyBold, fontSize: 14, color: '#1A0008', marginTop: 4 },
  row: {
    flexDirection: 'row', alignItems: 'center', gap: 10, paddingVertical: 10,
    borderBottomWidth: 1, borderBottomColor: '#F0E4E8',
  },
  info: { flex: 1, flexDirection: 'row', alignItems: 'center', gap: 10 },
  infoText: { flex: 1 },
  name: { fontFamily: Fonts.bodyBold, fontSize: 14, color: '#1A0008' },
  metaRow: { flexDirection: 'row', alignItems: 'center', gap: 6, marginTop: 3 },
  levelPill: {
    backgroundColor: '#FBE9ED', borderRadius: 6,
    paddingHorizontal: 6, paddingVertical: 2,
  },
  levelPillText: { fontFamily: Fonts.bodyBold, fontSize: 10, color: '#8B0030' },
  xp: { fontFamily: Fonts.bodySemi, fontSize: 11, color: '#9E8A8F' },
  status: { fontFamily: Fonts.body, fontSize: 11, color: '#9E8A8F', marginTop: 3 },
  already: { fontFamily: Fonts.bodySemi, fontSize: 12, color: '#2E7D32' },
  sent: {
    fontFamily: Fonts.bodyBold, fontSize: 11, color: '#8B0030',
    backgroundColor: '#FBE9ED', borderRadius: 8, paddingHorizontal: 8, paddingVertical: 5,
  },
  addBtn: { backgroundColor: '#8B0030', borderRadius: 10, paddingVertical: 7, paddingHorizontal: 12 },
  addBtnText: { fontFamily: Fonts.bodyBold, fontSize: 12, color: '#fff' },
  acceptBtn: { backgroundColor: '#8B0030', borderRadius: 10, paddingVertical: 7, paddingHorizontal: 12 },
  acceptBtnText: { fontFamily: Fonts.bodyBold, fontSize: 12, color: '#fff' },
  declineBtn: { padding: 6 },
  declineBtnText: { fontFamily: Fonts.body, fontSize: 14, color: '#9E8A8F' },
  remove: { fontFamily: Fonts.bodySemi, fontSize: 12, color: '#C62828' },
  unblock: { fontFamily: Fonts.bodySemi, fontSize: 12, color: '#2E7D32' },
  empty: { fontFamily: Fonts.body, fontSize: 13, color: '#9E8A8F', textAlign: 'center', paddingVertical: 12, lineHeight: 20 },
});
