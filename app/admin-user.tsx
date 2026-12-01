import { useCallback, useEffect, useState } from 'react';
import {
  ActivityIndicator, Alert, Image, Pressable, ScrollView, StyleSheet, Text, TextInput, View,
} from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { supabase } from '@/lib/supabase';
import { useUserStore } from '@/store/useUserStore';
import { Fonts } from '@/constants/fonts';

interface TargetProfile {
  id: string;
  username: string;
  avatar_url: string | null;
  wine_level: string | null;
  xp: number | null;
  streak: number | null;
  is_premium: boolean | null;
  is_admin: boolean | null;
  banned: boolean | null;
  restricted_until: string | null;
  created_at: string | null;
  last_login_at: string | null;
  last_activity_date: string | null;
  onboarding_completed: boolean | null;
  lessons_completed: string[] | null;
  exam_badges: Record<string, any> | null;
}

interface PostRow {
  id: string;
  type: string;
  title: string;
  body: string | null;
  metadata: Record<string, any> | null;
  created_at: string;
  is_hidden: boolean;
}

interface CommentRow {
  id: string;
  post_id: string;
  body: string;
  created_at: string;
  is_hidden: boolean;
}

export default function AdminUserScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const params = useLocalSearchParams<{ userId: string }>();
  const userId = params.userId;
  const me = useUserStore((s) => s.profile);
  const isAdmin = me?.isAdmin === true;

  const [profile, setProfile] = useState<TargetProfile | null>(null);
  const [posts, setPosts] = useState<PostRow[]>([]);
  const [comments, setComments] = useState<CommentRow[]>([]);
  const [reportsCount, setReportsCount] = useState(0);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [busy, setBusy] = useState<string | null>(null);
  const [tab, setTab] = useState<'posts' | 'comments'>('posts');

  const load = useCallback(async () => {
    if (!userId || !isAdmin) { setLoading(false); return; }
    setLoading(true);
    try {
      const [pRes, postsRes, commentsRes, reportsRes] = await Promise.all([
        supabase.from('profiles').select('*').eq('id', userId).maybeSingle(),
        supabase.from('posts').select('id, type, title, body, metadata, created_at, is_hidden').eq('user_id', userId).order('created_at', { ascending: false }).limit(50),
        supabase.from('post_comments').select('id, post_id, body, created_at, is_hidden').eq('user_id', userId).order('created_at', { ascending: false }).limit(50),
        supabase.from('reports').select('id', { count: 'exact', head: true }).eq('target_type', 'profile').eq('target_id', userId),
      ]);
      if (pRes.error) throw pRes.error;
      setProfile(pRes.data as TargetProfile);
      setPosts((postsRes.data ?? []) as PostRow[]);
      setComments((commentsRes.data ?? []) as CommentRow[]);
      setReportsCount(reportsRes.count ?? 0);
    } catch (e: any) {
      Alert.alert('Erreur', e?.message ?? 'Chargement impossible.');
    } finally {
      setLoading(false);
    }
  }, [userId, isAdmin]);

  useEffect(() => { load(); }, [load]);

  if (!isAdmin) {
    return (
      <View style={[S.container, { justifyContent: 'center', alignItems: 'center', padding: 32 }]}>
        <Text style={S.title}>Accès refusé</Text>
        <Pressable style={S.btn} onPress={() => router.back()}>
          <Text style={S.btnText}>Retour</Text>
        </Pressable>
      </View>
    );
  }

  async function applyModeration(kind: 'ban' | 'restrict' | 'unban' | 'unrestrict' | 'pardon', days?: number) {
    setBusy('mod');
    try {
      if (kind === 'ban') {
        await supabase.from('profiles').update({ banned: true, restricted_until: null }).eq('id', userId);
        setProfile((p) => (p ? { ...p, banned: true, restricted_until: null } : p));
      } else if (kind === 'unban') {
        await supabase.from('profiles').update({ banned: false }).eq('id', userId);
        setProfile((p) => (p ? { ...p, banned: false } : p));
      } else if (kind === 'restrict') {
        const until = new Date(Date.now() + (days ?? 7) * 86400000).toISOString();
        await supabase.from('profiles').update({ restricted_until: until }).eq('id', userId);
        setProfile((p) => (p ? { ...p, restricted_until: until } : p));
      } else if (kind === 'unrestrict') {
        await supabase.from('profiles').update({ restricted_until: null }).eq('id', userId);
        setProfile((p) => (p ? { ...p, restricted_until: null } : p));
      } else if (kind === 'pardon') {
        await supabase.from('profiles').update({ banned: false, restricted_until: null }).eq('id', userId);
        setProfile((p) => (p ? { ...p, banned: false, restricted_until: null } : p));
      }
      // Email à l'utilisateur (fire-and-forget)
      const emailKind = kind === 'pardon' ? 'unban' : kind;
      void supabase.functions.invoke('notify-user-moderation', {
        body: {
          user_id: userId,
          kind: emailKind,
          until: kind === 'restrict' ? new Date(Date.now() + (days ?? 7) * 86400000).toISOString() : null,
          reason: null,
        },
      }).catch(() => {});
      Alert.alert('OK', kind === 'ban' ? 'Compte banni.' : kind === 'restrict' ? `Restreint ${days} j.` : kind === 'unban' ? 'Débanni.' : kind === 'pardon' ? 'Punition annulée.' : 'Restriction levée.');
    } catch (e: any) {
      Alert.alert('Erreur', e?.message ?? 'Action impossible.');
    } finally {
      setBusy(null);
    }
  }

  function openModerationMenu() {
    const isPunished = profile?.banned || (profile?.restricted_until && new Date(profile.restricted_until) > new Date());
    const opts: any[] = [
      { text: 'Annuler', style: 'cancel' },
    ];
    // Si puni : option d'annuler la punition (ban + restriction)
    if (isPunished) {
      opts.splice(1, 0, { text: '✅ Annuler la punition', onPress: () => applyModeration('pardon') });
    }
    // Actions de punition
    if (!profile?.banned) {
      opts.push({ text: 'Bannir (définitif)', style: 'destructive', onPress: () => applyModeration('ban') });
    } else {
      opts.push({ text: 'Débannir', onPress: () => applyModeration('unban') });
    }
    if (!(profile?.restricted_until && new Date(profile.restricted_until) > new Date())) {
      opts.push({ text: 'Restreindre 7 jours', onPress: () => applyModeration('restrict', 7) });
      opts.push({ text: 'Restreindre 30 jours', onPress: () => applyModeration('restrict', 30) });
    } else {
      opts.push({ text: 'Lever la restriction', onPress: () => applyModeration('unrestrict') });
    }
    Alert.alert('Modérer ce compte', undefined, opts);
  }

  async function hidePost(id: string) {
    setBusy(id);
    try {
      await supabase.from('posts').update({ is_hidden: true }).eq('id', id);
      setPosts((prev) => prev.map((p) => (p.id === id ? { ...p, is_hidden: true } : p)));
    } catch (e: any) {
      Alert.alert('Erreur', e?.message);
    } finally {
      setBusy(null);
    }
  }

  async function deletePost(id: string) {
    Alert.alert('Supprimer ce post ?', 'Irréversible.', [
      { text: 'Annuler', style: 'cancel' },
      {
        text: 'Supprimer', style: 'destructive',
        onPress: async () => {
          setBusy(id);
          try {
            await supabase.from('posts').delete().eq('id', id);
            setPosts((prev) => prev.filter((p) => p.id !== id));
          } catch (e: any) {
            Alert.alert('Erreur', e?.message);
          } finally {
            setBusy(null);
          }
        },
      },
    ]);
  }

  async function deleteComment(id: string) {
    Alert.alert('Supprimer ce commentaire ?', 'Irréversible.', [
      { text: 'Annuler', style: 'cancel' },
      {
        text: 'Supprimer', style: 'destructive',
        onPress: async () => {
          setBusy(id);
          try {
            await supabase.from('post_comments').delete().eq('id', id);
            setComments((prev) => prev.filter((c) => c.id !== id));
          } catch (e: any) {
            Alert.alert('Erreur', e?.message);
          } finally {
            setBusy(null);
          }
        },
      },
    ]);
  }

  const q = search.trim().toLowerCase();
  const filteredPosts = q
    ? posts.filter((p) => (p.title + ' ' + (p.body ?? '')).toLowerCase().includes(q))
    : posts;
  const filteredComments = q
    ? comments.filter((c) => (c.body ?? '').toLowerCase().includes(q))
    : comments;

  return (
    <View style={S.container}>
      <View style={[S.header, { paddingTop: insets.top + 12 }]}>
        <Pressable onPress={() => router.back()} hitSlop={8}>
          <Text style={S.backBtn}>‹</Text>
        </Pressable>
        <Text style={S.headerTitle}>@{profile?.username ?? '...'}</Text>
        <Pressable onPress={load} hitSlop={8}>
          <Text style={S.backBtn}>↻</Text>
        </Pressable>
      </View>

      {loading ? (
        <View style={S.center}><ActivityIndicator color="#8B0030" /></View>
      ) : !profile ? (
        <View style={S.center}><Text style={S.sub}>Profil introuvable.</Text></View>
      ) : (
        <ScrollView style={S.scroll} contentContainerStyle={S.content}>
          {/* Résumé */}
          <View style={S.summaryCard}>
            <View style={S.summaryTop}>
              {profile.avatar_url ? (
                <Image source={{ uri: profile.avatar_url }} style={S.avatar} />
              ) : (
                <View style={[S.avatar, S.avatarPlaceholder]}>
                  <Text style={S.avatarText}>{(profile.username ?? '?').charAt(0).toUpperCase()}</Text>
                </View>
              )}
              <View style={{ flex: 1, gap: 2 }}>
                <Text style={S.username}>@{profile.username}</Text>
                <Text style={S.meta}>Niveau : {profile.wine_level ?? '—'} · XP : {profile.xp ?? 0} · Série : {profile.streak ?? 0} j</Text>
                <View style={{ flexDirection: 'row', gap: 6, flexWrap: 'wrap', marginTop: 4 }}>
                  {profile.is_premium && <View style={[S.pill, { backgroundColor: '#C0A060' }]}><Text style={S.pillText}>Premium</Text></View>}
                  {profile.is_admin && <View style={[S.pill, { backgroundColor: '#6A1B9A' }]}><Text style={S.pillText}>Admin</Text></View>}
                  {profile.banned && <View style={[S.pill, { backgroundColor: '#C62828' }]}><Text style={S.pillText}>Banni</Text></View>}
                </View>
              </View>
            </View>
            <View style={S.statsRow}>
              <View style={S.stat}><Text style={S.statVal}>{posts.length}</Text><Text style={S.statLabel}>Posts</Text></View>
              <View style={S.stat}><Text style={S.statVal}>{comments.length}</Text><Text style={S.statLabel}>Commentaires</Text></View>
              <View style={S.stat}><Text style={S.statVal}>{profile.lessons_completed?.length ?? 0}</Text><Text style={S.statLabel}>Leçons</Text></View>
              <View style={S.stat}><Text style={S.statVal}>{Object.keys(profile.exam_badges ?? {}).length}</Text><Text style={S.statLabel}>Badges</Text></View>
              <View style={S.stat}><Text style={S.statVal}>{reportsCount}</Text><Text style={S.statLabel}>Signalements reçus</Text></View>
            </View>
            <Text style={S.metaSmall}>
              Inscrit le {profile.created_at ? new Date(profile.created_at).toLocaleDateString('fr-FR') : '—'}
              {' · '}Dernière activité {profile.last_activity_date ? new Date(profile.last_activity_date).toLocaleDateString('fr-FR') : '—'}
            </Text>
            <Text style={S.metaSmall}>
              Dernière connexion {profile.last_login_at ? new Date(profile.last_login_at).toLocaleString('fr-FR', { day: '2-digit', month: '2-digit', year: 'numeric', hour: '2-digit', minute: '2-digit' }) : '—'}
              {profile.onboarding_completed === false ? ' · Onboarding non terminé' : ''}
            </Text>
            {profile.restricted_until && new Date(profile.restricted_until) > new Date() && (
              <Text style={[S.meta, { color: '#E65100' }]}>
                Restreint jusqu'au {new Date(profile.restricted_until).toLocaleDateString('fr-FR')}
              </Text>
            )}
            <Pressable
              style={[S.banBtn, profile.banned ? S.unbanBtn : S.banBtnDanger]}
              onPress={openModerationMenu}
              disabled={busy === 'mod'}
            >
              <Text style={S.banBtnText}>{profile.banned ? 'Débannir / modifier' : 'Modérer (ban / restriction)'}</Text>
            </Pressable>
          </View>

          {/* Recherche */}
          <View style={S.searchRow}>
            <Text style={S.searchIcon}>🔍</Text>
            <TextInput
            style={S.searchInput}
            placeholder="Rechercher dans ses posts / commentaires..."
            placeholderTextColor="#C8B4BB"
            value={search}
            onChangeText={setSearch}
          />
          </View>

          {/* Onglets */}
          <View style={S.tabs}>
            <Pressable style={[S.tab, tab === 'posts' && S.tabActive]} onPress={() => setTab('posts')}>
              <Text style={[S.tabLabel, tab === 'posts' && S.tabLabelActive]}>Posts ({filteredPosts.length})</Text>
            </Pressable>
            <Pressable style={[S.tab, tab === 'comments' && S.tabActive]} onPress={() => setTab('comments')}>
              <Text style={[S.tabLabel, tab === 'comments' && S.tabLabelActive]}>Commentaires ({filteredComments.length})</Text>
            </Pressable>
          </View>

          {tab === 'posts' ? (
            filteredPosts.length === 0 ? (
              <Text style={S.empty}>Aucun post.</Text>
            ) : (
              filteredPosts.map((p) => (
                <View key={p.id} style={[S.contentCard, p.is_hidden && S.hiddenCard]}>
                  <View style={S.contentHeader}>
                    <Text style={S.contentType}>{p.type}</Text>
                    <Text style={S.contentDate}>{new Date(p.created_at).toLocaleDateString('fr-FR')}</Text>
                    {p.is_hidden && <Text style={S.hiddenTag}>masqué</Text>}
                  </View>
                  <Text style={S.contentTitle}>{p.title}</Text>
                  {p.body && <Text style={S.contentBody} numberOfLines={4}>{p.body}</Text>}
                  {p.metadata?.photo_url && (
                    <Image source={{ uri: p.metadata.photo_url }} style={S.postImage} resizeMode="cover" />
                  )}
                  <View style={S.contentActions}>
                    {!p.is_hidden && (
                      <Pressable style={S.actBtn} onPress={() => hidePost(p.id)} disabled={busy === p.id}>
                        <Text style={S.actText}>Masquer</Text>
                      </Pressable>
                    )}
                    <Pressable style={[S.actBtn, S.actDanger]} onPress={() => deletePost(p.id)} disabled={busy === p.id}>
                      <Text style={S.actText}>Supprimer</Text>
                    </Pressable>
                  </View>
                </View>
              ))
            )
          ) : (
            filteredComments.length === 0 ? (
              <Text style={S.empty}>Aucun commentaire.</Text>
            ) : (
              filteredComments.map((c) => (
                <View key={c.id} style={[S.contentCard, c.is_hidden && S.hiddenCard]}>
                  <View style={S.contentHeader}>
                    <Text style={S.contentDate}>{new Date(c.created_at).toLocaleDateString('fr-FR')}</Text>
                    {c.is_hidden && <Text style={S.hiddenTag}>masqué</Text>}
                  </View>
                  <Text style={S.contentBody}>{c.body}</Text>
                  <View style={S.contentActions}>
                    <Pressable style={[S.actBtn, S.actDanger]} onPress={() => deleteComment(c.id)} disabled={busy === c.id}>
                      <Text style={S.actText}>Supprimer</Text>
                    </Pressable>
                  </View>
                </View>
              ))
            )
          )}
          <View style={{ height: 40 }} />
        </ScrollView>
      )}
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
  headerTitle: { fontFamily: Fonts.display, fontSize: 20, color: '#1A0008' },
  center: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  scroll: { flex: 1 },
  content: { paddingHorizontal: 16, gap: 12, paddingTop: 8 },
  title: { fontFamily: Fonts.display, fontSize: 24, color: '#1A0008', marginBottom: 8 },
  sub: { fontFamily: Fonts.body, fontSize: 14, color: '#9E8A8F', textAlign: 'center' },
  btn: { marginTop: 20, backgroundColor: '#8B0030', paddingHorizontal: 24, paddingVertical: 12, borderRadius: 14 },
  btnText: { fontFamily: Fonts.bodyBold, fontSize: 15, color: '#fff' },
  summaryCard: {
    backgroundColor: '#fff', borderRadius: 16, padding: 14, borderWidth: 1, borderColor: '#E8D5DB', gap: 10,
  },
  summaryTop: { flexDirection: 'row', gap: 12, alignItems: 'center' },
  avatar: { width: 56, height: 56, borderRadius: 28 },
  avatarPlaceholder: { backgroundColor: '#8B0030', alignItems: 'center', justifyContent: 'center' },
  avatarText: { fontFamily: Fonts.display, fontSize: 24, color: '#fff' },
  username: { fontFamily: Fonts.display, fontSize: 20, color: '#1A0008' },
  meta: { fontFamily: Fonts.body, fontSize: 12, color: '#9E8A8F' },
  metaSmall: { fontFamily: Fonts.body, fontSize: 11, color: '#9E8A8F' },
  pill: { paddingHorizontal: 8, paddingVertical: 2, borderRadius: 8 },
  pillText: { fontFamily: Fonts.bodyBold, fontSize: 10, color: '#fff' },
  statsRow: { flexDirection: 'row', justifyContent: 'space-around', paddingVertical: 8, borderTopWidth: 1, borderTopColor: '#F0EDE8' },
  stat: { alignItems: 'center' },
  statVal: { fontFamily: Fonts.bodyBold, fontSize: 16, color: '#1A0008' },
  statLabel: { fontFamily: Fonts.body, fontSize: 10, color: '#9E8A8F' },
  banBtn: { paddingVertical: 11, borderRadius: 12, alignItems: 'center', marginTop: 4 },
  banBtnDanger: { backgroundColor: '#FFEBEE' },
  unbanBtn: { backgroundColor: '#E8F5E9' },
  banBtnText: { fontFamily: Fonts.bodyBold, fontSize: 13, color: '#C62828' },
  searchRow: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  searchInput: {
    backgroundColor: '#fff', borderWidth: 1, borderColor: '#E8D5DB', borderRadius: 12,
    paddingHorizontal: 14, paddingVertical: 10, fontFamily: Fonts.body, fontSize: 14, color: '#1A0008',
  },
  searchIcon: { fontSize: 16 },
  tabs: { flexDirection: 'row', backgroundColor: '#fff', borderRadius: 12, borderWidth: 1, borderColor: '#E8D5DB', overflow: 'hidden' },
  tab: { flex: 1, paddingVertical: 10, alignItems: 'center' },
  tabActive: { backgroundColor: '#8B0030' },
  tabLabel: { fontFamily: Fonts.bodySemi, fontSize: 13, color: '#9E8A8F' },
  tabLabelActive: { color: '#fff', fontFamily: Fonts.bodyBold },
  empty: { fontFamily: Fonts.body, fontSize: 13, color: '#9E8A8F', textAlign: 'center', paddingVertical: 20 },
  contentCard: {
    backgroundColor: '#fff', borderRadius: 14, padding: 12, borderWidth: 1, borderColor: '#E8D5DB', gap: 4,
  },
  hiddenCard: { opacity: 0.5, borderColor: '#FFCDD2' },
  contentHeader: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  contentType: { fontFamily: Fonts.bodyBold, fontSize: 10, color: '#fff', backgroundColor: '#9E8A8F', paddingHorizontal: 6, paddingVertical: 2, borderRadius: 4 },
  contentDate: { fontFamily: Fonts.body, fontSize: 11, color: '#9E8A8F' },
  hiddenTag: { fontFamily: Fonts.bodyBold, fontSize: 10, color: '#C62828' },
  contentTitle: { fontFamily: Fonts.bodySemi, fontSize: 13, color: '#1A0008' },
  contentBody: { fontFamily: Fonts.body, fontSize: 13, color: '#1A0008', lineHeight: 18 },
  postImage: { width: '100%', height: 160, borderRadius: 10, marginTop: 6, backgroundColor: '#F0EDE8' },
  contentActions: { flexDirection: 'row', gap: 6, marginTop: 4 },
  actBtn: { paddingHorizontal: 12, paddingVertical: 6, borderRadius: 8, backgroundColor: '#F0EDE8' },
  actDanger: { backgroundColor: '#FFEBEE' },
  actText: { fontFamily: Fonts.bodySemi, fontSize: 12, color: '#1A0008' },
});