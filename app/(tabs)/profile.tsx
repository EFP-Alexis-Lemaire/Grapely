import { useCallback, useEffect, useState } from 'react';
import {
  ActivityIndicator, Alert, Image, Linking, Pressable,
  Platform, ScrollView, StyleSheet, Text, TextInput, View,
} from 'react-native';
import { useFocusEffect, useRouter } from 'expo-router';
import * as WebBrowser from 'expo-web-browser';
import * as ExpoLinking from 'expo-linking';
import Svg, { Path } from 'react-native-svg';
import { supabase } from '@/lib/supabase';
import { getChatJson } from '@/lib/aiService';
import { useUserStore } from '@/store/useUserStore';
import { LESSONS } from '@/data/lessons';
import Avatar from '@/components/Avatar';
import Mascot from '@/components/Mascot';
import {
  BellIcon, ChatIcon, DocIcon, FlameIcon, GlassIcon, LockIcon, LogoutIcon, RefreshIcon,
} from '@/components/UiIcons';
import HamburgerMenu, { type MenuView } from '@/components/social/HamburgerMenu';
import FriendsView from '@/components/social/FriendsView';
import Composer from '@/components/social/Composer';
import FeedPostCard from '@/components/social/FeedPostCard';
import StatsView from '@/components/social/StatsView';
import FavoritesView from '@/components/social/FavoritesView';
import { fetchFeed, type FeedPost } from '@/lib/feedService';
import { fetchFriends, fetchIncomingRequests, type Friend } from '@/lib/friendsService';
import { EVENT_LESSONS, formatEventDate, getActiveEvents } from '@/data/events';
import { Fonts } from '@/constants/fonts';

// ── Types ─────────────────────────────────────────────────────────────────────
interface CaveEntry {
  id: string;
  wine_name: string | null;
  photo_url: string | null;
  stars: number | null;
  ai_feedback: string | null;
  course_id: string;
  created_at: string;
  eye_notes: string | null;
  nose_notes: string | null;
  mouth_notes: string | null;
  wine_color: 'rouge' | 'blanc' | 'rosé' | 'bulles' | 'autre' | null;
  wine_region: string | null;
  quantity: number;
  drink_before: string | null;
  comment: string | null;
}

interface TastingHistoryEntry {
  id: string;
  course_id: string;
  status: string;
  created_at: string;
  bottles: { wine_name: string | null; stars: number | null; comment: string | null }[];
}

const LEVEL_LABELS: Record<string, string> = {
  debutant: 'Débutant', amateur: 'Amateur', passionne: 'Passionné', expert: 'Expert',
};
const COURSE_LABELS: Record<string, string> = {
  bases: 'Les bases', bourgogne: 'Bourgogne', bordeaux: 'Bordeaux',
  champagne: 'Champagne', alsace: 'Alsace', rhone: 'Rhône', manual: 'Ajouté manuellement',
};
const COURSE_COLORS: Record<string, string> = {
  bases: '#6B4C9A', bourgogne: '#8B0030', bordeaux: '#7B3F00',
  champagne: '#B8960C', alsace: '#2E7D32', rhone: '#C44B00',
};
const COLOR_BG: Record<string, string> = {
  rouge: '#8B0030', blanc: '#D4C99A', rosé: '#E8A0A0', bulles: '#C8D8F0',
};

const EMPTY_FORM = {
  wine_name: '', stars: 0, eye_notes: '', nose_notes: '', mouth_notes: '', overall_notes: '',
  wine_color: '' as '' | 'rouge' | 'blanc' | 'rosé' | 'bulles' | 'autre',
  wine_region: '', quantity: 1, drink_before: '', comment: '', photoUri: '', photoB64: '',
};

interface WineAutoFill {
  wine_name: string | null;
  wine_region: string | null;
  wine_color: '' | 'rouge' | 'blanc' | 'rosé' | 'bulles' | 'autre';
  drink_before: string | null;
}

async function identifyWineForCave(opts: { photoB64?: string; wineName?: string }): Promise<WineAutoFill> {
  const info = opts.photoB64
    ? 'Voici la photo d\'une bouteille de vin.'
    : `Nom saisi par l'utilisateur : "${opts.wineName}".`;

  const prompt = `Tu es un sommelier expert. ${info}
Identifie ce vin et complète sa fiche.
Réponds UNIQUEMENT en JSON avec cette structure :
{"wine_name":"Nom complet (domaine + appellation), sans millésime inventé. null si impossible","wine_region":"Région / appellation d'origine","wine_color":"une de ces valeurs : rouge | blanc | rosé | bulles | autre","drink_before":"année à partir de laquelle le vin n'est plus bon (consommation optimale), au format AAAA. null si inconnu"}
Règles :
- Donne le nom le plus probable même si l'étiquette est partiellement lisible.
- wine_color et wine_region sont déduits de l'étiquette ou du nom.
- drink_before : un vin récent se boit plutôt jeune. null si tu ne peux pas l'estimer.`;

  const userContent: any = opts.photoB64
    ? [
        { type: 'text', text: prompt },
        { type: 'image_url', image_url: { url: `data:image/jpeg;base64,${opts.photoB64}`, detail: 'auto' } },
      ]
    : prompt;

  const parsed = await getChatJson<any>({
    messages: [{ role: 'user', content: userContent }],
    max_tokens: 300,
    temperature: 0.2,
    response_format: { type: 'json_object' },
  });

  const colorRaw = String(parsed.wine_color ?? '').toLowerCase();
  const colorMap: Record<string, WineAutoFill['wine_color']> = {
    rouge: 'rouge', red: 'rouge', blanc: 'blanc', white: 'blanc',
    rosé: 'rosé', rose: 'rosé', bulles: 'bulles', champagne: 'bulles',
    effervescent: 'bulles', sparkling: 'bulles',
  };
  const wine_color = colorMap[colorRaw] ?? (colorRaw ? 'autre' : '');

  const db = parsed.drink_before ? String(parsed.drink_before).replace(/\D/g, '').slice(0, 4) : '';
  const drink_before = db.length === 4 ? db : null;

  return {
    wine_name: typeof parsed.wine_name === 'string' && parsed.wine_name.trim() ? parsed.wine_name.trim() : null,
    wine_region: typeof parsed.wine_region === 'string' && parsed.wine_region.trim() ? parsed.wine_region.trim() : null,
    wine_color,
    drink_before,
  };
}

// ── Composant principal ───────────────────────────────────────────────────────
export default function ProfileScreen() {
  const router = useRouter();
  const profile = useUserStore(s => s.profile);
  const logout = useUserStore(s => s.logout);
  const updateProfile = useUserStore(s => s.updateProfile);

  const [cave, setCave] = useState<CaveEntry[]>([]);
  const [loadingCave, setLoadingCave] = useState(true);
  const [tastingHistory, setTastingHistory] = useState<TastingHistoryEntry[]>([]);
  const [loadingTastings, setLoadingTastings] = useState(true);
  const [activeView, setActiveView] = useState<MenuView>('feed');
  const [showModal, setShowModal] = useState(false);
  const [editingEntry, setEditingEntry] = useState<CaveEntry | null>(null);
  const [sortBy, setSortBy] = useState<'date' | 'stars' | 'region'>('date');
  const [filterColor, setFilterColor] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [form, setForm] = useState({ ...EMPTY_FORM });
  const [formLoading, setFormLoading] = useState(false);
  const [manageLoading, setManageLoading] = useState(false);
  const [aiLoading, setAILoading] = useState(false);
  const [menuVisible, setMenuVisible] = useState(false);

  // ── Social : feed + amis ──────────────────────────────────────────────────
  const [posts, setPosts] = useState<FeedPost[]>([]);
  const [feedLoading, setFeedLoading] = useState(true);
  const [friends, setFriends] = useState<Friend[]>([]);
  const [incomingCount, setIncomingCount] = useState(0);
  const highlightPostId = useUserStore((s) => s.highlightPostId);
  const [highlightedId, setHighlightedId] = useState<string | null>(null);

  useFocusEffect(useCallback(() => {
    // Toujours retomber sur le feed en ouvrant l'onglet (pas le dernier onglet)
    setActiveView('feed');
    loadCave(); loadTastingHistory(); loadFeed(); loadSocial();
  }, [profile?.id]));

  // Deep link notification : mettre en avant le post visé (1 fois)
  useEffect(() => {
    if (highlightPostId && posts.some((p) => p.id === highlightPostId)) {
      setHighlightedId(highlightPostId);
      useUserStore.getState().setHighlightPostId(null);
      const t = setTimeout(() => setHighlightedId(null), 8000);
      return () => clearTimeout(t);
    }
  }, [highlightPostId, posts]);

  async function loadFeed() {
    try {
      setPosts(await fetchFeed());
    } catch (err) { console.error('loadFeed:', err); }
    finally { setFeedLoading(false); }
  }

  async function loadSocial() {
    if (!profile?.id) return;
    try {
      const [f, inc] = await Promise.all([
        fetchFriends(profile.id),
        fetchIncomingRequests(profile.id),
      ]);
      setFriends(f);
      setIncomingCount(inc.length);
    } catch (err) { console.error('loadSocial:', err); }
  }

  // ── Cave ──────────────────────────────────────────────────────────────────
  async function loadCave() {
    if (!profile?.id) return;
    setLoadingCave(true);
    try {
      const { data } = await supabase
        .from('tasting_bottles')
        .select(`id, wine_name, photo_url, stars, ai_feedback, eye_notes, nose_notes, mouth_notes, wine_color, wine_region, quantity, drink_before, comment, created_at, tasting_sessions!inner(course_id, user_id)`)
        .eq('tasting_sessions.user_id', profile.id)
        .eq('tasting_sessions.course_id', 'manual')
        .not('wine_name', 'is', null)
        .order('created_at', { ascending: false });
      setCave((data ?? []).map((row: any) => ({
        id: row.id, wine_name: row.wine_name, photo_url: row.photo_url, stars: row.stars,
        ai_feedback: row.ai_feedback, course_id: row.tasting_sessions?.course_id ?? 'manual',
        created_at: row.created_at, eye_notes: row.eye_notes, nose_notes: row.nose_notes,
        mouth_notes: row.mouth_notes, wine_color: row.wine_color, wine_region: row.wine_region,
        quantity: row.quantity ?? 1, drink_before: row.drink_before, comment: row.comment,
      })));
    } catch (err) { console.error('loadCave:', err); }
    finally { setLoadingCave(false); }
  }

  async function loadTastingHistory() {
    if (!profile?.id) return;
    setLoadingTastings(true);
    try {
      const { data: sessions, error } = await supabase
        .from('tasting_sessions')
        .select('id, course_id, status, created_at')
        .eq('user_id', profile.id)
        .order('created_at', { ascending: false });
      if (error) throw error;

      const guided = (sessions ?? []).filter((s: any) => (s.course_id ?? '') !== 'manual');
      const ids = guided.map((s: any) => s.id);
      let bottlesBySession: Record<string, { wine_name: string | null; stars: number | null; comment: string | null }[]> = {};
      if (ids.length > 0) {
        const { data: bottles } = await supabase
          .from('tasting_bottles')
          .select('session_id, wine_name, stars, comment')
          .in('session_id', ids);
        bottlesBySession = (bottles ?? []).reduce((acc: any, b: any) => {
          (acc[b.session_id] ??= []).push({ wine_name: b.wine_name, stars: b.stars, comment: b.comment ?? null });
          return acc;
        }, {});
      }

      setTastingHistory(guided
        .map((row: any) => ({
          id: row.id,
          course_id: row.course_id,
          status: row.status,
          created_at: row.created_at,
          bottles: bottlesBySession[row.id] ?? [],
        }))
        .filter((r: any) => r.status === 'completed' || r.bottles.length > 0));
    } catch (err: any) {
      console.error('loadTastingHistory:', err);
    }
    finally { setLoadingTastings(false); }
  }

  function openAdd() {
    setForm({ ...EMPTY_FORM });
    setEditingEntry(null);
    setShowModal(true);
  }

  function openEdit(entry: CaveEntry) {
    setForm({
      wine_name: entry.wine_name ?? '', stars: entry.stars ?? 0,
      eye_notes: entry.eye_notes ?? '', nose_notes: entry.nose_notes ?? '',
      mouth_notes: entry.mouth_notes ?? '', overall_notes: '',
      wine_color: (entry.wine_color ?? '') as any,
      wine_region: entry.wine_region ?? '',
      quantity: entry.quantity ?? 1,
      drink_before: entry.drink_before?.slice(0, 4) ?? '',
      comment: entry.comment ?? '',
      photoUri: entry.photo_url ?? '', photoB64: '',
    });
    setEditingEntry(entry);
    setShowModal(true);
  }

  async function uploadPhoto(userId: string): Promise<string | null> {
    if (!form.photoB64) return editingEntry?.photo_url ?? null;
    const path = `${userId}/cave_${Date.now()}.jpg`;
    const binary = atob(form.photoB64);
    const bytes = new Uint8Array(binary.length);
    for (let i = 0; i < binary.length; i++) bytes[i] = binary.charCodeAt(i);
    const { error } = await supabase.storage
      .from('tasting-photos').upload(path, bytes, { upsert: true, contentType: 'image/jpeg' });
    if (error) return null;
    const { data: { publicUrl } } = supabase.storage.from('tasting-photos').getPublicUrl(path);
    return `${publicUrl}?t=${Date.now()}`;
  }

  async function handleSave() {
    if (!profile?.id || !form.wine_name.trim()) return;
    setFormLoading(true);
    try {
      const photoUrl = await uploadPhoto(profile.id);
      const payload = {
        wine_name: form.wine_name.trim(), photo_url: photoUrl,
        stars: form.stars || null, wine_color: form.wine_color || null,
        wine_region: form.wine_region.trim() || null, quantity: form.quantity,
        drink_before: form.drink_before ? `${form.drink_before}-01-01` : null,
        comment: form.comment.trim() || null,
        eye_notes: form.eye_notes.trim() || null,
        nose_notes: form.nose_notes.trim() || null,
        mouth_notes: form.mouth_notes.trim() || null,
      };

      if (editingEntry) {
        const { error } = await supabase.from('tasting_bottles').update(payload).eq('id', editingEntry.id);
        if (error) throw error;
      } else {
        const { data: sess, error: se } = await supabase
          .from('tasting_sessions')
          .insert({ user_id: profile.id, course_id: 'manual', bottle_count: 1, status: 'completed' })
          .select('id').single();
        if (se) throw se;
        const { error: be } = await supabase.from('tasting_bottles').insert({
          ...payload, session_id: sess.id, user_id: profile.id,
          position: 1, overall_notes: form.overall_notes.trim() || null,
        });
        if (be) throw be;
      }

      await loadCave();
      setShowModal(false);
      setEditingEntry(null);
      setForm({ ...EMPTY_FORM });
    } catch (err: any) {
      Alert.alert('Erreur', err.message ?? 'Impossible de sauvegarder.');
    } finally { setFormLoading(false); }
  }

  // ── IA : compléter automatiquement ─────────────────────────────────────────
  async function handleAIFill() {
    if (!profile?.id) return;
    if (!isPremium) {
      router.push('/premium' as any);
      return;
    }
    if (!form.photoB64 && !form.wine_name.trim()) {
      Alert.alert('Infos manquantes', 'Ajoute une photo ou saisis un début de nom pour que l\'IA identifie le vin.');
      return;
    }
    setAILoading(true);
    try {
      const result = await identifyWineForCave({
        photoB64: form.photoB64 || undefined,
        wineName: form.wine_name.trim(),
      });
      setForm(f => ({
        ...f,
        wine_name: result.wine_name ?? f.wine_name,
        wine_region: result.wine_region ?? f.wine_region,
        wine_color: result.wine_color || f.wine_color,
        drink_before: result.drink_before ?? f.drink_before,
      }));
    } catch (err: any) {
      Alert.alert('Impossible d\'identifier le vin', err?.message ?? 'Réessaie dans un instant.');
    } finally {
      setAILoading(false);
    }
  }

  async function handleDeleteWine(entry: CaveEntry) {
    Alert.alert('Supprimer', `Supprimer "${entry.wine_name}" de la cave ?`, [
      { text: 'Annuler', style: 'cancel' },
      { text: 'Supprimer', style: 'destructive', onPress: async () => {
        await supabase.from('tasting_bottles').delete().eq('id', entry.id);
        await loadCave();
      }},
    ]);
  }

  // ── Abonnement ────────────────────────────────────────────────────────────
  async function handleManageSubscription() {
    if (!profile?.id) return;
    if (Platform.OS === 'ios') {
      Alert.alert(
        'Abonnement App Store',
        'La gestion des abonnements iOS passera par l\'App Store des que les achats integres seront configures.',
      );
      return;
    }

    setManageLoading(true);
    try {
      const SUPABASE_URL = process.env.EXPO_PUBLIC_SUPABASE_URL!;
      const SUPABASE_ANON = process.env.EXPO_PUBLIC_SUPABASE_ANON_KEY!;
      const returnUrl = ExpoLinking.createURL('profile');

      const resp = await fetch(`${SUPABASE_URL}/functions/v1/customer-portal`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${SUPABASE_ANON}` },
        body: JSON.stringify({
          userId: profile.id,
          email: profile.email,
          returnUrl,
        }),
      });
      const data = await resp.json();
      if (!data.url) {
        throw new Error(data.error ?? 'URL du portail Stripe manquante');
      }

      await WebBrowser.openAuthSessionAsync(data.url, returnUrl);
    } catch (err: any) {
      const support = process.env.EXPO_PUBLIC_SUPPORT_EMAIL ?? 'support@grapely.app';
      Alert.alert(
        'Impossible d\'ouvrir le portail',
        err?.message ?? 'La gestion d\'abonnement Stripe n\'a pas pu s\'ouvrir.',
        [
          {
            text: 'Contacter le support',
            onPress: () => Linking.openURL(
              `mailto:${support}?subject=${encodeURIComponent('Gestion abonnement Premium')}`,
            ),
          },
          { text: 'OK' },
        ],
      );
    } finally {
      setManageLoading(false);
    }
  }

  // ── Reset progression ─────────────────────────────────────────────────────
  async function handleResetProgress() {
    Alert.alert('⚠️ Réinitialiser', 'XP, leçons, dégustations et examens seront effacés. Irréversible.', [
      { text: 'Annuler', style: 'cancel' },
      { text: 'Tout effacer', style: 'destructive', onPress: async () => {
        if (!profile?.id) return;
        try {
          await supabase.from('profiles').update({
            xp: 0, streak: 0, drops: 0, drops_earned_today: 0,
            last_drop_date: null, last_activity_date: null,
            lessons_completed: [], lesson_progress: {}, current_lesson_id: null,
            exam_badges: {}, free_tastings_used: 0,
          }).eq('id', profile.id);
          await supabase.from('memo_cards').delete().eq('user_id', profile.id);
          await supabase.from('tasting_sessions').delete().eq('user_id', profile.id);
          await supabase.from('exam_results').delete().eq('user_id', profile.id);
          updateProfile({
            xp: 0, streak: 0, drops: 0, lessonsCompleted: [],
            lessonProgress: {}, currentLessonId: undefined, examBadges: {},
          });
          setCave([]);
          Alert.alert('✓ Remis à zéro', 'Bonne chance ! 🍷');
        } catch { Alert.alert('Erreur', 'Impossible de réinitialiser.'); }
      }},
    ]);
  }

  async function handleLogout() {
    Alert.alert('Déconnexion', 'Tu es sûr ?', [
      { text: 'Annuler', style: 'cancel' },
      { text: 'Se déconnecter', style: 'destructive', onPress: async () => {
        await supabase.auth.signOut(); logout();
      }},
    ]);
  }

  // ── Rendu ─────────────────────────────────────────────────────────────────
  const xp = profile?.xp ?? 0;
  const streak = profile?.streak ?? 0;
  const drops = profile?.drops ?? 0;
  const completedCount = profile?.lessonsCompleted?.length ?? 0;
  const isPremium = profile?.isPremium ?? false;

  return (
    <View style={S.container}>
      {/* ── Header ── */}
      <View style={S.header}>
        <View style={S.headerTop}>
          <Avatar size={52} editable />
          <View style={S.headerInfo}>
            <Text style={S.username}>@{profile?.username ?? '...'}</Text>
            <Text style={S.level}>{LEVEL_LABELS[profile?.wineLevel ?? 'debutant']}</Text>
            {isPremium && (
              <View style={S.premiumBadge}>
                <Text style={S.premiumBadgeText}>Premium</Text>
              </View>
            )}
          </View>
          <Pressable style={S.burger} onPress={() => setMenuVisible(true)} hitSlop={8}>
            <Text style={S.burgerText}>☰</Text>
          </Pressable>
        </View>
        <View style={S.statsRow}>
          {[
            { val: String(xp), label: 'XP' },
            { val: String(completedCount), label: 'Leçons' },
            { val: String(cave.length), label: 'Cave' },
            { val: String(drops), label: 'Gouttes' },
          ].map((s, i) => (
            <View key={i} style={S.statItem}>
              {i > 0 && <View style={S.statDivider} />}
              <View style={S.statContent}>
                <Text style={S.statVal}>{s.val}</Text>
                <Text style={S.statLabel}>{s.label}</Text>
              </View>
            </View>
          ))}
        </View>
      </View>

      <ScrollView style={S.scroll} showsVerticalScrollIndicator={false}>

        {/* ══ FEED ════════════════════════════════════════════════════════════ */}
        {activeView === 'feed' && profile?.id && (
          <View style={S.section}>
            <Pressable style={S.searchEntry} onPress={() => router.push('/search' as any)}>
              <Text style={S.searchEntryIcon}>⌕</Text>
              <Text style={S.searchEntryText}>Chercher un vin, un domaine...</Text>
            </Pressable>
            <Composer
              friends={friends}
              myUsername={profile.username ?? ''}
              onPublished={loadFeed}
            />
            {feedLoading ? (
              <View style={S.emptyState}>
                <ActivityIndicator color="#8B0030" />
              </View>
            ) : posts.length === 0 ? (
              <View style={S.emptyState}>
                <Mascot size={72} mood="happy" />
                <Text style={S.emptyTitle}>Ton fil est vide</Text>
                <Text style={S.emptyText}>
                  Termine une leçon ou une dégustation pour partager ton premier achievement — ou ajoute des amis depuis le menu ! 🍷
                </Text>
              </View>
            ) : (
              posts.map((p) => (
                <FeedPostCard
                  key={p.id}
                  post={p}
                  myId={profile.id}
                  onChanged={loadFeed}
                  highlighted={highlightedId === p.id}
                  startExpanded={highlightedId === p.id}
                />
              ))
            )}
            <View style={{ height: 24 }} />
          </View>
        )}

        {/* ══ AMIS ════════════════════════════════════════════════════════════ */}
        {activeView === 'amis' && profile?.id && (
          <View style={S.section}>
            <FriendsView myId={profile.id} onChanged={() => { loadSocial(); loadFeed(); }} />
            <View style={{ height: 24 }} />
          </View>
        )}

        {/* ══ STATISTIQUES ════════════════════════════════════════════════════ */}
        {activeView === 'stats' && profile?.id && (
          <View style={S.section}>
            <StatsView
              userId={profile.id}
              username={profile.username ?? '...'}
              levelLabel={LEVEL_LABELS[profile.wineLevel ?? 'debutant']}
              xp={profile.xp ?? 0}
              lessonsCount={profile.lessonsCompleted?.length ?? 0}
              examsPassed={Object.values(profile.examBadges ?? {}).filter((b: any) => b.passed).length}
            />
            <View style={{ height: 24 }} />
          </View>
        )}

        {/* ══ FAVORIS ═════════════════════════════════════════════════════════ */}
        {activeView === 'favoris' && profile?.id && (
          <View style={S.section}>
            <FavoritesView userId={profile.id} />
            <View style={{ height: 24 }} />
          </View>
        )}

        {/* ══ PARAMÈTRES ═══════════════════════════════════════════════════════ */}
        {activeView === 'parametres' && (
          <View style={S.section}>
            {/* Abonnement */}
            <View style={S.settingsSection}>
              <Text style={S.sectionTitle}>Abonnement</Text>
              {isPremium ? (
                <View style={S.premiumCard}>
                  <View style={S.premiumCardHeader}>
                    <Text style={S.premiumCardTitle}>Grapely Premium actif</Text>
                    <View style={S.premiumActiveBadge}><Text style={S.premiumActiveBadgeText}>Actif</Text></View>
                  </View>
                  <Text style={S.premiumCardSub}>Toutes les leçons · Sommelier IA · Dégustations illimitées</Text>
                  <View style={S.premiumActions}>
                    <Pressable
                      style={[S.premiumActionBtn, { flex: 2 }]}
                      onPress={handleManageSubscription}
                      disabled={manageLoading}
                    >
                      {manageLoading
                        ? <ActivityIndicator size="small" color="#8B0030" />
                        : <Text style={S.premiumActionBtnText}>Gérer l'abonnement</Text>
                      }
                    </Pressable>
                  </View>
                  <Text style={S.premiumHint}>
                    Via "Gérer" : modifier le plan, mettre en pause ou annuler à tout moment.
                  </Text>
                </View>
              ) : (
                <Pressable style={S.upgradeBanner} onPress={() => router.push('/premium' as any)}>
                  <View>
                    <Text style={S.upgradeTitle}>Passer à Premium</Text>
                    <Text style={S.upgradeSub}>Toutes les leçons · IA illimitée · 4,99€/mois</Text>
                  </View>
                  <Text style={S.upgradeArrow}>→</Text>
                </Pressable>
              )}
            </View>

            {/* Paramètres */}
            <View style={S.settingsSection}>
              <Text style={S.sectionTitle}>Paramètres</Text>
              <Row
                icon={<BellIcon size={20} />}
                label="Notifications"
                sub="Choisir lesquelles recevoir"
                onPress={() => router.push('/notifications' as any)}
              />
              <Row
                icon={<LockIcon size={20} />}
                label="Confidentialité"
                sub="Politique de confidentialité & CGU"
                onPress={() => router.push({ pathname: '/legal', params: { type: 'privacy' } } as any)}
              />
              <Row
                icon={<DocIcon size={20} />}
                label="Conditions d'utilisation"
                onPress={() => router.push({ pathname: '/legal', params: { type: 'terms' } } as any)}
              />
              <Row
                icon={<ChatIcon size={20} />}
                label="Contacter le support"
                sub={process.env.EXPO_PUBLIC_SUPPORT_EMAIL ?? 'support@grapely.app'}
                onPress={async () => {
                  const email = process.env.EXPO_PUBLIC_SUPPORT_EMAIL ?? 'support@grapely.app';
                  const subject = encodeURIComponent('Support Grapely');
                  const body = encodeURIComponent(
                    `Bonjour,\n\nJe contacte le support Grapely concernant :\n\n[Décris ton problème ici]\n\n---\nUtilisateur : @${profile?.username ?? ''}\nVersion : 1.0.0`
                  );
                  const { Linking } = await import('react-native');
                  await Linking.openURL(`mailto:${email}?subject=${subject}&body=${body}`);
                }}
              />
              <Row icon={<RefreshIcon size={20} color="#C62828" />} label="Réinitialiser la progression" sub="XP, leçons, cave, examens" onPress={handleResetProgress} danger />
              <Row icon={<LogoutIcon size={20} color="#C62828" />} label="Se déconnecter" onPress={handleLogout} danger />
            </View>
          </View>
        )}

        {/* ══ CAVE ════════════════════════════════════════════════════════════ */}
        {activeView === 'cave' && (
          <View style={S.section}>
            {/* Header */}
            <View style={S.caveHeader}>
              <View>
                <Text style={S.caveTitle}>{cave.length} vin{cave.length !== 1 ? 's' : ''}</Text>
                <Text style={S.caveSub}>{cave.reduce((s, c) => s + (c.quantity ?? 1), 0)} bouteille{cave.reduce((s, c) => s + (c.quantity ?? 1), 0) !== 1 ? 's' : ''} en stock</Text>
              </View>
              <Pressable style={S.addBtn} onPress={openAdd}>
                <Text style={S.addBtnText}>+ Ajouter</Text>
              </Pressable>
            </View>

            {/* Recherche */}
            <View style={S.searchBar}>
              <Text style={S.searchIcon}>⌕</Text>
              <TextInput style={S.searchInput} placeholder="Rechercher..." placeholderTextColor="#C8B4BB" value={searchQuery} onChangeText={setSearchQuery} />
              {searchQuery.length > 0 && <Pressable onPress={() => setSearchQuery('')}><Text style={S.searchClear}>✕</Text></Pressable>}
            </View>

            {/* Filtres */}
            <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={S.filtersRow}>
              {([[null,'Tous'],['rouge','Rouge'],['blanc','Blanc'],['rosé','Rosé'],['bulles','Bulles']] as const).map(([val, label]) => (
                <Pressable key={val ?? 'all'} style={[S.filterPill, filterColor === val && S.filterPillActive]} onPress={() => setFilterColor(val ?? null)}>
                  {val && <View style={[S.colorDot, { backgroundColor: COLOR_BG[val] }]} />}
                  <Text style={[S.filterPillText, filterColor === val && S.filterPillTextActive]}>{label}</Text>
                </Pressable>
              ))}
            </ScrollView>

            {/* Tri */}
            <View style={S.sortRow}>
              <Text style={S.sortLabel}>Tri :</Text>
              {([['date','Date'],['stars','Note'],['region','Région']] as const).map(([key, label]) => (
                <Pressable key={key} style={[S.sortPill, sortBy === key && S.sortPillActive]} onPress={() => setSortBy(key)}>
                  <Text style={[S.sortPillText, sortBy === key && S.sortPillTextActive]}>{label}</Text>
                </Pressable>
              ))}
            </View>

            {/* Liste */}
            {loadingCave ? (
              <View style={S.emptyState}><ActivityIndicator color="#8B0030" /><Text style={S.emptyText}>Chargement...</Text></View>
            ) : cave.length === 0 ? (
              <View style={S.emptyState}>
                <Mascot size={72} mood="thinking" />
                <Text style={S.emptyTitle}>Cave vide</Text>
                <Text style={S.emptyText}>Ajoute les bouteilles que tu possèdes pour suivre ton stock.</Text>
                <Pressable style={S.ctaBtn} onPress={() => router.push('/(tabs)' as any)}>
                  <Text style={S.ctaBtnText}>Voir les leçons →</Text>
                </Pressable>
              </View>
            ) : (() => {
              let list = filterColor ? cave.filter(c => c.wine_color === filterColor) : [...cave];
              if (searchQuery.trim()) {
                const q = searchQuery.toLowerCase();
                list = list.filter(c => (c.wine_name ?? '').toLowerCase().includes(q) || (c.wine_region ?? '').toLowerCase().includes(q));
              }
              list.sort((a, b) => {
                if (sortBy === 'stars') return (b.stars ?? 0) - (a.stars ?? 0);
                if (sortBy === 'region') return (a.wine_region ?? '').localeCompare(b.wine_region ?? '');
                return new Date(b.created_at).getTime() - new Date(a.created_at).getTime();
              });
              return list.length === 0
                ? <View style={S.emptyState}><Text style={S.emptyText}>Aucun résultat</Text></View>
                : list.map(entry => (
                  <CaveCard key={entry.id} entry={entry} onEdit={() => openEdit(entry)} onDelete={() => handleDeleteWine(entry)} />
                ));
            })()}
          </View>
        )}

        {/* ══ BADGES ══════════════════════════════════════════════════════════ */}
        {activeView === 'badges' && (
          <View style={S.section}>
            {/* Badges exclusifs (événements éphémères) */}
            {EVENT_LESSONS.filter((e) => {
              const done = (profile?.lessonsCompleted ?? []).includes(e.courseId);
              const live = getActiveEvents().some((a) => a.id === e.id);
              return done || live;
            }).length > 0 && (
              <>
                <Text style={S.badgesSectionTitle}>Exclusifs</Text>
                <View style={S.badgesGrid}>
                  {EVENT_LESSONS.filter((e) => {
                    const done = (profile?.lessonsCompleted ?? []).includes(e.courseId);
                    const live = getActiveEvents().some((a) => a.id === e.id);
                    return done || live;
                  }).map((e) => {
                    const done = (profile?.lessonsCompleted ?? []).includes(e.courseId);
                    return (
                      <View key={e.id} style={[S.badgeCard, !done && { opacity: 0.55 }]}>
                        <Text style={S.badgeEmoji}>{done ? e.badgeEmoji : '🔒'}</Text>
                        <Text style={S.badgeLabel}>{e.badgeLabel}</Text>
                        {done ? (
                          <View style={[S.badgePill, { backgroundColor: '#E65100' }]}>
                            <Text style={S.badgePillText}>Exclusif ✓</Text>
                          </View>
                        ) : (
                          <Text style={S.badgeHint}>Avant le {formatEventDate(e.availableUntil)}</Text>
                        )}
                      </View>
                    );
                  })}
                </View>
              </>
            )}
            {/* Séries d'assiduité (5 / 10 / 100 / 1000 jours) */}
            <Text style={[S.badgesSectionTitle, { marginTop: 8 }]}>Séries</Text>
            <Text style={S.badgesHint}>Reviens chaque jour pour faire grimper ta série</Text>
            <View style={S.badgesGrid}>
              {[
                { days: 5, color: '#C0A060', bg: '#FBF6EC', bw: 1, title: 'Régulier' },
                { days: 10, color: '#F9A825', bg: '#FFF8E1', bw: 1.5, title: 'Assidu' },
                { days: 100, color: '#8B0030', bg: '#FBF0F3', bw: 2, title: 'Passionné' },
                { days: 1000, color: '#6B4C9A', bg: '#F3EEFB', bw: 2.5, title: 'Légende' },
              ].map((tier) => {
                const unlocked = (profile?.streakMilestones ?? []).includes(tier.days);
                return (
                  <View
                    key={tier.days}
                    style={[
                      S.badgeCard,
                      { borderColor: tier.color, borderWidth: tier.bw, backgroundColor: unlocked ? tier.bg : '#fff' },
                      !unlocked && { opacity: 0.55 },
                    ]}
                  >
                    <FlameIcon size={26} color={unlocked ? tier.color : '#C8B4BB'} />
                    <Text style={S.badgeLabel}>{tier.days} jours</Text>
                    <Text style={[S.seriesTitle, { color: tier.color }]}>{tier.title}</Text>
                    {unlocked ? (
                      <View style={[S.badgePill, { backgroundColor: tier.color }]}>
                        <Text style={S.badgePillText}>Obtenu ✓</Text>
                      </View>
                    ) : (
                      <Text style={S.badgeHint}>
                        {(profile?.streak ?? 0) > 0 ? `${profile!.streak} j en cours` : 'À venir'}
                      </Text>
                    )}
                  </View>
                );
              })}
            </View>
            {/* Leçons complétées (avec ou sans examen) */}
            {(profile?.lessonsCompleted?.length ?? 0) > 0 || Object.keys(profile?.examBadges ?? {}).length > 0 || tastingHistory.some(t => t.status === "completed" && t.course_id && t.course_id !== "libre" && t.course_id !== "manual") ? (
              <>
                <Text style={S.badgesSectionTitle}>Tes badges</Text>
                <View style={S.badgesGrid}>
          {LESSONS.map((lesson) => {
            const id = lesson.id;
            const doneByLesson = (profile?.lessonsCompleted ?? []).includes(id);
            const doneByTasting = tastingHistory.some(t =>
              t.course_id === id && t.status === 'completed'
            );
            const lessonDone = doneByLesson || doneByTasting;
            const tastingStars = tastingHistory
              .filter(t => t.course_id === id && t.status === 'completed' && t.bottles.length > 0)
              .flatMap(t => t.bottles)
              .reduce((sum, b, _, arr) => sum + ((b.stars ?? 0) / Math.max(arr.length, 1)), 0);
            const examBadge = profile?.examBadges?.[id] as any;
            if (!lessonDone && !examBadge) return null;
            return (
              <BadgeCard
                key={id}
                lessonId={id}
                stars={examBadge?.stars ?? Math.round(tastingStars)}
                passed={examBadge?.passed ?? false}
                lessonOnly={lessonDone && !examBadge}
              />
            );
          })}
                </View>

                {/* Badges à débloquer */}
                {LESSONS.map((l) => l.id)
                  .some(id => !(profile?.lessonsCompleted ?? []).includes(id) && !profile?.examBadges?.[id] && !tastingHistory.some(t => t.course_id === id && t.status === 'completed')) && (
                  <>
                    <Text style={[S.badgesSectionTitle, { marginTop: 8 }]}>À débloquer</Text>
                    <View style={S.badgesGrid}>
                      {LESSONS.map((l) => l.id)
                        .filter(id => !(profile?.lessonsCompleted ?? []).includes(id) && !profile?.examBadges?.[id] && !tastingHistory.some(t => t.course_id === id && t.status === 'completed'))
                        .map(id => <BadgeCard key={id} lessonId={id} locked />)}
                    </View>
                  </>
                )}
              </>
            ) : (
              <View style={S.emptyState}>
                <Mascot size={80} mood="happy" />
                <Text style={S.emptyTitle}>Aucun badge encore</Text>
                <Text style={S.emptyText}>Termine une leçon pour décrocher ton premier badge !</Text>
                <Pressable style={S.ctaBtn} onPress={() => router.push('/(tabs)' as any)}>
                  <Text style={S.ctaBtnText}>Commencer →</Text>
                </Pressable>
              </View>
            )}
          </View>
        )}

        {/* ══ DÉGUSTATIONS ══════════════════════════════════════════════════ */}
        {activeView === 'degustations' && (
          <View style={S.section}>
            <View style={S.caveHeader}>
              <View style={{ flex: 1 }}>
                <Text style={S.caveTitle}>{tastingHistory.length} dégustation{tastingHistory.length !== 1 ? 's' : ''}</Text>
                <Text style={S.caveSub}>Toutes tes dégustations guidées, liées ou non à une leçon</Text>
              </View>
            </View>

            <Pressable style={S.freeTastingBtn} onPress={() => router.push('/tasting/libre' as any)}>
              <GlassIcon size={24} />
              <View style={{ flex: 1 }}>
                <Text style={S.freeTastingTitle}>Lancer une dégustation libre</Text>
                <Text style={S.freeTastingSub}>Aucune leçon requise · Goutte te guide pas à pas</Text>
              </View>
              <Text style={S.freeTastingArrow}>→</Text>
            </Pressable>

            {loadingTastings ? (
              <View style={S.emptyState}><ActivityIndicator color="#8B0030" /><Text style={S.emptyText}>Chargement...</Text></View>
            ) : tastingHistory.length === 0 ? (
              <View style={S.emptyState}>
                <Text style={S.emptyTitle}>Aucune dégustation</Text>
                <Text style={S.emptyText}>
                  Lance une dégustation libre, ou fais-la depuis une leçon. Ton historique apparaîtra ici.
                </Text>
              </View>
            ) : (
              tastingHistory.map(entry => <TastingHistoryCard key={entry.id} entry={entry} />)
            )}
          </View>
        )}

        <View style={{ height: 40 }} />
      </ScrollView>

      {/* ══ MENU HAMBURGER ═══════════════════════════════════════════════════ */}
      <HamburgerMenu
        visible={menuVisible}
        activeView={activeView}
        isPremium={isPremium}
        pendingRequests={incomingCount}
        onSelect={(view) => { setActiveView(view); setMenuVisible(false); }}
        onPremium={() => { setMenuVisible(false); router.push('/premium' as any); }}
        onLogout={() => { setMenuVisible(false); void handleLogout(); }}
        onClose={() => setMenuVisible(false)}
      />

      {/* ══ MODAL AJOUT / MODIFICATION ══════════════════════════════════════ */}
      {showModal && (
        <View style={S.modalOverlay}>
          <ScrollView style={S.modalSheet} keyboardShouldPersistTaps="handled" showsVerticalScrollIndicator={false}>
            <View style={S.modalHandle} />
            <View style={S.modalTitleRow}>
              <Text style={S.modalTitle}>{editingEntry ? 'Modifier' : 'Ajouter un vin'}</Text>
              <Pressable onPress={() => { setShowModal(false); setEditingEntry(null); setForm({ ...EMPTY_FORM }); }}>
                <Text style={S.modalClose}>✕</Text>
              </Pressable>
            </View>

            {/* Photo */}
            {form.photoUri ? (
              <Pressable onPress={() => setForm(f => ({ ...f, photoUri: '', photoB64: '' }))}>
                <Image source={{ uri: form.photoUri }} style={S.photoFull} />
                <View style={S.photoRemove}><Text style={S.photoRemoveText}>Supprimer la photo</Text></View>
              </Pressable>
            ) : (
              <View style={S.photoBtns}>
                {[
                  { icon: '📷', label: 'Caméra', fn: async () => {
                    const IP = await import('expo-image-picker');
                    if ((await IP.requestCameraPermissionsAsync()).status !== 'granted') return;
                    const r = await IP.launchCameraAsync({ allowsEditing: true, quality: 0.6, base64: true });
                    if (!r.canceled && r.assets[0]) setForm(f => ({ ...f, photoUri: r.assets[0].uri, photoB64: r.assets[0].base64 ?? '' }));
                  }},
                  { icon: '🖼️', label: 'Galerie', fn: async () => {
                    const IP = await import('expo-image-picker');
                    if ((await IP.requestMediaLibraryPermissionsAsync()).status !== 'granted') return;
                    const r = await IP.launchImageLibraryAsync({ mediaTypes: ['images'], allowsEditing: true, quality: 0.6, base64: true });
                    if (!r.canceled && r.assets[0]) setForm(f => ({ ...f, photoUri: r.assets[0].uri, photoB64: r.assets[0].base64 ?? '' }));
                  }},
                ].map(({ icon, label, fn }) => (
                  <Pressable key={label} style={S.photoBtn} onPress={fn}>
                    <Text style={S.photoBtnIcon}>{icon}</Text>
                    <Text style={S.photoBtnLabel}>{label}</Text>
                  </Pressable>
                ))}
              </View>
            )}

            {/* Nom */}
            <View style={S.fieldLabelRow}>
              <Text style={[S.fieldLabel, { marginTop: 0 }]}>Nom du vin *</Text>
              <Pressable style={S.aiChip} onPress={handleAIFill} disabled={aiLoading}>
                {aiLoading
                  ? <ActivityIndicator size="small" color="#8B6E00" />
                  : <><Text style={S.aiChipIcon}>✨</Text><Text style={S.aiChipText}>IA</Text></>}
              </Pressable>
            </View>
            <TextInput style={S.fieldInput} placeholder="Ex : Chablis Drouhin-Vaudon 2022" placeholderTextColor="#C8B4BB" value={form.wine_name} onChangeText={v => setForm(f => ({ ...f, wine_name: v }))} />
            {isPremium && !aiLoading && (
              <Text style={S.aiHint}>
                {form.photoB64
                  ? 'L\'IA analyse la photo pour remplir nom, région et année de consommation.'
                  : 'Saisis un début de nom puis touche ✨ pour compléter avec l\'IA.'}
              </Text>
            )}

            {/* Couleur */}
            <Text style={S.fieldLabel}>Couleur</Text>
            <View style={S.colorRow}>
              {(['rouge','blanc','rosé','bulles'] as const).map(val => (
                <Pressable key={val} style={[S.colorBtn, form.wine_color === val && S.colorBtnActive]} onPress={() => setForm(f => ({ ...f, wine_color: f.wine_color === val ? '' : val }))}>
                  <View style={[S.colorDotSmall, { backgroundColor: COLOR_BG[val] }]} />
                  <Text style={[S.colorBtnText, form.wine_color === val && { color: '#8B0030', fontFamily: Fonts.bodyBold }]}>{val.charAt(0).toUpperCase() + val.slice(1)}</Text>
                </Pressable>
              ))}
            </View>

            {/* Région */}
            <Text style={S.fieldLabel}>Région</Text>
            <TextInput style={S.fieldInput} placeholder="Ex : Bourgogne, Bordeaux..." placeholderTextColor="#C8B4BB" value={form.wine_region} onChangeText={v => setForm(f => ({ ...f, wine_region: v }))} />

            {/* Quantité */}
            <Text style={S.fieldLabel}>Quantité en cave</Text>
            <View style={S.qtyRow}>
              <Pressable style={S.qtyBtn} onPress={() => setForm(f => ({ ...f, quantity: Math.max(1, f.quantity - 1) }))}>
                <Text style={S.qtyBtnText}>−</Text>
              </Pressable>
              <Text style={S.qtyVal}>{form.quantity}</Text>
              <Pressable style={S.qtyBtn} onPress={() => setForm(f => ({ ...f, quantity: f.quantity + 1 }))}>
                <Text style={S.qtyBtnText}>+</Text>
              </Pressable>
            </View>

            {/* À boire avant */}
            <Text style={S.fieldLabel}>À boire avant (année)</Text>
            <TextInput style={S.fieldInput} placeholder="Ex : 2027" placeholderTextColor="#C8B4BB" keyboardType="numeric" value={form.drink_before} onChangeText={v => setForm(f => ({ ...f, drink_before: v }))} />

            {/* Note */}
            <Text style={S.fieldLabel}>Ta note</Text>
            <View style={S.starsRow}>
              {[1,2,3,4,5].map(s => (
                <Pressable key={s} hitSlop={8} onPress={() => setForm(f => ({ ...f, stars: s }))}>
                  <Text style={{ fontSize: 28, opacity: form.stars >= s ? 1 : 0.2 }}>{form.stars >= s ? '⭐' : '☆'}</Text>
                </Pressable>
              ))}
            </View>

            {/* Commentaire */}
            <Text style={S.fieldLabel}>Commentaire</Text>
            <TextInput style={[S.fieldInput, { minHeight: 80 }]} placeholder="Impressions, accords, occasions..." placeholderTextColor="#C8B4BB" value={form.comment} onChangeText={v => setForm(f => ({ ...f, comment: v }))} multiline textAlignVertical="top" />

            <View style={S.modalActions}>
              <Pressable style={S.cancelBtn} onPress={() => { setShowModal(false); setEditingEntry(null); setForm({ ...EMPTY_FORM }); }}>
                <Text style={S.cancelBtnText}>Annuler</Text>
              </Pressable>
              <Pressable style={[S.saveBtn, (!form.wine_name.trim() || formLoading) && { opacity: 0.5 }]} onPress={handleSave} disabled={!form.wine_name.trim() || formLoading}>
                {formLoading ? <ActivityIndicator color="#fff" size="small" /> : <Text style={S.saveBtnText}>{editingEntry ? 'Sauvegarder' : 'Ajouter'}</Text>}
              </Pressable>
            </View>
          </ScrollView>
        </View>
      )}
    </View>
  );
}

// ── CaveCard ──────────────────────────────────────────────────────────────────
function CaveCard({ entry, onEdit, onDelete }: { entry: CaveEntry; onEdit: () => void; onDelete: () => void }) {
  const [expanded, setExpanded] = useState(false);
  const date = new Date(entry.created_at).toLocaleDateString('fr-FR', { day: 'numeric', month: 'short', year: 'numeric' });

  return (
    <Pressable style={S.caveCard} onPress={() => setExpanded(e => !e)}>
      <View style={S.caveCardRow}>
        {entry.photo_url
          ? <Image source={{ uri: entry.photo_url }} style={S.cavePhoto} />
          : <View style={S.cavePhotoFallback}><Text style={{ fontSize: 22 }}>🍾</Text></View>
        }
        <View style={{ flex: 1, gap: 3 }}>
          <View style={S.caveNameRow}>
            <Text style={S.caveWineName} numberOfLines={1}>{entry.wine_name ?? 'Vin'}</Text>
            <Pressable style={S.editBtn} onPress={onEdit}><Text style={S.editBtnText}>Modifier</Text></Pressable>
          </View>
          <View style={S.cavePillsRow}>
            {entry.wine_color && (
              <View style={S.cavePill}>
                <View style={[S.colorDotSmall, { backgroundColor: COLOR_BG[entry.wine_color] ?? '#ccc' }]} />
                <Text style={S.cavePillText}>{entry.wine_color}</Text>
              </View>
            )}
            {entry.wine_region && <View style={S.cavePill}><Text style={S.cavePillText}>{entry.wine_region}</Text></View>}
          </View>
          <View style={S.caveMetaRow}>
            <Text style={S.caveMeta}>{date}</Text>
            {(entry.quantity ?? 1) > 0 && <View style={S.qtyPill}><Text style={S.qtyPillText}>{entry.quantity ?? 1} btl</Text></View>}
            {entry.drink_before && <Text style={S.caveMeta}>· avant {new Date(entry.drink_before).getFullYear()}</Text>}
          </View>
          {entry.stars && (
            <Text style={S.caveStars}>{'★'.repeat(entry.stars)}{'☆'.repeat(5 - entry.stars)}</Text>
          )}
        </View>
        <Text style={S.expandChevron}>{expanded ? '▲' : '▼'}</Text>
      </View>

      {expanded && (
        <View style={S.caveExpanded}>
          {entry.comment && <Text style={S.caveComment}>"{entry.comment}"</Text>}
          {entry.eye_notes   && <CaveNote label="Œil"    note={entry.eye_notes} />}
          {entry.nose_notes  && <CaveNote label="Nez"    note={entry.nose_notes} />}
          {entry.mouth_notes && <CaveNote label="Bouche" note={entry.mouth_notes} />}
          {entry.ai_feedback && (
            <View style={S.aiFeedback}>
              <Text style={S.aiFeedbackTitle}>Analyse Goutte</Text>
              <Text style={S.aiFeedbackText}>{entry.ai_feedback}</Text>
            </View>
          )}
          <Pressable style={S.deleteBtn} onPress={onDelete}>
            <Text style={S.deleteBtnText}>Supprimer de la cave</Text>
          </Pressable>
        </View>
      )}
    </Pressable>
  );
}

function CaveNote({ label, note }: { label: string; note: string }) {
  return (
    <View style={S.noteRow}>
      <Text style={S.noteLabel}>{label}</Text>
      <Text style={S.noteText}>{note}</Text>
    </View>
  );
}

// ── TastingHistoryCard ────────────────────────────────────────────────────────
function TastingHistoryCard({ entry }: { entry: TastingHistoryEntry }) {
  const [expanded, setExpanded] = useState(false);
  const isFree = entry.course_id === 'libre';
  const lesson = LESSONS.find(l => l.id === entry.course_id);
  const first = entry.bottles[0];
  const title = first?.wine_name ?? 'Dégustation sans nom';
  const subtitle = ({
    libre: 'Dégustation libre',
    ...Object.fromEntries(LESSONS.map((l: any) => [l.id, `Leçon ${l.title}`])),
    ...COURSE_LABELS,
  })[entry.course_id] ?? entry.course_id;
  const color = isFree ? '#8B0030' : (lesson?.color ?? COURSE_COLORS[entry.course_id] ?? '#8B0030');
  const date = new Date(entry.created_at).toLocaleDateString('fr-FR', { day: 'numeric', month: 'short', year: 'numeric' });
  const avgStars = entry.bottles.length > 0
    ? Math.round(entry.bottles.reduce((s, b) => s + (b.stars ?? 0), 0) / entry.bottles.length)
    : 0;

  return (
    <Pressable style={S.tastingCard} onPress={() => setExpanded(e => !e)}>
      <View style={S.tastingCardTop}>
        <View style={[S.tastingDot, { backgroundColor: color }]} />
        <View style={{ flex: 1 }}>
          <Text style={[S.tastingTitle, { color }]} numberOfLines={1}>{title}</Text>
          <Text style={S.tastingDate}>{date}</Text>
          {entry.bottles.length > 0 && <Text style={S.tastingDate}>{entry.bottles.length} bouteille{entry.bottles.length > 1 ? 's' : ''}</Text>}
        </View>
        {avgStars > 0 && <Text style={S.tastingBottleStars}>{'★'.repeat(avgStars)}{'☆'.repeat(5 - avgStars)}</Text>}
        <Text style={S.expandChevron}>{expanded ? '▲' : '▼'}</Text>
      </View>
      {expanded && (
        <View style={S.tastingBottles}>
          <Text style={S.tastingDate}>{subtitle}</Text>
          {entry.bottles.length > 0 &&
            entry.bottles.map((b, i) => (
              <View key={i} style={S.tastingBottleRow}>
                <View style={{ flex: 1 }}>
                  <Text style={S.tastingBottleName} numberOfLines={1}>{b.wine_name ?? 'Vin sans nom'}</Text>
                  {!!b.comment && <Text style={S.tastingBottleComment} numberOfLines={2}>“{b.comment}”</Text>}
                </View>
                {b.stars ? <Text style={S.tastingBottleStars}>{'★'.repeat(b.stars)}{'☆'.repeat(5 - b.stars)}</Text> : <Text style={S.tastingBottleStars}>non noté</Text>}
              </View>
            ))}
        </View>
      )}
    </Pressable>
  );
}

// ── BadgeCard ─────────────────────────────────────────────────────────────────
// Source unique : LESSONS (emoji, titre, couleur). Plus de map en dur à
// maintenir — toute nouvelle leçon a son badge automatiquement.
function BadgeCard({ lessonId, locked = false, stars = 0, passed = false, lessonOnly = false }: {
  lessonId: string; locked?: boolean; stars?: number; passed?: boolean; lessonOnly?: boolean;
}) {
  const lesson = LESSONS.find((l) => l.id === lessonId);
  const b = lesson
    ? { emoji: lesson.emoji, label: lesson.title, color: lesson.color }
    : { emoji: '🎖️', label: lessonId, color: '#8B0030' };
  return (
    <View style={[S.badgeCard, locked && { opacity: 0.45 }]}>
      <Text style={S.badgeEmoji}>{locked ? '🔒' : b.emoji}</Text>
      <Text style={S.badgeLabel}>{b.label}</Text>
      {!locked && lessonOnly && (
        <View style={[S.badgePill, { backgroundColor: '#2E7D32' }]}>
          <Text style={S.badgePillText}>Leçon ✓</Text>
        </View>
      )}
      {!locked && !lessonOnly && stars > 0 && (
        <Text style={[S.badgeStars, { color: b.color }]}>{'★'.repeat(stars)}{'☆'.repeat(5 - stars)}</Text>
      )}
      {!locked && !lessonOnly && passed && (
        <View style={[S.badgePill, { backgroundColor: b.color }]}>
          <Text style={S.badgePillText}>Examen ✓</Text>
        </View>
      )}
      {!locked && (lessonOnly || (!lessonOnly && !passed)) && (
        <Text style={S.badgeHint}>{lessonOnly ? 'Passe l\'examen !' : '→ Examen'}</Text>
      )}
    </View>
  );
}

// ── SettingsRow ───────────────────────────────────────────────────────────────
function Row({ icon, label, sub, onPress, danger = false }: {
  icon: React.ReactNode; label: string; sub?: string; onPress: () => void; danger?: boolean;
}) {
  return (
    <Pressable style={({ pressed }) => [S.settingsRow, pressed && { opacity: 0.7 }]} onPress={onPress}>
      <View style={S.settingsIcon}>{icon}</View>
      <View style={{ flex: 1 }}>
        <Text style={[S.settingsLabel, danger && { color: '#C62828' }]}>{label}</Text>
        {sub && <Text style={S.settingsSub}>{sub}</Text>}
      </View>
      <Text style={S.settingsChevron}>›</Text>
    </Pressable>
  );
}

// ── Styles ────────────────────────────────────────────────────────────────────
const C = { bg: '#FBF7F4', wine: '#8B0030', text: '#1A0008', muted: '#9E8A8F', border: '#E8D5DB', white: '#FFFFFF' };

const S = StyleSheet.create({
  container: { flex: 1, backgroundColor: C.bg },

  // Header
  header: { backgroundColor: C.white, borderBottomWidth: 1, borderBottomColor: C.border, paddingTop: 56, paddingHorizontal: 20, paddingBottom: 16, gap: 14 },
  headerTop: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  headerInfo: { flex: 1, gap: 3 },
  burger: {
    width: 40, height: 40, borderRadius: 20, backgroundColor: '#fff',
    borderWidth: 1, borderColor: '#E8D5DB', alignItems: 'center', justifyContent: 'center',
  },
  burgerText: { fontSize: 18, color: '#8B0030', fontWeight: '700' },
  username: { fontFamily: Fonts.display, fontSize: 22, color: C.text },
  level: { fontFamily: Fonts.bodySemi, fontSize: 13, color: C.wine },
  premiumBadge: { backgroundColor: '#C0A060', borderRadius: 8, paddingHorizontal: 8, paddingVertical: 2, alignSelf: 'flex-start' },
  premiumBadgeText: { fontFamily: Fonts.bodyBold, fontSize: 10, color: '#fff', letterSpacing: 0.3 },
  statsRow: { flexDirection: 'row' },
  statItem: { flex: 1, flexDirection: 'row', alignItems: 'center' },
  statDivider: { width: 1, height: 30, backgroundColor: C.border, marginRight: 12 },
  statContent: { flex: 1, alignItems: 'center' },
  statVal: { fontFamily: Fonts.bodyBold, fontSize: 20, color: C.text },
  statLabel: { fontFamily: Fonts.body, fontSize: 11, color: C.muted },

  // Tabs
  tabs: { flexDirection: 'row', backgroundColor: C.white, borderBottomWidth: 1, borderBottomColor: C.border },
  tab: { flex: 1, paddingVertical: 12, alignItems: 'center', borderBottomWidth: 2, borderBottomColor: 'transparent' },
  tabActive: { borderBottomColor: C.wine },
  tabLabel: { fontFamily: Fonts.bodySemi, fontSize: 13, color: C.muted },
  tabLabelActive: { color: C.wine, fontFamily: Fonts.bodyBold },
  scroll: { flex: 1 },
  section: { padding: 16, gap: 12 },
  searchEntry: {
    backgroundColor: C.white, borderRadius: 14,
    borderWidth: 1.5, borderColor: C.border,
    flexDirection: 'row', alignItems: 'center', gap: 10,
    paddingHorizontal: 14, paddingVertical: 12,
  },
  searchEntryIcon: { fontSize: 18, color: C.wine },
  searchEntryText: { fontFamily: Fonts.body, fontSize: 14, color: C.muted },

  // Streak
  streakCard: { flexDirection: 'row', alignItems: 'center', gap: 12, backgroundColor: '#FBF0F3', borderRadius: 14, padding: 14, borderWidth: 1, borderColor: C.border },
  streakVal: { fontFamily: Fonts.bodyBold, fontSize: 15, color: C.wine },
  streakSub: { fontFamily: Fonts.body, fontSize: 12, color: C.muted, marginTop: 1 },
  streakFlame: { backgroundColor: '#FFF3E0', borderRadius: 10, paddingHorizontal: 10, paddingVertical: 4 },
  streakFlameText: { fontFamily: Fonts.bodyBold, fontSize: 13, color: '#E65100' },

  // Info cards
  infoCard: { backgroundColor: C.white, borderRadius: 14, borderWidth: 1, borderColor: C.border, padding: 14, gap: 8 },
  infoTitle: { fontFamily: Fonts.bodySemi, fontSize: 13, color: C.muted },
  tagsRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 6 },
  tag: { backgroundColor: '#F0EDE8', borderRadius: 20, paddingHorizontal: 12, paddingVertical: 5 },
  tagWine: { backgroundColor: '#FBF0F3' },
  tagText: { fontFamily: Fonts.bodySemi, fontSize: 12, color: C.text },

  // Abonnement
  settingsSection: { gap: 0 },
  sectionTitle: { fontFamily: Fonts.bodySemi, fontSize: 11, color: C.muted, textTransform: 'uppercase', letterSpacing: 1, marginBottom: 8 },
  premiumCard: { backgroundColor: '#1A0008', borderRadius: 14, padding: 16, gap: 8 },
  premiumCardHeader: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  premiumCardTitle: { fontFamily: Fonts.bodyBold, fontSize: 16, color: '#F5E6C8' },
  premiumActiveBadge: { backgroundColor: '#2E7D32', borderRadius: 10, paddingHorizontal: 10, paddingVertical: 3 },
  premiumActiveBadgeText: { fontFamily: Fonts.bodyBold, fontSize: 11, color: '#fff' },
  premiumCardSub: { fontFamily: Fonts.body, fontSize: 13, color: '#9E8A8F' },
  premiumActions: { flexDirection: 'row', gap: 8, marginTop: 4 },
  premiumActionBtn: {
    borderRadius: 10, paddingVertical: 10, alignItems: 'center',
    backgroundColor: 'rgba(255,255,255,0.12)', borderWidth: 1, borderColor: 'rgba(255,255,255,0.2)',
  },
  premiumActionBtnText: { fontFamily: Fonts.bodySemi, fontSize: 13, color: '#F5E6C8' },
  premiumHint: { fontFamily: Fonts.body, fontSize: 11, color: '#9E8A8F', fontStyle: 'italic' },
  upgradeBanner: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between',
    backgroundColor: '#1A0008', borderRadius: 14, padding: 14,
  },
  upgradeTitle: { fontFamily: Fonts.bodyBold, fontSize: 15, color: '#F5E6C8' },
  upgradeSub: { fontFamily: Fonts.body, fontSize: 12, color: '#9E8A8F', marginTop: 2 },
  upgradeArrow: { fontFamily: Fonts.bodyBold, fontSize: 20, color: '#C0A060' },

  // Settings rows
  settingsRow: { flexDirection: 'row', alignItems: 'center', gap: 12, backgroundColor: C.white, padding: 14, borderBottomWidth: 1, borderBottomColor: C.border },
  settingsIcon: { width: 26, alignItems: 'center' },
  settingsLabel: { fontFamily: Fonts.bodySemi, fontSize: 15, color: C.text },
  settingsSub: { fontFamily: Fonts.body, fontSize: 12, color: C.muted, marginTop: 1 },
  settingsChevron: { fontSize: 20, color: C.muted },

  // Cave
  caveHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  caveTitle: { fontFamily: Fonts.bodyBold, fontSize: 17, color: C.text },
  caveSub: { fontFamily: Fonts.body, fontSize: 12, color: C.muted, marginTop: 2 },
  addBtn: { backgroundColor: C.wine, borderRadius: 10, paddingHorizontal: 16, paddingVertical: 8 },
  addBtnText: { fontFamily: Fonts.bodyBold, fontSize: 13, color: '#fff' },
  searchBar: { flexDirection: 'row', alignItems: 'center', gap: 8, backgroundColor: C.white, borderRadius: 12, borderWidth: 1, borderColor: C.border, paddingHorizontal: 12, height: 40 },
  searchIcon: { fontSize: 16, color: C.muted },
  searchInput: { flex: 1, fontFamily: Fonts.body, fontSize: 14, color: C.text },
  searchClear: { fontSize: 14, color: C.muted, paddingLeft: 4 },
  filtersRow: { flexDirection: 'row', gap: 8, paddingRight: 4 },
  filterPill: { flexDirection: 'row', alignItems: 'center', gap: 5, borderRadius: 20, paddingHorizontal: 12, paddingVertical: 6, backgroundColor: C.white, borderWidth: 1, borderColor: C.border },
  filterPillActive: { backgroundColor: C.wine, borderColor: C.wine },
  filterPillText: { fontFamily: Fonts.bodySemi, fontSize: 12, color: C.text },
  filterPillTextActive: { color: '#fff' },
  colorDot: { width: 8, height: 8, borderRadius: 4 },
  sortRow: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  sortLabel: { fontFamily: Fonts.body, fontSize: 12, color: C.muted, marginRight: 2 },
  sortPill: { borderRadius: 20, paddingHorizontal: 10, paddingVertical: 5, backgroundColor: C.white, borderWidth: 1, borderColor: C.border },
  sortPillActive: { backgroundColor: '#F0EDE8', borderColor: '#C8B4BB' },
  sortPillText: { fontFamily: Fonts.body, fontSize: 12, color: C.muted },
  sortPillTextActive: { fontFamily: Fonts.bodySemi, color: C.text },

  // Cave card
  caveCard: { backgroundColor: C.white, borderRadius: 14, borderWidth: 1, borderColor: C.border, overflow: 'hidden' },
  caveCardRow: { flexDirection: 'row', alignItems: 'flex-start', gap: 12, padding: 12 },
  cavePhoto: { width: 60, height: 76, borderRadius: 8 },
  cavePhotoFallback: { width: 60, height: 76, borderRadius: 8, backgroundColor: '#F0EDE8', alignItems: 'center', justifyContent: 'center' },
  caveNameRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 8 },
  caveWineName: { fontFamily: Fonts.bodyBold, fontSize: 14, color: C.text, flex: 1 },
  editBtn: { backgroundColor: '#F0EDE8', borderRadius: 8, paddingHorizontal: 8, paddingVertical: 3 },
  editBtnText: { fontFamily: Fonts.bodySemi, fontSize: 11, color: C.muted },
  cavePillsRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 4 },
  cavePill: { flexDirection: 'row', alignItems: 'center', gap: 3, backgroundColor: '#F0EDE8', borderRadius: 10, paddingHorizontal: 7, paddingVertical: 2 },
  cavePillText: { fontFamily: Fonts.body, fontSize: 11, color: C.muted },
  caveMetaRow: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  caveMeta: { fontFamily: Fonts.body, fontSize: 11, color: C.muted },
  qtyPill: { backgroundColor: C.wine + '18', borderRadius: 8, paddingHorizontal: 6, paddingVertical: 1 },
  qtyPillText: { fontFamily: Fonts.bodySemi, fontSize: 11, color: C.wine },
  caveStars: { fontFamily: Fonts.body, fontSize: 13, color: '#C0A060' },
  expandChevron: { fontSize: 11, color: C.muted, paddingTop: 2 },
  caveExpanded: { paddingHorizontal: 12, paddingBottom: 12, gap: 8, borderTopWidth: 1, borderTopColor: C.border },
  caveComment: { fontFamily: Fonts.body, fontSize: 13, color: C.muted, fontStyle: 'italic', lineHeight: 18 },
  noteRow: { flexDirection: 'row', gap: 8 },
  noteLabel: { fontFamily: Fonts.bodySemi, fontSize: 12, color: C.muted, width: 50 },
  noteText: { fontFamily: Fonts.body, fontSize: 13, color: C.text, flex: 1, lineHeight: 18 },
  aiFeedback: { backgroundColor: '#FBF0F3', borderRadius: 10, padding: 10, gap: 4 },
  aiFeedbackTitle: { fontFamily: Fonts.bodySemi, fontSize: 12, color: C.wine },
  aiFeedbackText: { fontFamily: Fonts.body, fontSize: 13, color: C.text, lineHeight: 18 },
  deleteBtn: { paddingVertical: 8, alignItems: 'center' },
  deleteBtnText: { fontFamily: Fonts.bodySemi, fontSize: 13, color: '#C62828' },

  // Tasting history
  freeTastingBtn: {
    flexDirection: 'row', alignItems: 'center', gap: 12,
    backgroundColor: C.white, borderRadius: 14, padding: 14,
    borderWidth: 1.5, borderColor: C.border,
  },
  freeTastingEmoji: { fontSize: 24 },
  freeTastingTitle: { fontFamily: Fonts.bodyBold, fontSize: 14, color: C.text },
  freeTastingSub: { fontFamily: Fonts.body, fontSize: 11, color: C.muted, marginTop: 1 },
  freeTastingArrow: { fontFamily: Fonts.bodyBold, fontSize: 18, color: C.wine },
  tastingCard: {
    backgroundColor: C.white, borderRadius: 14, borderWidth: 1,
    borderColor: C.border, padding: 14, gap: 10,
  },
  tastingCardTop: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  tastingDot: { width: 10, height: 10, borderRadius: 5 },
  tastingTitle: { fontFamily: Fonts.bodyBold, fontSize: 14 },
  tastingDate: { fontFamily: Fonts.body, fontSize: 12, color: C.muted, marginTop: 1 },
  tastingBottles: { gap: 6, borderTopWidth: 1, borderTopColor: C.border, paddingTop: 10 },
  tastingBottleRow: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  tastingBottleName: { fontFamily: Fonts.body, fontSize: 13, color: C.text, flex: 1 },
  tastingBottleComment: { fontFamily: Fonts.body, fontSize: 12, color: C.muted, fontStyle: 'italic', marginTop: 2 },
  tastingBottleStars: { fontFamily: Fonts.body, fontSize: 12, color: '#C0A060' },

  // Badges
  badgesSectionTitle: { fontFamily: Fonts.bodySemi, fontSize: 11, color: C.muted, textTransform: 'uppercase', letterSpacing: 1 },
  badgesHint: { fontFamily: Fonts.body, fontSize: 11, color: C.muted, marginTop: -6, marginBottom: 2 },
  badgesGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 10 },
  seriesTitle: { fontFamily: Fonts.bodyBold, fontSize: 11 },
  badgeCard: { width: '47%', backgroundColor: C.white, borderRadius: 14, borderWidth: 1, borderColor: C.border, padding: 14, alignItems: 'center', gap: 6 },
  badgeEmoji: { fontSize: 34 },
  badgeLabel: { fontFamily: Fonts.bodySemi, fontSize: 12, color: C.text, textAlign: 'center' },
  badgeStars: { fontFamily: Fonts.body, fontSize: 14 },
  badgePill: { borderRadius: 20, paddingHorizontal: 10, paddingVertical: 3 },
  badgePillText: { fontFamily: Fonts.bodyBold, fontSize: 10, color: '#fff' },
  badgeHint: { fontFamily: Fonts.body, fontSize: 11, color: '#9E8A8F', textAlign: 'center' },

  // Empty state
  emptyState: { alignItems: 'center', paddingVertical: 40, gap: 10 },
  emptyTitle: { fontFamily: Fonts.display, fontSize: 20, color: C.text },
  emptyText: { fontFamily: Fonts.body, fontSize: 14, color: C.muted, textAlign: 'center', lineHeight: 20 },
  ctaBtn: { backgroundColor: C.wine, borderRadius: 14, paddingVertical: 12, paddingHorizontal: 24, marginTop: 8 },
  ctaBtnText: { fontFamily: Fonts.bodyBold, fontSize: 14, color: '#fff' },

  // Modal
  modalOverlay: { position: 'absolute', top: 0, left: 0, right: 0, bottom: 0, backgroundColor: 'rgba(0,0,0,0.45)', justifyContent: 'flex-end' },
  modalSheet: { backgroundColor: C.bg, borderTopLeftRadius: 24, borderTopRightRadius: 24, padding: 20, maxHeight: '92%' },
  modalHandle: { width: 40, height: 4, backgroundColor: C.border, borderRadius: 2, alignSelf: 'center', marginBottom: 16 },
  modalTitleRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 },
  modalTitle: { fontFamily: Fonts.display, fontSize: 22, color: C.text },
  modalClose: { fontFamily: Fonts.bodyBold, fontSize: 16, color: C.muted, padding: 4 },
  photoFull: { width: '100%', height: 200, borderRadius: 12, marginBottom: 8 },
  photoRemove: { position: 'absolute', bottom: 16, right: 8, backgroundColor: 'rgba(0,0,0,0.55)', borderRadius: 8, paddingHorizontal: 10, paddingVertical: 4 },
  photoRemoveText: { fontFamily: Fonts.bodySemi, fontSize: 12, color: '#fff' },
  photoBtns: { flexDirection: 'row', gap: 10, marginBottom: 8 },
  photoBtn: { flex: 1, borderRadius: 12, borderWidth: 1.5, borderColor: C.border, borderStyle: 'dashed', paddingVertical: 16, alignItems: 'center', gap: 6, backgroundColor: C.white },
  photoBtnIcon: { fontSize: 24 },
  photoBtnLabel: { fontFamily: Fonts.bodySemi, fontSize: 12, color: C.muted },
  fieldLabel: { fontFamily: Fonts.bodySemi, fontSize: 13, color: C.muted, marginTop: 8 },
  fieldLabelRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginTop: 8 },
  aiChip: { flexDirection: 'row', alignItems: 'center', gap: 4, borderRadius: 16, borderWidth: 1.5, borderColor: '#C0A060', backgroundColor: '#FFF9EF', paddingHorizontal: 10, paddingVertical: 3, minHeight: 26, justifyContent: 'center' },
  aiChipIcon: { fontSize: 13 },
  aiChipText: { fontFamily: Fonts.bodyBold, fontSize: 12, color: '#8B6E00' },
  aiHint: { fontFamily: Fonts.body, fontSize: 11, color: C.muted, fontStyle: 'italic', marginTop: 4 },
  fieldInput: { backgroundColor: C.white, borderRadius: 12, borderWidth: 1.5, borderColor: C.border, paddingHorizontal: 14, paddingVertical: 12, fontFamily: Fonts.body, fontSize: 14, color: C.text },
  colorRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  colorBtn: { flexDirection: 'row', alignItems: 'center', gap: 6, borderRadius: 20, paddingHorizontal: 14, paddingVertical: 7, backgroundColor: C.white, borderWidth: 1.5, borderColor: C.border },
  colorBtnActive: { borderColor: C.wine, backgroundColor: '#FBF0F3' },
  colorBtnText: { fontFamily: Fonts.bodySemi, fontSize: 13, color: C.text },
  colorDotSmall: { width: 8, height: 8, borderRadius: 4 },
  qtyRow: { flexDirection: 'row', alignItems: 'center', gap: 16, marginTop: 4 },
  qtyBtn: { width: 36, height: 36, borderRadius: 18, backgroundColor: '#F0EDE8', alignItems: 'center', justifyContent: 'center', borderWidth: 1, borderColor: C.border },
  qtyBtnText: { fontFamily: Fonts.bodyBold, fontSize: 20, color: C.text, lineHeight: 24 },
  qtyVal: { fontFamily: Fonts.bodyBold, fontSize: 20, color: C.text, minWidth: 32, textAlign: 'center' },
  starsRow: { flexDirection: 'row', gap: 6, marginTop: 4 },
  modalActions: { flexDirection: 'row', gap: 10, marginTop: 16 },
  cancelBtn: { flex: 1, borderRadius: 12, paddingVertical: 13, alignItems: 'center', backgroundColor: C.white, borderWidth: 1.5, borderColor: C.border },
  cancelBtnText: { fontFamily: Fonts.bodySemi, fontSize: 14, color: C.muted },
  saveBtn: { flex: 2, borderRadius: 12, paddingVertical: 13, alignItems: 'center', backgroundColor: C.wine },
  saveBtnText: { fontFamily: Fonts.bodyBold, fontSize: 14, color: '#fff' },
});
