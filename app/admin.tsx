import { useCallback, useEffect, useState } from 'react';
import {
  ActivityIndicator, Alert, Pressable, ScrollView, StyleSheet, Text, TextInput, View,
} from 'react-native';
import { useRouter } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { supabase } from '@/lib/supabase';
import { useUserStore } from '@/store/useUserStore';
import { Fonts } from '@/constants/fonts';

interface Report {
  id: string;
  reporter_id: string;
  target_type: 'post' | 'comment' | 'profile';
  target_id: string;
  reason: string;
  created_at: string;
  reporter_username?: string;
  target_body?: string | null;
  target_author?: string | null;
  target_user_id?: string | null;
}

export default function AdminScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const profile = useUserStore((s) => s.profile);
  const [reports, setReports] = useState<Report[]>([]);
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState<string | null>(null);

  // Recherche de profils
  const [userQuery, setUserQuery] = useState('');
  const [userResults, setUserResults] = useState<{
    id: string; username: string; is_premium: boolean | null; banned: boolean | null;
    last_login_at: string | null; last_activity_date: string | null; created_at: string | null;
    onboarding_completed: boolean | null;
  }[]>([]);
  const [searchingUsers, setSearchingUsers] = useState(false);

  // Analytics
  const [stats, setStats] = useState<{ total: number; onboarded: number; active7d: number; active30d: number; premium: number } | null>(null);
  const [activeUsers, setActiveUsers] = useState<{
    id: string; username: string; last_login_at: string | null; last_activity_date: string | null;
    created_at: string | null; is_premium: boolean | null;
  }[]>([]);
  const [activeQuery, setActiveQuery] = useState('');
  const [loadingActive, setLoadingActive] = useState(false);

  const isAdmin = profile?.isAdmin === true;

  // Recherche de profils par pseudo
  useEffect(() => {
    const q = userQuery.trim();
    if (q.length < 2) { setUserResults([]); return; }
    setSearchingUsers(true);
    const t = setTimeout(async () => {
      try {
        const { data } = await supabase
          .from('profiles')
          .select('id, username, is_premium, banned, last_login_at, last_activity_date, created_at, onboarding_completed')
          .ilike('username', `%${q}%`)
          .limit(20);
        setUserResults((data ?? []) as any);
      } catch {
        setUserResults([]);
      } finally {
        setSearchingUsers(false);
      }
    }, 300);
    return () => clearTimeout(t);
  }, [userQuery]);

  const loadStats = useCallback(async () => {
    if (!isAdmin) return;
    try {
      const now = new Date();
      const d7 = new Date(now.getFullYear(), now.getMonth(), now.getDate() - 7).toISOString().slice(0, 10);
      const d30 = new Date(now.getFullYear(), now.getMonth(), now.getDate() - 30).toISOString().slice(0, 10);
      const [total, onboarded, active7d, active30d, premium] = await Promise.all([
        supabase.from('profiles').select('id', { count: 'exact', head: true }),
        supabase.from('profiles').select('id', { count: 'exact', head: true }).eq('onboarding_completed', true),
        supabase.from('profiles').select('id', { count: 'exact', head: true }).eq('onboarding_completed', true).gte('last_activity_date', d7),
        supabase.from('profiles').select('id', { count: 'exact', head: true }).eq('onboarding_completed', true).gte('last_activity_date', d30),
        supabase.from('profiles').select('id', { count: 'exact', head: true }).eq('is_premium', true),
      ]);
      setStats({
        total: total.count ?? 0,
        onboarded: onboarded.count ?? 0,
        active7d: active7d.count ?? 0,
        active30d: active30d.count ?? 0,
        premium: premium.count ?? 0,
      });
    } catch (_) {}
  }, [isAdmin]);

  const loadActiveUsers = useCallback(async () => {
    if (!isAdmin) return;
    setLoadingActive(true);
    try {
      const { data } = await supabase
        .from('profiles')
        .select('id, username, last_login_at, last_activity_date, created_at, is_premium')
        .eq('onboarding_completed', true)
        .order('last_activity_date', { ascending: false, nullsFirst: false })
        .limit(100);
      setActiveUsers((data ?? []) as any);
    } catch (_) {
      setActiveUsers([]);
    } finally {
      setLoadingActive(false);
    }
  }, [isAdmin]);

  const load = useCallback(async () => {
    if (!isAdmin) { setLoading(false); return; }
    setLoading(true);
    try {
      const { data, error } = await supabase
        .from('reports')
        .select('id, reporter_id, target_type, target_id, reason, created_at')
        .order('created_at', { ascending: false })
        .limit(100);
      if (error) throw error;
      const rows = (data ?? []) as Report[];

      // Résoudre reporters + contenus cibles
      const reporterIds = [...new Set(rows.map((r) => r.reporter_id))];
      const { data: profs } = await supabase
        .from('profiles')
        .select('id, username')
        .in('id', reporterIds.length ? reporterIds : ['00000000-0000-0000-0000-000000000000']);
      const profMap = new Map((profs ?? []).map((p: any) => [p.id, p.username]));

      const postIds = rows.filter((r) => r.target_type === 'post').map((r) => r.target_id);
      const commentIds = rows.filter((r) => r.target_type === 'comment').map((r) => r.target_id);

      const postMap = new Map<string, { body: string | null; user_id: string; author: string }>();
      const commentMap = new Map<string, { body: string | null; user_id: string; author: string }>();

      if (postIds.length) {
        const { data: posts } = await supabase
          .from('posts')
          .select('id, body, user_id, profiles(username)')
          .in('id', postIds);
        (posts ?? []).forEach((p: any) => {
          postMap.set(p.id, { body: p.body, user_id: p.user_id, author: p.profiles?.username ?? '?' });
        });
      }
      if (commentIds.length) {
        const { data: comments } = await supabase
          .from('post_comments')
          .select('id, body, user_id, profiles(username)')
          .in('id', commentIds);
        (comments ?? []).forEach((c: any) => {
          commentMap.set(c.id, { body: c.body, user_id: c.user_id, author: c.profiles?.username ?? '?' });
        });
      }

      const enriched = rows.map((r) => {
        if (r.target_type === 'post') {
          const p = postMap.get(r.target_id);
          return { ...r, reporter_username: profMap.get(r.reporter_id) ?? '?', target_body: p?.body ?? '(supprimé)', target_author: p?.author, target_user_id: p?.user_id };
        }
        if (r.target_type === 'comment') {
          const c = commentMap.get(r.target_id);
          return { ...r, reporter_username: profMap.get(r.reporter_id) ?? '?', target_body: c?.body ?? '(supprimé)', target_author: c?.author, target_user_id: c?.user_id };
        }
        return { ...r, reporter_username: profMap.get(r.reporter_id) ?? '?' };
      });

      setReports(enriched);
    } catch (e: any) {
      Alert.alert('Erreur', e?.message ?? 'Chargement impossible.');
    } finally {
      setLoading(false);
    }
  }, [isAdmin]);

  useEffect(() => { load(); loadStats(); loadActiveUsers(); }, [load, loadStats, loadActiveUsers]);

  async function hideContent(r: Report) {
    setBusy(r.id);
    try {
      if (r.target_type === 'post') {
        await supabase.from('posts').update({ is_hidden: true }).eq('id', r.target_id);
      } else if (r.target_type === 'comment') {
        await supabase.from('post_comments').update({ is_hidden: true }).eq('id', r.target_id);
      }
      await load();
    } catch (e: any) {
      Alert.alert('Erreur', e?.message ?? 'Action impossible.');
    } finally {
      setBusy(null);
    }
  }

  async function deleteContent(r: Report) {
    Alert.alert('Supprimer ?', 'Action irréversible.', [
      { text: 'Annuler', style: 'cancel' },
      {
        text: 'Supprimer', style: 'destructive',
        onPress: async () => {
          setBusy(r.id);
          try {
            if (r.target_type === 'post') {
              await supabase.from('posts').delete().eq('id', r.target_id);
            } else if (r.target_type === 'comment') {
              await supabase.from('post_comments').delete().eq('id', r.target_id);
            }
            await supabase.from('reports').delete().eq('id', r.id);
            await load();
          } catch (e: any) {
            Alert.alert('Erreur', e?.message ?? 'Suppression impossible.');
          } finally {
            setBusy(null);
          }
        },
      },
    ]);
  }

  async function banUser(userId: string | null | undefined) {
    if (!userId) return;
    Alert.alert('Bannir ce compte ?', 'Le compte ne pourra plus publier.', [
      { text: 'Annuler', style: 'cancel' },
      {
        text: 'Bannir', style: 'destructive',
        onPress: async () => {
          setBusy(userId);
          try {
            await supabase.from('profiles').update({ banned: true }).eq('id', userId);
            Alert.alert('Banni', 'Le compte a été banni.');
          } catch (e: any) {
            Alert.alert('Erreur', e?.message ?? 'Bannissement impossible.');
          } finally {
            setBusy(null);
          }
        },
      },
    ]);
  }

  async function dismissReport(id: string) {
    setBusy(id);
    try {
      await supabase.from('reports').delete().eq('id', id);
      await load();
    } catch (e: any) {
      Alert.alert('Erreur', e?.message ?? 'Impossible.');
    } finally {
      setBusy(null);
    }
  }

  if (!isAdmin) {
    return (
      <View style={[S.container, { justifyContent: 'center', alignItems: 'center', padding: 32 }]}>
        <Text style={S.title}>Accès refusé</Text>
        <Text style={S.sub}>Cette page est réservée aux administrateurs.</Text>
        <Pressable style={S.btn} onPress={() => router.back()}>
          <Text style={S.btnText}>Retour</Text>
        </Pressable>
      </View>
    );
  }

  const fmtDate = (value: string | null | undefined) => {
    if (!value) return '—';
    const d = new Date(value);
    if (Number.isNaN(d.getTime())) return '—';
    return d.toLocaleDateString('fr-FR', { day: '2-digit', month: '2-digit', year: 'numeric' });
  };
  const fmtDateTime = (value: string | null | undefined) => {
    if (!value) return '—';
    const d = new Date(value);
    if (Number.isNaN(d.getTime())) return '—';
    return d.toLocaleString('fr-FR', { day: '2-digit', month: '2-digit', hour: '2-digit', minute: '2-digit' });
  };

  const filteredActiveUsers = activeQuery.trim().length >= 1
    ? activeUsers.filter((u) => (u.username ?? '').toLowerCase().includes(activeQuery.trim().toLowerCase()))
    : activeUsers;

  return (
    <View style={S.container}>
      <View style={[S.header, { paddingTop: insets.top + 12 }]}>
        <Pressable onPress={() => router.back()} hitSlop={8}>
          <Text style={S.backBtn}>‹</Text>
        </Pressable>
        <Text style={S.headerTitle}>Admin</Text>
        <Pressable onPress={() => { load(); loadStats(); loadActiveUsers(); }} hitSlop={8}>
          <Text style={S.backBtn}>↻</Text>
        </Pressable>
      </View>

      <ScrollView style={S.scroll} contentContainerStyle={S.content} keyboardShouldPersistTaps="handled">
        {/* Stats */}
        <View style={S.sectionCard}>
          <Text style={S.sectionTitle}>Vue d'ensemble</Text>
          {stats ? (
            <View style={S.statsGrid}>
              {[
                { label: 'Inscrits', value: stats.total },
                { label: 'Onboarding fini', value: stats.onboarded },
                { label: 'Actifs 7j', value: stats.active7d },
                { label: 'Actifs 30j', value: stats.active30d },
                { label: 'Premium', value: stats.premium },
              ].map((item) => (
                <View key={item.label} style={S.statBox}>
                  <Text style={S.statVal}>{item.value}</Text>
                  <Text style={S.statLabel}>{item.label}</Text>
                </View>
              ))}
            </View>
          ) : (
            <ActivityIndicator color="#8B0030" />
          )}
        </View>

        {/* Recherche de profils */}
        <View style={S.sectionCard}>
          <Text style={S.sectionTitle}>Rechercher un profil</Text>
          <TextInput
            style={S.searchInput}
            placeholder="Pseudo..."
            placeholderTextColor="#C8B4BB"
            value={userQuery}
            onChangeText={setUserQuery}
            autoCapitalize="none"
          />
          {searchingUsers && <ActivityIndicator size="small" color="#8B0030" style={{ marginTop: 6 }} />}
          {userResults.length > 0 && (
            <View style={S.searchResults}>
              {userResults.map((u) => (
                <Pressable
                  key={u.id}
                  style={S.searchResultRow}
                  onPress={() => router.push({ pathname: '/admin-user', params: { userId: u.id } } as any)}
                >
                  <View style={{ flex: 1, gap: 2 }}>
                    <Text style={S.searchResultName}>@{u.username}</Text>
                    <Text style={S.userMeta}>
                      Dernière activité {fmtDate(u.last_activity_date)} · Connexion {fmtDateTime(u.last_login_at)}
                    </Text>
                  </View>
                  <View style={{ gap: 4, alignItems: 'flex-end' }}>
                    <View style={{ flexDirection: 'row', gap: 4 }}>
                      {u.is_premium && <View style={[S.pill, { backgroundColor: '#C0A060' }]}><Text style={S.pillText}>Premium</Text></View>}
                      {u.banned && <View style={[S.pill, { backgroundColor: '#C62828' }]}><Text style={S.pillText}>Banni</Text></View>}
                    </View>
                    {!u.onboarding_completed && <Text style={S.userMetaSmall}>Onboarding non terminé</Text>}
                  </View>
                  <Text style={S.searchArrow}>›</Text>
                </Pressable>
              ))}
            </View>
          )}
        </View>

        {/* Utilisateurs actifs */}
        <View style={S.sectionCard}>
          <View style={S.sectionRow}>
            <Text style={S.sectionTitle}>Utilisateurs actifs ({filteredActiveUsers.length})</Text>
            {loadingActive && <ActivityIndicator size="small" color="#8B0030" />}
          </View>
          <Text style={S.sectionHint}>Comptes ayant terminé l'onboarding, triés par dernière activité.</Text>
          <TextInput
            style={S.searchInput}
            placeholder="Filtrer par pseudo..."
            placeholderTextColor="#C8B4BB"
            value={activeQuery}
            onChangeText={setActiveQuery}
            autoCapitalize="none"
          />
          <View style={S.searchResults}>
            {filteredActiveUsers.slice(0, 50).map((u) => (
              <Pressable
                key={u.id}
                style={S.searchResultRow}
                onPress={() => router.push({ pathname: '/admin-user', params: { userId: u.id } } as any)}
              >
                <View style={{ flex: 1, gap: 2 }}>
                  <Text style={S.searchResultName}>@{u.username || '—'}</Text>
                  <Text style={S.userMeta}>
                    Actif {fmtDate(u.last_activity_date)} · Connexion {fmtDateTime(u.last_login_at)}
                  </Text>
                </View>
                {u.is_premium && <View style={[S.pill, { backgroundColor: '#C0A060' }]}><Text style={S.pillText}>Premium</Text></View>}
                <Text style={S.searchArrow}>›</Text>
              </Pressable>
            ))}
            {filteredActiveUsers.length === 0 && !loadingActive && (
              <Text style={S.sub}>Aucun utilisateur actif trouvé.</Text>
            )}
          </View>
        </View>

        {/* Signalements */}
        <View style={S.sectionCard}>
          <Text style={S.sectionTitle}>Signalements ({reports.length})</Text>
          {loading ? (
            <View style={S.center}><ActivityIndicator color="#8B0030" /></View>
          ) : reports.length === 0 ? (
            <Text style={S.sub}>Aucun signalement. 🎉</Text>
          ) : (
            reports.map((r) => (
              <View key={r.id} style={S.card}>
                <View style={S.cardHeader}>
                  <Text style={S.cardType}>{r.target_type.toUpperCase()}</Text>
                  <Text style={S.cardReason}>{r.reason}</Text>
                </View>
                <Text style={S.cardMeta}>
                  Signalé par @{r.reporter_username} · {new Date(r.created_at).toLocaleDateString('fr-FR')}
                </Text>
                {r.target_body != null && (
                  <View style={S.contentBox}>
                    <Text style={S.contentAuthor}>@{r.target_author}</Text>
                    <Text style={S.contentBody}>{r.target_body}</Text>
                  </View>
                )}
                {r.target_user_id && (
                  <Pressable style={S.viewProfileBtn} onPress={() => router.push({ pathname: '/admin-user', params: { userId: r.target_user_id } } as any)}>
                    <Text style={S.viewProfileText}>👁️ Voir le profil complet de @{r.target_author}</Text>
                  </Pressable>
                )}
                <View style={S.actions}>
                  <Pressable style={[S.actBtn, S.actWarn]} onPress={() => hideContent(r)} disabled={busy === r.id}>
                    <Text style={S.actText}>Masquer</Text>
                  </Pressable>
                  <Pressable style={[S.actBtn, S.actDanger]} onPress={() => deleteContent(r)} disabled={busy === r.id}>
                    <Text style={S.actText}>Supprimer</Text>
                  </Pressable>
                  {r.target_user_id && (
                    <Pressable style={[S.actBtn, S.actBan]} onPress={() => banUser(r.target_user_id)} disabled={busy === r.target_user_id}>
                      <Text style={S.actText}>Bannir</Text>
                    </Pressable>
                  )}
                  <Pressable style={[S.actBtn, S.actNeutral]} onPress={() => dismissReport(r.id)} disabled={busy === r.id}>
                    <Text style={S.actText}>Ignorer</Text>
                  </Pressable>
                </View>
              </View>
            ))
          )}
        </View>

        <View style={{ height: 40 }} />
      </ScrollView>
    </View>
  );
}

const S = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#FBF7F4' },
  header: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between',
    paddingHorizontal: 20, paddingBottom: 12,
  },
  backBtn: { fontFamily: Fonts.bodyBold, fontSize: 28, color: '#8B0030', width: 24 },
  headerTitle: { fontFamily: Fonts.display, fontSize: 22, color: '#1A0008' },
  center: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  scroll: { flex: 1 },
  content: { paddingHorizontal: 16, gap: 12, paddingTop: 8 },
  title: { fontFamily: Fonts.display, fontSize: 24, color: '#1A0008', marginBottom: 8 },
  sub: { fontFamily: Fonts.body, fontSize: 14, color: '#9E8A8F', textAlign: 'center' },
  btn: { marginTop: 20, backgroundColor: '#8B0030', paddingHorizontal: 24, paddingVertical: 12, borderRadius: 14 },
  btnText: { fontFamily: Fonts.bodyBold, fontSize: 15, color: '#fff' },
  card: {
    backgroundColor: '#fff', borderRadius: 16, padding: 14,
    borderWidth: 1, borderColor: '#E8D5DB', gap: 8,
  },
  cardHeader: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  cardType: { fontFamily: Fonts.bodyBold, fontSize: 11, color: '#fff', backgroundColor: '#8B0030', paddingHorizontal: 8, paddingVertical: 2, borderRadius: 6 },
  cardReason: { fontFamily: Fonts.bodySemi, fontSize: 13, color: '#1A0008' },
  cardMeta: { fontFamily: Fonts.body, fontSize: 12, color: '#9E8A8F' },
  contentBox: { backgroundColor: '#FBF7F4', borderRadius: 10, padding: 10, gap: 2 },
  contentAuthor: { fontFamily: Fonts.bodySemi, fontSize: 12, color: '#8B0030' },
  contentBody: { fontFamily: Fonts.body, fontSize: 13, color: '#1A0008', lineHeight: 18 },
  actions: { flexDirection: 'row', flexWrap: 'wrap', gap: 6, marginTop: 4 },
  actBtn: { paddingHorizontal: 12, paddingVertical: 7, borderRadius: 10 },
  actWarn: { backgroundColor: '#FFF3E0' },
  actDanger: { backgroundColor: '#FFEBEE' },
  actBan: { backgroundColor: '#F3E5F5' },
  actNeutral: { backgroundColor: '#F0EDE8' },
  actText: { fontFamily: Fonts.bodySemi, fontSize: 12, color: '#1A0008' },
  viewProfileBtn: { paddingVertical: 6, paddingHorizontal: 10, borderRadius: 8, backgroundColor: '#E3F2FD', alignSelf: 'flex-start' },
  viewProfileText: { fontFamily: Fonts.bodySemi, fontSize: 12, color: '#1565C0' },
  searchSection: { paddingHorizontal: 16, paddingTop: 8, paddingBottom: 4, gap: 6 },
  searchLabel: { fontFamily: Fonts.bodySemi, fontSize: 12, color: '#9E8A8F', textTransform: 'uppercase', letterSpacing: 0.6 },
  searchInput: {
    backgroundColor: '#fff', borderWidth: 1, borderColor: '#E8D5DB', borderRadius: 12,
    paddingHorizontal: 14, paddingVertical: 10, fontFamily: Fonts.body, fontSize: 14, color: '#1A0008',
  },
  searchResults: { backgroundColor: '#fff', borderRadius: 12, borderWidth: 1, borderColor: '#E8D5DB', overflow: 'hidden' },
  searchResultRow: {
    flexDirection: 'row', alignItems: 'center', gap: 8, paddingHorizontal: 12, paddingVertical: 10,
    borderBottomWidth: 1, borderBottomColor: '#F0EDE8',
  },
  searchResultName: { fontFamily: Fonts.bodyBold, fontSize: 14, color: '#1A0008' },
  searchArrow: { fontFamily: Fonts.bodyBold, fontSize: 20, color: '#C8B4BB' },
  pill: { paddingHorizontal: 6, paddingVertical: 1, borderRadius: 6 },
  pillText: { fontFamily: Fonts.bodyBold, fontSize: 9, color: '#fff' },
  sectionCard: {
    backgroundColor: '#fff', borderRadius: 16, padding: 14,
    borderWidth: 1, borderColor: '#E8D5DB', gap: 10,
  },
  sectionTitle: { fontFamily: Fonts.bodyBold, fontSize: 15, color: '#1A0008' },
  sectionRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 8 },
  sectionHint: { fontFamily: Fonts.body, fontSize: 12, color: '#9E8A8F', marginTop: -4 },
  statsGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  statBox: {
    minWidth: 92, flexGrow: 1, backgroundColor: '#FBF7F4', borderRadius: 12,
    paddingVertical: 10, paddingHorizontal: 8, alignItems: 'center', gap: 2,
  },
  statVal: { fontFamily: Fonts.bodyBold, fontSize: 20, color: '#8B0030' },
  statLabel: { fontFamily: Fonts.body, fontSize: 11, color: '#9E8A8F', textAlign: 'center' },
  userMeta: { fontFamily: Fonts.body, fontSize: 11, color: '#9E8A8F' },
  userMetaSmall: { fontFamily: Fonts.body, fontSize: 10, color: '#C8B4BB' },
});