import { useEffect, useState } from 'react';
import {
  ActivityIndicator, Alert, Pressable, StyleSheet, Text, TextInput, View,
} from 'react-native';
import { Fonts } from '@/constants/fonts';
import {
  acceptRequest, declineRequest, fetchFriends, fetchIncomingRequests,
  fetchOutgoingIds, removeFriend, searchByUsername, sendRequest,
  type Friend,
} from '@/lib/friendsService';

// ── Mes amis : recherche, demandes, liste ───────────────────────────────────

export default function FriendsView({ myId, onChanged }: { myId: string; onChanged: () => void }) {
  const [friends, setFriends] = useState<Friend[]>([]);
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
      const [f, inc, out] = await Promise.all([
        fetchFriends(myId),
        fetchIncomingRequests(myId),
        fetchOutgoingIds(myId),
      ]);
      setFriends(f);
      setIncoming(inc);
      setOutgoingIds(out);
    } catch {
      Alert.alert('Erreur', 'Impossible de charger les amis.');
    } finally {
      setLoading(false);
    }
  }

  async function handleSend(friendId: string) {
    try {
      await sendRequest(myId, friendId);
      setOutgoingIds((prev) => [...prev, friendId]);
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

      {results.length > 0 && (
        <View style={S.card}>
          {results.map((r) => (
            <View key={r.id} style={S.row}>
              <View style={{ flex: 1 }}>
                <Text style={S.name}>@{r.username}</Text>
                <Text style={S.sub}>{r.xp ?? 0} XP</Text>
              </View>
              {friendIds.has(r.id) ? (
                <Text style={S.already}>Ami ✓</Text>
              ) : outgoingIds.includes(r.id) ? (
                <Text style={S.already}>Demandé ✓</Text>
              ) : (
                <Pressable style={S.addBtn} onPress={() => void handleSend(r.id)}>
                  <Text style={S.addBtnText}>+ Ajouter</Text>
                </Pressable>
              )}
            </View>
          ))}
        </View>
      )}

      {/* ── Demandes reçues ── */}
      {incoming.length > 0 && (
        <>
          <Text style={S.sectionTitle}>Demandes reçues ({incoming.length})</Text>
          <View style={S.card}>
            {incoming.map(({ friendshipId, from }) => (
              <View key={friendshipId} style={S.row}>
                <View style={{ flex: 1 }}>
                  <Text style={S.name}>@{from.username}</Text>
                  <Text style={S.sub}>Veut être ton ami</Text>
                </View>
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
              <View style={{ flex: 1 }}>
                <Text style={S.name}>@{f.username}</Text>
                <Text style={S.sub}>{f.xp ?? 0} XP</Text>
              </View>
              <Pressable onPress={() => handleRemove(f)} hitSlop={8}>
                <Text style={S.remove}>Retirer</Text>
              </Pressable>
            </View>
          ))}
        </View>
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
  name: { fontFamily: Fonts.bodyBold, fontSize: 14, color: '#1A0008' },
  sub: { fontFamily: Fonts.body, fontSize: 12, color: '#9E8A8F' },
  already: { fontFamily: Fonts.bodySemi, fontSize: 12, color: '#2E7D32' },
  addBtn: { backgroundColor: '#8B0030', borderRadius: 10, paddingVertical: 7, paddingHorizontal: 12 },
  addBtnText: { fontFamily: Fonts.bodyBold, fontSize: 12, color: '#fff' },
  acceptBtn: { backgroundColor: '#8B0030', borderRadius: 10, paddingVertical: 7, paddingHorizontal: 12 },
  acceptBtnText: { fontFamily: Fonts.bodyBold, fontSize: 12, color: '#fff' },
  declineBtn: { padding: 6 },
  declineBtnText: { fontFamily: Fonts.body, fontSize: 14, color: '#9E8A8F' },
  remove: { fontFamily: Fonts.bodySemi, fontSize: 12, color: '#C62828' },
  empty: { fontFamily: Fonts.body, fontSize: 13, color: '#9E8A8F', textAlign: 'center', paddingVertical: 12, lineHeight: 20 },
});
