import { useCallback, useEffect, useState } from 'react';
import {
  ActivityIndicator, Alert, Image, Linking, Modal, Pressable,
  Platform, ScrollView, StyleSheet, Text, TextInput, View,
} from 'react-native';
import { useFocusEffect, useLocalSearchParams, useRouter } from 'expo-router';
import Svg, { Path } from 'react-native-svg';
import { supabase } from '@/lib/supabase';
import { getChatJson } from '@/lib/aiService';
import { useUserStore } from '@/store/useUserStore';
import { LESSONS } from '@/data/lessons';
import Avatar from '@/components/Avatar';
import Mascot from '@/components/Mascot';
import {
  BellIcon, BottleIcon, ChatIcon, CrownIcon, DocIcon, FlameIcon, FriendsIcon, GlassIcon,
  HeartIcon, LockIcon, LogoutIcon, RefreshIcon, SettingsIcon, TrashIcon, TrophyIcon,
  ChartIcon,
} from '@/components/UiIcons';
import FriendsView from '@/components/social/FriendsView';
import StatsView from '@/components/social/StatsView';
import FavoritesView from '@/components/social/FavoritesView';
import WineAutocomplete from '@/components/WineAutocomplete';
import { fetchIncomingRequests } from '@/lib/friendsService';
import { EVENT_LESSONS, formatEventDate, getActiveEvents } from '@/data/events';
import { unregisterPushToken } from '@/lib/notifications';
import {
  averageStars, deleteTastingSession, fetchTastingHistory, sessionHaystack, tastingTitle,
  type TastingSessionRecord,
} from '@/lib/tastingHistoryService';
import { Fonts } from '@/constants/fonts';
import { TAB_BAR_BOTTOM_RESERVE } from '@/constants/tabBarStyle';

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
  vintage: string | null;
  drink_before: string | null;
  comment: string | null;
}

type TastingHistoryEntry = TastingSessionRecord;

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
  wine_region: '', quantity: 1, vintage: '', drink_before: '', comment: '', photoUri: '', photoB64: '',
};

interface WineAutoFill {
  wine_name: string | null;
  wine_region: string | null;
  wine_color: '' | 'rouge' | 'blanc' | 'rosé' | 'bulles' | 'autre';
  vintage: string | null;
  drink_before: string | null;
}

async function identifyWineForCave(opts: { photoB64?: string; wineName?: string; tier?: 'mini' | 'full' }): Promise<WineAutoFill> {
  const info = opts.photoB64
    ? 'Voici la photo d\'une bouteille de vin.'
    : `Nom saisi par l'utilisateur : "${opts.wineName}".`;

  const prompt = `Tu es un sommelier expert. ${info}
Identifie ce vin et complète sa fiche.
Réponds UNIQUEMENT en JSON avec cette structure :
{"wine_name":"Nom complet (domaine + appellation), sans millésime inventé. null si impossible","wine_region":"Région / appellation d'origine","wine_color":"une de ces valeurs : rouge | blanc | rosé | bulles | autre","vintage":"année de la bouteille (millésime réellement lisible sur l'étiquette), au format AAAA. null si aucune année n'est visible","drink_before":"année à partir de laquelle le vin n'est plus bon (consommation optimale), au format AAAA. null si inconnu"}
Règles :
- Donne le nom le plus probable même si l'étiquette est partiellement lisible.
- wine_color et wine_region sont déduits de l'étiquette ou du nom.
- vintage = l'année IMPRIMÉE sur la bouteille (ex. 2022). Ne l'invente pas : si l'étiquette ne montre pas d'année, mets null.
- drink_before = l'année limite jusqu'à laquelle il faut boire le vin (ex. 2030). C'est DIFFÉRENT de vintage. Ne mets jamais la même valeur dans les deux.
- drink_before : un vin récent se boit plutôt jeune. null si tu ne peux pas l'estimer.`;

  const userContent: any = opts.photoB64
    ? [
        { type: 'text', text: prompt },
        { type: 'image_url', image_url: { url: `data:image/jpeg;base64,${opts.photoB64}`, detail: 'auto' } },
      ]
    : prompt;

  const parsed = await getChatJson<any>({
    tier: opts.tier ?? 'mini',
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

  const vg = parsed.vintage ? String(parsed.vintage).replace(/\D/g, '').slice(0, 4) : '';
  const vintage = vg.length === 4 ? vg : null;

  return {
    wine_name: typeof parsed.wine_name === 'string' && parsed.wine_name.trim() ? parsed.wine_name.trim() : null,
    wine_region: typeof parsed.wine_region === 'string' && parsed.wine_region.trim() ? parsed.wine_region.trim() : null,
    wine_color,
    vintage,
    drink_before,
  };
}

// ── Vues du profil ────────────────────────────────────────────────────────────
type ProfileView =
  | 'menu' | 'amis' | 'cave' | 'degustations' | 'badges'
  | 'stats' | 'favoris' | 'parametres';

const PROFILE_VIEWS: ProfileView[] = [
  'menu', 'amis', 'cave', 'degustations', 'badges', 'stats', 'favoris', 'parametres',
];

function isProfileView(v: string | undefined): v is ProfileView {
  return !!v && (PROFILE_VIEWS as string[]).includes(v);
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
  const [tastingSearch, setTastingSearch] = useState('');
  const [tastingFilter, setTastingFilter] = useState<'all' | 'rated' | 'month' | 'lessons'>('all');
  const [tastingSort, setTastingSort] = useState<'recent' | 'stars'>('recent');
  const [loadingTastings, setLoadingTastings] = useState(true);
  const [activeView, setActiveView] = useState<ProfileView>('menu');
  const params = useLocalSearchParams<{ view?: string }>();
  const [showModal, setShowModal] = useState(false);
  const [editingEntry, setEditingEntry] = useState<CaveEntry | null>(null);
  const [sortBy, setSortBy] = useState<'date' | 'stars' | 'region'>('date');
  const [filterColor, setFilterColor] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [form, setForm] = useState({ ...EMPTY_FORM });
  const [formLoading, setFormLoading] = useState(false);
  const [manageLoading, setManageLoading] = useState(false);
  const [aiLoading, setAILoading] = useState(false);
  const [pendingRequests, setPendingRequests] = useState(0);

  useFocusEffect(useCallback(() => {
    loadCave(); loadTastingHistory(); loadPendingCount();
    // Rafraîchit le flag admin (pour voir le menu sans reconnexion)
    if (profile?.id) {
      (async () => {
        try {
          const { data } = await supabase.from('profiles').select('is_admin').eq('id', profile.id).maybeSingle();
          if (data && (data.is_admin ?? false) !== (profile?.isAdmin ?? false)) {
            updateProfile({ isAdmin: data.is_admin ?? false });
          }
        } catch (_) {}
      })();
    }
  }, [profile?.id]));

  // Navigation directe vers une vue (depuis l'accueil) : ?view=cave
  useEffect(() => {
    if (isProfileView(params.view)) setActiveView(params.view);
  }, [params.view]);

  async function loadPendingCount() {
    if (!profile?.id) return;
    try {
      const inc = await fetchIncomingRequests(profile.id);
      setPendingRequests(inc.length);
    } catch (err) { console.error('loadPendingCount:', err); }
  }

  // ── Cave ──────────────────────────────────────────────────────────────────
  async function loadCave() {
    if (!profile?.id) return;
    setLoadingCave(true);
    try {
      const applyFilters = (q: any) => q
        .eq('tasting_sessions.user_id', profile.id)
        .eq('tasting_sessions.course_id', 'manual')
        .not('wine_name', 'is', null)
        .order('created_at', { ascending: false });

      let result = await applyFilters(
        supabase.from('tasting_bottles').select(
          `id, wine_name, photo_url, stars, ai_feedback, eye_notes, nose_notes, mouth_notes, wine_color, wine_region, quantity, vintage, drink_before, comment, created_at, tasting_sessions!inner(course_id, user_id)`,
        ),
      );
      if (result.error) {
        // Migration 028 pas encore appliquée : on continue sans la colonne vintage.
        console.warn('[cave] colonne vintage absente (appliquer 028_cave_vintage.sql)', result.error.message);
        result = await applyFilters(
          supabase.from('tasting_bottles').select(
            `id, wine_name, photo_url, stars, ai_feedback, eye_notes, nose_notes, mouth_notes, wine_color, wine_region, quantity, drink_before, comment, created_at, tasting_sessions!inner(course_id, user_id)`,
          ),
        );
      }
      const data = result.data;
      setCave((data ?? []).map((row: any) => ({
        id: row.id, wine_name: row.wine_name, photo_url: row.photo_url, stars: row.stars,
        ai_feedback: row.ai_feedback, course_id: row.tasting_sessions?.course_id ?? 'manual',
        created_at: row.created_at, eye_notes: row.eye_notes, nose_notes: row.nose_notes,
        mouth_notes: row.mouth_notes, wine_color: row.wine_color, wine_region: row.wine_region,
        quantity: row.quantity ?? 1, vintage: row.vintage ?? null,
        drink_before: row.drink_before, comment: row.comment,
      })));
    } catch (err) { console.error('loadCave:', err); }
    finally { setLoadingCave(false); }
  }

  async function loadTastingHistory() {
    if (!profile?.id) return;
    setLoadingTastings(true);
    try {
      setTastingHistory(await fetchTastingHistory(profile.id));
    } catch (err: any) {
      console.error('loadTastingHistory:', err);
    }
    finally { setLoadingTastings(false); }
  }

  function confirmDeleteTasting(entry: TastingSessionRecord) {
    Alert.alert(
      'Supprimer cette dégustation ?',
      'Le commentaire, les notes et la conversation avec Goutte seront définitivement effacés. Le post partagé dans le feed sera aussi retiré.',
      [
        { text: 'Annuler', style: 'cancel' },
        {
          text: 'Supprimer',
          style: 'destructive',
          onPress: async () => {
            try {
              await deleteTastingSession(entry.id);
              setTastingHistory((history) => history.filter((e) => e.id !== entry.id));
            } catch (err: any) {
              Alert.alert('Erreur', err?.message ?? 'Impossible de supprimer cette dégustation.');
            }
          },
        },
      ]
    );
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
      vintage: entry.vintage ?? '',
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
        vintage: form.vintage.trim() || null,
        drink_before: form.drink_before ? `${form.drink_before}-01-01` : null,
        comment: form.comment.trim() || null,
        eye_notes: form.eye_notes.trim() || null,
        nose_notes: form.nose_notes.trim() || null,
        mouth_notes: form.mouth_notes.trim() || null,
      };
      // Fallback si la migration 028 n'a pas encore été appliquée.
      const payloadLegacy: Record<string, any> = { ...payload };
      delete payloadLegacy.vintage;

      if (editingEntry) {
        let { error } = await supabase.from('tasting_bottles').update(payload).eq('id', editingEntry.id);
        if (error && /vintage/i.test(error.message)) {
          console.warn('[cave] migration 028 manquante, sauvegarde sans vintage');
          ({ error } = await supabase.from('tasting_bottles').update(payloadLegacy).eq('id', editingEntry.id));
        }
        if (error) throw error;
      } else {
        const { data: sess, error: se } = await supabase
          .from('tasting_sessions')
          .insert({ user_id: profile.id, course_id: 'manual', bottle_count: 1, status: 'completed' })
          .select('id').single();
        if (se) throw se;
        let { error: be } = await supabase.from('tasting_bottles').insert({
          ...payload, session_id: sess.id, user_id: profile.id,
          position: 1, overall_notes: form.overall_notes.trim() || null,
        });
        if (be && /vintage/i.test(be.message)) {
          console.warn('[cave] migration 028 manquante, sauvegarde sans vintage');
          ({ error: be } = await supabase.from('tasting_bottles').insert({
            ...payloadLegacy, session_id: sess.id, user_id: profile.id,
            position: 1, overall_notes: form.overall_notes.trim() || null,
          }));
        }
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
      let result: WineAutoFill | null = null;
      try {
        result = await identifyWineForCave({
          photoB64: form.photoB64 || undefined,
          wineName: form.wine_name.trim(),
          tier: 'mini',
        });
      } catch (e) {
        result = await identifyWineForCave({
          photoB64: form.photoB64 || undefined,
          wineName: form.wine_name.trim(),
          tier: 'full',
        });
      }
      setForm(f => ({
        ...f,
        wine_name: result!.wine_name ?? f.wine_name,
        wine_region: result!.wine_region ?? f.wine_region,
        wine_color: result!.wine_color || f.wine_color,
        vintage: result!.vintage ?? f.vintage,
        drink_before: result!.drink_before ?? f.drink_before,
      }));
    } catch (err: any) {
      Alert.alert('Impossible d\'identifier le vin', err?.message ?? 'Réessaie dans un instant.');
    } finally {
      setAILoading(false);
    }
  }

  async function handleRemoveBottle(entry: CaveEntry, removeAll: boolean) {
    const qty = entry.quantity ?? 1;
    try {
      if (removeAll || qty <= 1) {
        const { error } = await supabase.from('tasting_bottles').delete().eq('id', entry.id);
        if (error) throw error;
      } else {
        // On ne retire qu'une bouteille du stock, la fiche reste dans la cave.
        const { error } = await supabase
          .from('tasting_bottles')
          .update({ quantity: qty - 1 })
          .eq('id', entry.id);
        if (error) throw error;
      }
      await loadCave();
    } catch (err: any) {
      Alert.alert('Erreur', err?.message ?? 'Impossible de supprimer la bouteille.');
    }
  }

  // ── Abonnement ────────────────────────────────────────────────────────────
  async function handleManageSubscription() {
    if (!profile?.id) return;
    if (Platform.OS === 'ios') {
      Alert.alert(
        'Abonnement App Store',
        'La gestion de ton abonnement se fait dans les Réglages Apple : Réglages > ton nom > Abonnements.',
      );
      return;
    }

    // Android : abonnements gérés dans le Google Play Store
    setManageLoading(true);
    try {
      await Linking.openURL('https://play.google.com/store/account/subscriptions');
    } catch (err: any) {
      const support = process.env.EXPO_PUBLIC_SUPPORT_EMAIL ?? 'support@rovinna.be';
      Alert.alert(
        'Impossible d\'ouvrir le Play Store',
        err?.message ?? 'Ouvre le Play Store > Paiements et abonnements > Abonnements.',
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
        // Retirer le token push de CET appareil (sinon le prochain
        // compte connecté ici recevra les notifs de l'ancien)
        await unregisterPushToken();
        await supabase.auth.signOut(); logout();
      }},
    ]);
  }

  // ── Suppression de compte (exigée par Apple, irréversible) ────────────────
  const [deletingAccount, setDeletingAccount] = useState(false);

  async function handleDeleteAccount() {
    Alert.alert(
      'Supprimer mon compte ?',
      'Ton profil, ta cave, tes dégustations, tes posts et tes badges seront définitivement effacés. Irréversible.',
      [
        { text: 'Annuler', style: 'cancel' },
        {
          text: 'Supprimer',
          style: 'destructive',
          onPress: () => {
            Alert.alert(
              'Dernière confirmation',
              'Vraiment ? Il n\u2019y aura aucun retour en arrière possible.',
              [
                { text: 'Annuler', style: 'cancel' },
                {
                  text: 'Oui, tout supprimer',
                  style: 'destructive',
                  onPress: async () => {
                    setDeletingAccount(true);
                    try {
                      const { data, error } = await supabase.functions.invoke('delete-account', {});
                      if (error) {
                        // Supabase masque le vrai message dans error.message :
                        // on tente de récupérer le corps de la réponse.
                        let msg = error.message;
                        try {
                          const ctx = (error as any)?.context;
                          if (ctx && typeof ctx.json === 'function') {
                            const body = await ctx.json();
                            if (body?.error) msg = body.error;
                          } else if (data?.error) {
                            msg = data.error;
                          }
                        } catch (_) {}
                        throw new Error(msg);
                      }
                      await unregisterPushToken().catch(() => {});
                      await supabase.auth.signOut().catch(() => {});
                      logout();
                      router.replace('/(auth)' as any);
                    } catch (err: any) {
                      Alert.alert('Erreur', err?.message ?? 'Suppression impossible pour le moment.');
                    } finally {
                      setDeletingAccount(false);
                    }
                  },
                },
              ]
            );
          },
        },
      ]
    );
  }
  const xp = profile?.xp ?? 0;
  const streak = profile?.streak ?? 0;
  const drops = profile?.drops ?? 0;
  const completedCount = profile?.lessonsCompleted?.length ?? 0;
  const isPremium = profile?.isPremium ?? false;

  // ── Dégustations : recherche, filtres, tri et statistiques ─────────────────
  const tastingQuery = tastingSearch.trim().toLowerCase();
  const monthStart = new Date();
  monthStart.setDate(1);
  monthStart.setHours(0, 0, 0, 0);

  const filteredTastings = tastingHistory
    .filter((entry) => {
      if (tastingFilter === 'rated' && !entry.bottles.some((b) => (b.stars ?? 0) > 0)) return false;
      if (tastingFilter === 'lessons' && (!entry.course_id || entry.course_id === 'libre')) return false;
      if (tastingFilter === 'month' && new Date(entry.created_at).getTime() < monthStart.getTime()) return false;
      if (!tastingQuery) return true;
      const lessonTitle = LESSONS.find((l) => l.id === entry.course_id)?.title ?? '';
      const haystack = `${sessionHaystack(entry)} ${COURSE_LABELS[entry.course_id] ?? ''} ${lessonTitle}`;
      return haystack.toLowerCase().includes(tastingQuery);
    })
    .sort((a, b) => {
      if (tastingSort === 'stars') return averageStars(b) - averageStars(a);
      return new Date(b.created_at).getTime() - new Date(a.created_at).getTime();
    });

  const ratedTastingBottles = tastingHistory.reduce<{ stars: number | null }[]>(
    (all, e) => all.concat(e.bottles),
    []
  ).filter((b) => (b.stars ?? 0) > 0);
  const averageTastingStars = ratedTastingBottles.length > 0
    ? ratedTastingBottles.reduce((sum, b) => sum + (b.stars ?? 0), 0) / ratedTastingBottles.length
    : 0;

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
            {profile?.isAdmin && (
              <View style={[S.premiumBadge, { backgroundColor: '#6A1B9A' }]}>
                <Text style={S.premiumBadgeText}>Admin</Text>
              </View>
            )}
          </View>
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

      <ScrollView
        style={S.scroll}
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{ paddingTop: 16, paddingBottom: TAB_BAR_BOTTOM_RESERVE + 16 }}
      >

        {/* ══ MENU ──────────────────────────────────────────────────────────── */}
        {activeView === 'menu' && (
          <View style={S.section}>
            <ProfileMenu
              pendingRequests={pendingRequests}
              isPremium={isPremium}
              isAdmin={profile?.isAdmin === true}
              onSelect={setActiveView}
              onPremium={() => router.push('/premium' as any)}
              onAdmin={() => router.push('/admin' as any)}
              onLogout={handleLogout}
            />
            <View style={{ height: 24 }} />
          </View>
        )}

        {activeView !== 'menu' && (
          <View style={S.subHeaderRow}>
            <Pressable style={S.backToMenu} onPress={() => setActiveView('menu')}>
              <Text style={S.backToMenuArrow}>‹</Text>
              <Text style={S.backToMenuText}>Menu</Text>
            </Pressable>
            {activeView === 'degustations' && (
              <Pressable style={S.startTastingBtn} onPress={() => router.push('/tasting/libre' as any)}>
                <GlassIcon size={15} color="#fff" />
                <Text style={S.startTastingBtnText}>Déguster</Text>
              </Pressable>
            )}
          </View>
        )}

        {/* ══ AMIS ════════════════════════════════════════════════════════════ */}
        {activeView === 'amis' && profile?.id && (
          <View style={S.section}>
            <FriendsView myId={profile.id} onChanged={loadPendingCount} />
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
                    <Text style={S.premiumCardTitle}>Rovinna Premium actif</Text>
                    <View style={S.premiumActiveBadge}><Text style={S.premiumActiveBadgeText}>Actif</Text></View>
                  </View>
                  <Text style={S.premiumCardSub}>Sommelier IA · Dégustations IA · Recherches illimitées</Text>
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
                    <Text style={S.upgradeSub}>Sommelier IA · Dégustations IA · Sans engagement</Text>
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
                sub={process.env.EXPO_PUBLIC_SUPPORT_EMAIL ?? 'support@rovinna.be'}
                onPress={async () => {
                  const email = process.env.EXPO_PUBLIC_SUPPORT_EMAIL ?? 'support@rovinna.be';
                  const subject = encodeURIComponent('Support Rovinna');
                  const body = encodeURIComponent(
                    `Bonjour,\n\nJe contacte le support Rovinna concernant :\n\n[Décris ton problème ici]\n\n---\nUtilisateur : @${profile?.username ?? ''}\nVersion : 1.0.0`
                  );
                  try {
                    await Linking.openURL(`mailto:${email}?subject=${subject}&body=${body}`);
                  } catch (e) {
                    Alert.alert("Erreur", "Impossible d'ouvrir l'application mail. Ecris-nous directement a " + email);
                  }
                }}
              />
              <Row icon={<LogoutIcon size={20} color="#C62828" />} label="Se déconnecter" onPress={handleLogout} danger />
            </View>

            {/* Zone dangereuse — réinitialisation + suppression, bien distinctes */}
            <View style={S.dangerZone}>
              <Text style={S.dangerZoneTitle}>Zone dangereuse</Text>
              <Pressable style={S.resetProgressBtn} onPress={handleResetProgress}>
                <RefreshIcon size={20} color="#E65100" />
                <View style={{ flex: 1 }}>
                  <Text style={S.resetProgressText}>Réinitialiser la progression</Text>
                  <Text style={S.resetProgressSub}>XP, leçons, cave, examens</Text>
                </View>
              </Pressable>
              <Pressable
                style={[S.deleteAccountBtn, deletingAccount && S.deleteAccountBtnDisabled]}
                onPress={() => { if (!deletingAccount) void handleDeleteAccount(); }}
                disabled={deletingAccount}
              >
                <TrashIcon size={20} color="#fff" />
                <View style={{ flex: 1 }}>
                  <Text style={S.deleteAccountText}>
                    {deletingAccount ? 'Suppression...' : 'Supprimer mon compte'}
                  </Text>
                  <Text style={S.deleteAccountSub}>Irréversible : tout est effacé</Text>
                </View>
              </Pressable>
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
                <Pressable style={S.ctaBtn} onPress={openAdd}>
                  <Text style={S.ctaBtnText}>+ Ajouter un vin</Text>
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
                  <CaveCard
                    key={entry.id}
                    entry={entry}
                    onEdit={() => openEdit(entry)}
                    onRemove={(all) => handleRemoveBottle(entry, all)}
                    onTaste={() => router.push(`/tasting/libre?wine=${encodeURIComponent(entry.wine_name ?? '')}` as any)}
                    onDiscuss={() => router.push({
                      pathname: '/(tabs)/chat',
                      params: {
                        wineName: entry.wine_name ?? '',
                        wineColor: entry.wine_color ?? '',
                        wineRegion: entry.wine_region ?? '',
                      },
                    } as any)}
                  />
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
                <Text style={S.caveTitle}>Dégustations</Text>
                <Text style={S.caveSub}>
                  Commentaires complets, notes et conversation avec Goutte.
                </Text>
              </View>
            </View>

            {/* Statistiques */}
            {tastingHistory.length > 0 && (
              <View style={S.tastingStats}>
                {[
                  { val: String(tastingHistory.length), label: 'Dégustations' },
                  { val: averageTastingStars > 0 ? averageTastingStars.toFixed(1) : '—', label: 'Note moy.' },
                ].map((stat) => (
                  <View key={stat.label} style={S.tastingStat}>
                    <Text style={S.tastingStatVal}>{stat.val}</Text>
                    <Text style={S.tastingStatLabel}>{stat.label}</Text>
                  </View>
                ))}
              </View>
            )}

            {/* Recherche */}
            <View style={S.searchBar}>
              <Text style={S.searchIcon}>⌕</Text>
              <TextInput
                style={S.searchInput}
                placeholder="Vin, commentaire, arôme, leçon..."
                placeholderTextColor="#C8B4BB"
                value={tastingSearch}
                onChangeText={setTastingSearch}
              />
              {tastingSearch.length > 0 && (
                <Pressable onPress={() => setTastingSearch('')}>
                  <Text style={S.searchClear}>✕</Text>
                </Pressable>
              )}
            </View>

            {/* Filtres */}
            <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={S.filtersRow}>
              {([
                ['all', 'Tout'],
                ['rated', 'Notées'],
                ['month', 'Ce mois'],
                ['lessons', 'Leçons'],
              ] as const).map(([key, label]) => (
                <Pressable
                  key={key}
                  style={[S.filterPill, tastingFilter === key && S.filterPillActive]}
                  onPress={() => setTastingFilter(key)}
                >
                  <Text style={[S.filterPillText, tastingFilter === key && S.filterPillTextActive]}>
                    {label}
                  </Text>
                </Pressable>
              ))}
            </ScrollView>

            {/* Tri + compteur */}
            <View style={S.tastingToolbar}>
              <Text style={S.tastingResultCount}>
                {filteredTastings.length} résultat{filteredTastings.length !== 1 ? 's' : ''}
              </Text>
              <View style={S.sortRow}>
                {([['recent', 'Récentes'], ['stars', 'Mieux notées']] as const).map(([key, label]) => (
                  <Pressable
                    key={key}
                    style={[S.sortPill, tastingSort === key && S.sortPillActive]}
                    onPress={() => setTastingSort(key)}
                  >
                    <Text style={[S.sortPillText, tastingSort === key && S.sortPillTextActive]}>
                      {label}
                    </Text>
                  </Pressable>
                ))}
              </View>
            </View>

            {loadingTastings ? (
              <View style={S.emptyState}><ActivityIndicator color="#8B0030" /><Text style={S.emptyText}>Chargement...</Text></View>
            ) : tastingHistory.length === 0 ? (
              <View style={S.emptyState}>
                <Text style={S.emptyTitle}>Aucune dégustation</Text>
                <Text style={S.emptyText}>
                  Lance une dégustation libre, ou fais-la depuis une leçon. Ton historique apparaîtra ici.
                </Text>
              </View>
            ) : filteredTastings.length === 0 ? (
              <View style={S.emptyState}>
                <Mascot size={64} mood="thinking" />
                <Text style={S.emptyTitle}>Aucun résultat</Text>
                <Text style={S.emptyText}>
                  Essaie un autre vin, un mot du commentaire ou retire les filtres.
                </Text>
                <Pressable
                  style={S.ctaBtn}
                  onPress={() => { setTastingSearch(''); setTastingFilter('all'); }}
                >
                  <Text style={S.ctaBtnText}>Tout afficher</Text>
                </Pressable>
              </View>
            ) : (
              filteredTastings.map((entry) => (
                <TastingHistoryCard
                  key={entry.id}
                  entry={entry}
                  onOpen={() => router.push(`/tasting/detail/${entry.id}` as any)}
                  onDelete={() => confirmDeleteTasting(entry)}
                />
              ))
            )}
          </View>
        )}

        <View style={{ height: 40 }} />
      </ScrollView>

      {/* ══ MODAL AJOUT / MODIFICATION ══════════════════════════════════════ */}
      <Modal visible={showModal} transparent animationType="slide" onRequestClose={() => { setShowModal(false); setEditingEntry(null); setForm({ ...EMPTY_FORM }); }}>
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
            <Text style={[S.fieldLabel, { marginTop: 8 }]}>Nom du vin *</Text>
            <Pressable
              style={[S.aiChip, aiLoading && { opacity: 0.7 }]}
              onPress={handleAIFill}
              disabled={aiLoading}
            >
              {aiLoading
                ? <ActivityIndicator size="small" color="#fff" />
                : (
                  <>
                    <Text style={S.aiChipIcon}>✨</Text>
                    <Text style={S.aiChipText}>
                      {isPremium ? 'Remplir avec l\'IA' : 'Remplir avec l\'IA · Premium'}
                    </Text>
                  </>
                )}
            </Pressable>
            <WineAutocomplete
              value={form.wine_name}
              onChangeText={(v) => setForm((f) => ({ ...f, wine_name: v }))}
              placeholder="Ex : Chablis Drouhin-Vaudon 2022"
            />
            {isPremium && !aiLoading && (
              <Text style={S.aiHint}>
                {form.photoB64
                  ? 'L\'IA analyse la photo pour remplir nom, région, millésime et année de consommation.'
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

            {/* Millésime de la bouteille */}
            <Text style={S.fieldLabel}>Millésime (date de la bouteille)</Text>
            <TextInput style={S.fieldInput} placeholder="Ex : 2022" placeholderTextColor="#C8B4BB" keyboardType="numeric" maxLength={4} value={form.vintage} onChangeText={v => setForm(f => ({ ...f, vintage: v }))} />

            {/* À boire avant */}
            <Text style={S.fieldLabel}>À boire avant (année)</Text>
            <TextInput style={S.fieldInput} placeholder="Ex : 2027" placeholderTextColor="#C8B4BB" keyboardType="numeric" maxLength={4} value={form.drink_before} onChangeText={v => setForm(f => ({ ...f, drink_before: v }))} />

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
      </Modal>
    </View>
  );
}

// ── CaveCard ──────────────────────────────────────────────────────────────────
function wineVintage(name: string | null | undefined): string | null {
  const match = name?.match(/\b(19|20)\d{2}\b/);
  return match ? match[0] : null;
}

function CaveCard({
  entry, onEdit, onRemove, onTaste, onDiscuss,
}: {
  entry: CaveEntry;
  onEdit: () => void;
  onRemove: (all: boolean) => void;
  onTaste: () => void;
  onDiscuss: () => void;
}) {
  const [expanded, setExpanded] = useState(false);
  const [showActions, setShowActions] = useState(false);
  const date = new Date(entry.created_at).toLocaleDateString('fr-FR', { day: 'numeric', month: 'short', year: 'numeric' });
  const vintage = entry.vintage ?? wineVintage(entry.wine_name);
  const qty = entry.quantity ?? 1;

  return (
    <>
      <Pressable style={S.caveCard} onPress={() => setShowActions(true)}>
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
              {vintage && <Text style={S.caveMeta}>· Millésime {vintage}</Text>}
              {entry.drink_before && <Text style={S.caveMeta}>· avant {new Date(entry.drink_before).getFullYear()}</Text>}
            </View>
            {entry.stars && (
              <Text style={S.caveStars}>{'★'.repeat(entry.stars)}{'☆'.repeat(5 - entry.stars)}</Text>
            )}
          </View>
          <Pressable hitSlop={12} onPress={(e) => { e.stopPropagation(); setExpanded(v => !v); }}>
            <Text style={S.expandChevron}>{expanded ? '▲' : '▼'}</Text>
          </Pressable>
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
          </View>
        )}
      </Pressable>

      {showActions && (
        <Modal
          visible
          transparent
          animationType="fade"
          onRequestClose={() => setShowActions(false)}
        >
          <Pressable style={S.actionBackdrop} onPress={() => setShowActions(false)}>
            <View style={S.actionSheet}>
              <Pressable style={[S.actionBtn, S.actionPrimary]} onPress={() => { setShowActions(false); onTaste(); }}>
                <Text style={[S.actionBtnText, S.actionPrimaryText]}>Déguster ce vin</Text>
              </Pressable>
              <Pressable style={S.actionBtn} onPress={() => { setShowActions(false); onDiscuss(); }}>
                <Text style={S.actionBtnText}>Discuter avec le sommelier IA</Text>
              </Pressable>
              <Pressable style={S.actionBtn} onPress={() => { setShowActions(false); onEdit(); }}>
                <Text style={S.actionBtnText}>Noter / modifier ce vin</Text>
              </Pressable>
              {qty > 1 && (
                <Pressable style={S.actionBtn} onPress={() => { setShowActions(false); onRemove(false); }}>
                  <Text style={[S.actionBtnText, S.actionDangerText]}>
                    Supprimer 1 bouteille (reste {qty - 1})
                  </Text>
                </Pressable>
              )}
              <Pressable style={S.actionBtn} onPress={() => { setShowActions(false); onRemove(true); }}>
                <Text style={[S.actionBtnText, S.actionDangerText]}>
                  {qty > 1 ? `Supprimer les ${qty} bouteilles` : 'Supprimer de la cave'}
                </Text>
              </Pressable>
              <Pressable style={[S.actionBtn, S.actionCancel]} onPress={() => setShowActions(false)}>
                <Text style={S.actionCancelText}>Annuler</Text>
              </Pressable>
            </View>
          </Pressable>
        </Modal>
      )}
    </>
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
function TastingHistoryCard({ entry, onOpen, onDelete }: {
  entry: TastingHistoryEntry; onOpen: () => void; onDelete: () => void;
}) {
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
  const avgStars = averageStars(entry);
  const comment = first?.comment?.trim() ?? '';
  const transcriptCount = entry.bottles.reduce(
    (total, b) => total + (b.chat_transcript?.length ?? 0),
    0
  );

  return (
    <Pressable style={({ pressed }) => [S.tastingCard, pressed && { opacity: 0.85 }]} onPress={onOpen}>
      <View style={S.tastingCardTop}>
        <View style={[S.tastingDot, { backgroundColor: color }]} />
        <View style={{ flex: 1 }}>
          <Text style={[S.tastingTitle, { color }]} numberOfLines={1}>{title}</Text>
          <Text style={S.tastingDate} numberOfLines={1}>{subtitle} · {date}</Text>
        </View>
        {avgStars > 0 ? (
          <Text style={S.tastingBottleStars}>{'★'.repeat(avgStars)}<Text style={S.tastingStarsEmpty}>{'☆'.repeat(5 - avgStars)}</Text></Text>
        ) : (
          <Text style={S.tastingNotRated}>non noté</Text>
        )}
      </View>

      {!!comment && (
        <Text style={S.tastingCardComment} numberOfLines={5}>“{comment}”</Text>
      )}

      <View style={S.tastingCardFooter}>
        <Text style={S.tastingCardMeta}>
          {entry.bottles.length} vin{entry.bottles.length !== 1 ? 's' : ''}
          {transcriptCount > 0 ? ` · ${transcriptCount} messages avec Goutte` : ''}
        </Text>
        <View style={S.tastingCardActions}>
          <Text style={S.tastingCardLink}>Voir la dégustation</Text>
          <Pressable
            style={S.tastingDeleteBtn}
            onPress={onDelete}
            hitSlop={10}
            accessibilityLabel="Supprimer cette dégustation"
          >
            <TrashIcon size={16} color="#C62828" />
          </Pressable>
        </View>
      </View>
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

// ── Menu du profil (liste inline, remplace l'ancien tiroir) ────────────────────
function ProfileMenu({ pendingRequests, isPremium, isAdmin, onSelect, onPremium, onAdmin, onLogout }: {
  pendingRequests: number;
  isPremium: boolean;
  isAdmin?: boolean;
  onSelect: (view: ProfileView) => void;
  onPremium: () => void;
  onAdmin: () => void;
  onLogout: () => void;
}) {
  const entries: {
    view?: ProfileView; icon: React.ReactNode; label: string; badge?: number;
  }[] = [
    { view: 'amis', icon: <FriendsIcon size={21} />, label: 'Mes amis', badge: pendingRequests },
    { view: 'cave', icon: <BottleIcon size={21} />, label: 'Ma cave' },
    { view: 'degustations', icon: <GlassIcon size={21} />, label: 'Dégustations' },
    { view: 'badges', icon: <TrophyIcon size={21} />, label: 'Badges' },
    { view: 'stats', icon: <ChartIcon size={21} />, label: 'Statistiques' },
    { view: 'favoris', icon: <HeartIcon size={21} />, label: 'Favoris' },
    { view: 'parametres', icon: <SettingsIcon size={21} />, label: 'Paramètres' },
  ];

  return (
    <View style={{ gap: 2 }}>
      {entries.map((e) => (
        <Pressable key={e.label} style={S.menuEntry} onPress={() => e.view && onSelect(e.view)}>
          {e.icon}
          <Text style={S.menuLabel}>{e.label}</Text>
          {(e.badge ?? 0) > 0 && (
            <View style={S.menuBadge}>
              <Text style={S.menuBadgeText}>{e.badge}</Text>
            </View>
          )}
          <Text style={S.menuChevron}>›</Text>
        </Pressable>
      ))}
      {isAdmin && (
        <Pressable style={[S.menuEntry, { backgroundColor: '#F3E5F5', borderColor: '#CE93D8' }]} onPress={onAdmin}>
          <Text style={{ fontSize: 20 }}>🛡️</Text>
          <Text style={[S.menuLabel, { color: '#6A1B9A' }]}>Modération (admin)</Text>
          <Text style={S.menuChevron}>›</Text>
        </Pressable>
      )}
      {!isPremium && (
        <Pressable style={S.menuPremium} onPress={onPremium}>
          <CrownIcon size={20} color="#C0A060" />
          <Text style={S.menuPremiumText}>Passer à Premium</Text>
        </Pressable>
      )}
      <Pressable style={S.menuLogout} onPress={onLogout}>
        <LogoutIcon size={20} color="#C62828" />
        <Text style={S.menuLogoutText}>Se déconnecter</Text>
      </Pressable>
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
  backToMenu: {
    paddingVertical: 10, paddingHorizontal: 14,
    flexDirection: 'row', alignItems: 'center', gap: 6,
    backgroundColor: '#fff', borderRadius: 12, borderWidth: 1.5, borderColor: '#8B0030',
  },
  backToMenuArrow: { fontFamily: Fonts.bodyBold, fontSize: 18, color: '#8B0030', lineHeight: 18 },
  backToMenuText: { fontFamily: Fonts.bodyBold, fontSize: 14, color: '#8B0030' },
  subHeaderRow: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between',
    marginHorizontal: 16, marginBottom: 8, gap: 8,
  },
  startTastingBtn: {
    flexDirection: 'row', alignItems: 'center', gap: 6,
    backgroundColor: '#8B0030', borderRadius: 12, paddingVertical: 10, paddingHorizontal: 14,
  },
  startTastingBtnText: { fontFamily: Fonts.bodyBold, fontSize: 13, color: '#fff' },
  menuEntry: {
    flexDirection: 'row', alignItems: 'center', gap: 12,
    backgroundColor: '#fff', borderRadius: 14, borderWidth: 1, borderColor: '#E8D5DB',
    paddingHorizontal: 14, paddingVertical: 13,
  },
  menuLabel: { fontFamily: Fonts.bodySemi, fontSize: 14, color: '#1A0008', flex: 1 },
  menuBadge: {
    backgroundColor: '#8B0030', minWidth: 22, height: 22, borderRadius: 11,
    alignItems: 'center', justifyContent: 'center', paddingHorizontal: 6,
  },
  menuBadgeText: { fontFamily: Fonts.bodyBold, fontSize: 11, color: '#fff' },
  menuChevron: { fontFamily: Fonts.bodyBold, fontSize: 20, color: '#C8B4BB' },
  menuPremium: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8,
    backgroundColor: '#1A0008', borderRadius: 14, paddingVertical: 14, marginTop: 8,
  },
  menuPremiumText: { fontFamily: Fonts.bodyBold, fontSize: 14, color: '#F5E6C8' },
  menuLogout: {
    flexDirection: 'row', alignItems: 'center', gap: 12,
    backgroundColor: '#fff', borderRadius: 14, borderWidth: 1, borderColor: '#E8D5DB',
    paddingHorizontal: 14, paddingVertical: 13, marginTop: 8,
  },
  menuLogoutText: { fontFamily: Fonts.bodyBold, fontSize: 14, color: '#C62828', flex: 1 },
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
  dangerZone: { marginTop: 4, gap: 8 },
  dangerZoneTitle: {
    fontFamily: Fonts.bodySemi, fontSize: 11, color: '#C62828',
    textTransform: 'uppercase', letterSpacing: 0.8,
  },
  resetProgressBtn: {
    flexDirection: 'row', alignItems: 'center', gap: 12,
    backgroundColor: '#fff', borderRadius: 14, padding: 16,
    borderWidth: 1.5, borderColor: '#E65100',
  },
  resetProgressText: { fontFamily: Fonts.bodyBold, fontSize: 15, color: '#E65100' },
  resetProgressSub: { fontFamily: Fonts.body, fontSize: 12, color: '#9E8A8F', marginTop: 2 },
  deleteAccountBtn: {
    flexDirection: 'row', alignItems: 'center', gap: 12,
    backgroundColor: '#C62828', borderRadius: 14, padding: 16,
    shadowColor: '#C62828', shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.25, shadowRadius: 6, elevation: 3,
  },
  deleteAccountBtnDisabled: { opacity: 0.6 },
  deleteAccountText: { fontFamily: Fonts.bodyBold, fontSize: 15, color: '#fff' },
  deleteAccountSub: { fontFamily: Fonts.body, fontSize: 12, color: 'rgba(255,255,255,0.8)', marginTop: 2 },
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
  caveMetaRow: { flexDirection: 'row', alignItems: 'center', gap: 6, flexWrap: 'wrap' },
  caveMeta: { fontFamily: Fonts.body, fontSize: 11, color: C.muted },
  actionBackdrop: { flex: 1, backgroundColor: 'rgba(0,0,0,0.45)', justifyContent: 'flex-end' },
  actionSheet: { margin: 16, padding: 12, gap: 8, backgroundColor: C.white, borderRadius: 18 },
  actionBtn: { borderRadius: 12, borderWidth: 1, borderColor: C.border, paddingVertical: 14, alignItems: 'center' },
  actionBtnText: { fontFamily: Fonts.bodySemi, fontSize: 14, color: C.text },
  actionPrimary: { backgroundColor: C.wine, borderColor: C.wine },
  actionPrimaryText: { color: '#fff', fontFamily: Fonts.bodyBold },
  actionCancel: { borderColor: 'transparent', backgroundColor: '#F0EDE8' },
  actionCancelText: { fontFamily: Fonts.bodyBold, fontSize: 14, color: C.muted },
  actionDangerText: { color: C.wine, fontFamily: Fonts.bodyBold },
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
  tastingStarsEmpty: { color: C.border },
  tastingNotRated: { fontFamily: Fonts.bodySemi, fontSize: 10, color: C.muted },
  tastingCardComment: {
    fontFamily: Fonts.body, fontSize: 13, color: C.text, lineHeight: 20,
    fontStyle: 'italic', backgroundColor: '#FBF0F3', borderRadius: 10, padding: 10,
  },
  tastingCardFooter: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 8,
    borderTopWidth: 1, borderTopColor: C.border, paddingTop: 8,
  },
  tastingCardMeta: { fontFamily: Fonts.body, fontSize: 11, color: C.muted, flexShrink: 1 },
  tastingCardActions: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  tastingCardLink: { fontFamily: Fonts.bodySemi, fontSize: 11, color: C.wine },
  tastingDeleteBtn: {
    width: 26, height: 26, borderRadius: 13, alignItems: 'center', justifyContent: 'center',
    backgroundColor: '#FFF5F5', borderWidth: 1, borderColor: '#F3C9C9',
  },

  tastingStats: {
    flexDirection: 'row', backgroundColor: C.white, borderRadius: 14,
    borderWidth: 1, borderColor: C.border, paddingVertical: 12,
  },
  tastingStat: { flex: 1, alignItems: 'center', gap: 1 },
  tastingStatVal: { fontFamily: Fonts.bodyBold, fontSize: 17, color: C.text },
  tastingStatLabel: { fontFamily: Fonts.body, fontSize: 10, color: C.muted },
  tastingToolbar: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 8 },
  tastingResultCount: { fontFamily: Fonts.body, fontSize: 12, color: C.muted },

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
  aiChip: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8,
    borderRadius: 12, backgroundColor: C.wine, paddingHorizontal: 14, paddingVertical: 12,
    minHeight: 44, marginBottom: 10,
    shadowColor: C.wine, shadowOffset: { width: 0, height: 3 }, shadowOpacity: 0.25,
    shadowRadius: 6, elevation: 4,
  },
  aiChipIcon: { fontSize: 16, color: '#fff' },
  aiChipText: { fontFamily: Fonts.bodyBold, fontSize: 14, color: '#fff' },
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
