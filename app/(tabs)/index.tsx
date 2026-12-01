import { useEffect, useRef, useState, useCallback } from 'react';
import {
  ActivityIndicator,
  Animated,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { useRouter, useFocusEffect } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Svg, { Path } from 'react-native-svg';
import { useUserStore } from '@/store/useUserStore';
import Avatar from '@/components/Avatar';
import Mascot from '@/components/Mascot';
import Composer from '@/components/social/Composer';
import FeedPostCard from '@/components/social/FeedPostCard';
import {
  BookIcon, BottleIcon, CameraIcon, ChartIcon, ChatIcon, CrownIcon,
  GlassIcon, HeartIcon, PenIcon,
} from '@/components/UiIcons';
import { daysLeft, getActiveEvents } from '@/data/events';
import { fetchFeed, type FeedPost } from '@/lib/feedService';
import { fetchFriends, type Friend } from '@/lib/friendsService';
import {
  scheduleDropsReminder, scheduleStreakDanger, scheduleSubscriptionEnding,
  mergePrefs,
} from '@/lib/notifications';
import { getLevelInfo } from '@/lib/levels';
import { getPremiumExpiry } from '@/lib/revenuecat';
import { supabase } from '@/lib/supabase';
import { Fonts } from '@/constants/fonts';

function DropIcon({ size = 20, color = '#8B0030' }: { size?: number; color?: string }) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24">
      <Path
        d="M12 2 C12 2 4 10 4 15 C4 19.4 7.6 23 12 23 C16.4 23 20 19.4 20 15 C20 10 12 2 12 2 Z"
        fill={color}
      />
    </Svg>
  );
}

type FeedFilter = 'all' | 'friends' | 'photos' | 'badges';

const FILTERS: { id: FeedFilter; label: string }[] = [
  { id: 'all', label: 'Tout' },
  { id: 'friends', label: 'Amis' },
  { id: 'photos', label: 'Photos' },
  { id: 'badges', label: 'Badges' },
];

// ── Accueil façon fil : impulse scan, événement discret, raccourcis, feed ────

export default function HomeScreen() {
  const router = useRouter();
  const profile = useUserStore((s) => s.profile);
  const highlightPostId = useUserStore((s) => s.highlightPostId);
  const insets = useSafeAreaInsets();

  const xp = profile?.xp ?? 0;
  const drops = profile?.drops ?? 0;
  const { current: levelInfo, progress } = getLevelInfo(xp);
  const isPremium = profile?.isPremium ?? false;

  const xpAnim = useRef(new Animated.Value(0)).current;
  useEffect(() => {
    Animated.timing(xpAnim, { toValue: progress, duration: 900, useNativeDriver: false }).start();
  }, [progress]);
  const xpBarWidth = xpAnim.interpolate({ inputRange: [0, 1], outputRange: ['0%', '100%'] });

  const [expandedEventId, setExpandedEventId] = useState<string | null>(null);
  const [filter, setFilter] = useState<FeedFilter>('all');

  // Feed
  const [posts, setPosts] = useState<FeedPost[]>([]);
  const [feedLoading, setFeedLoading] = useState(true);
  const [friends, setFriends] = useState<Friend[]>([]);
  const [highlightedId, setHighlightedId] = useState<string | null>(null);

  async function loadFeed() {
    try {
      setPosts(await fetchFeed());
    } catch (err) {
      console.error('loadFeed:', err);
    } finally {
      setFeedLoading(false);
    }
  }

  // Timer discret d'expiration des gouttes (rafraîchi chaque minute)
  const [, setTick] = useState(0);
  useEffect(() => {
    const t = setInterval(() => setTick((v) => v + 1), 60000);
    return () => clearInterval(t);
  }, []);

  // Rappels locaux : gouttes -3h + série en danger (20h) + fin d'abo annuel
  useFocusEffect(
    useCallback(() => {
      loadFeed();
      if (profile?.id) {
        fetchFriends(profile.id).then(setFriends).catch(() => {});
      }
      const last = profile?.lastActivityDate ?? null;
      if (last && (profile?.drops ?? 0) > 0) {
        const [y, m, d] = last.split('-').map(Number);
        const expiry = new Date(y, (m ?? 1) - 1, d ?? 1);
        expiry.setDate(expiry.getDate() + 2);
        if (expiry.getTime() > Date.now()) void scheduleDropsReminder(expiry);
      }
      const now = new Date();
      const todayStr = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')}`;
      void scheduleStreakDanger(last === todayStr, profile?.streak ?? 0);
      if (profile?.isPremium && profile?.id) {
        const myId = profile.id;
        void (async () => {
          try {
            const exp = await getPremiumExpiry();
            if (!exp?.isAnnual) return;
            const { data } = await supabase
              .from('profiles')
              .select('notif_prefs')
              .eq('id', myId)
              .maybeSingle();
            await scheduleSubscriptionEnding(
              exp.expires,
              mergePrefs(data?.notif_prefs).subscription_ending
            );
          } catch (_) {}
        })();
      }
    }, [profile?.lastActivityDate, profile?.drops, profile?.streak])
  );

  // Deep link notification : mettre en avant le post visé (1 fois)
  useEffect(() => {
    if (highlightPostId && posts.some((p) => p.id === highlightPostId)) {
      setHighlightedId(highlightPostId);
      useUserStore.getState().setHighlightPostId(null);
      const t = setTimeout(() => setHighlightedId(null), 8000);
      return () => clearTimeout(t);
    }
  }, [highlightPostId, posts]);

  // Les gouttes expirent si plus d'activité pendant 2 jours pleins
  const lastActivity = profile?.lastActivityDate ?? null;
  let dropTimer: string | null = null;
  if (lastActivity && (profile?.drops ?? 0) > 0) {
    const [y, m, d] = lastActivity.split('-').map(Number);
    const expiry = new Date(y, (m ?? 1) - 1, d ?? 1);
    expiry.setDate(expiry.getDate() + 2);
    const ms = expiry.getTime() - Date.now();
    if (ms > 0) {
      const h = Math.floor(ms / 3600000);
      const min = Math.floor((ms % 3600000) / 60000);
      dropTimer = h >= 24 ? `${Math.floor(h / 24)}j ${h % 24}h` : `${h}h ${String(min).padStart(2, '0')}`;
    }
  }

  const goProfileView = (view: string) =>
    router.push({ pathname: '/(tabs)/profile', params: { view } } as any);

  const myId = profile?.id ?? '';
  const filteredPosts = posts.filter((p) => {
    if (filter === 'friends') return p.user_id !== myId;
    if (filter === 'photos') return typeof p.metadata?.photo_url === 'string' && p.metadata.photo_url.length > 0;
    if (filter === 'badges') return p.type !== 'manual';
    return true;
  });

  const shortcuts: {
    icon: React.ReactNode; label: string; onPress: () => void;
  }[] = [
    { icon: <BookIcon size={22} />, label: 'Leçons', onPress: () => router.push('/(tabs)/lecons' as any) },
    { icon: <PenIcon size={22} />, label: 'Mémos', onPress: () => router.push('/(tabs)/memo' as any) },
    { icon: <BottleIcon size={22} />, label: 'Cave', onPress: () => goProfileView('cave') },
    { icon: <HeartIcon size={22} />, label: 'Amis', onPress: () => goProfileView('amis') },
    { icon: <GlassIcon size={22} />, label: 'Déguster', onPress: () => router.push('/tasting/libre' as any) },
    { icon: <ChartIcon size={22} />, label: 'Stats', onPress: () => goProfileView('stats') },
  ];

  return (
    <ScrollView
      style={styles.container}
      contentContainerStyle={styles.content}
      showsVerticalScrollIndicator={false}
    >
      <View style={[styles.topBar, { paddingTop: insets.top + 12 }]}>
        <Pressable onPress={() => router.push('/(tabs)/profile' as any)}>
          <Avatar size={44} />
        </Pressable>
        <View style={styles.topBarCenter}>
          <Text style={styles.greeting}>Bonjour</Text>
          <Text style={styles.username} numberOfLines={1}>@{profile?.username ?? '...'}</Text>
        </View>
        {!isPremium && (
          <Pressable style={styles.crownBtn} onPress={() => router.push('/premium' as any)} hitSlop={6}>
            <CrownIcon size={18} color="#C0A060" />
          </Pressable>
        )}
        <Pressable style={styles.searchIconBtn} onPress={() => router.push('/search' as any)} hitSlop={6}>
          <Text style={styles.searchIconBtnText}>⌕</Text>
        </Pressable>
        <View style={styles.streakBadge}>
          <View style={styles.streakRow}>
            <DropIcon size={18} color="#8B0030" />
            <Text style={styles.streakCount}>{drops}</Text>
          </View>
          {!!dropTimer && <Text style={styles.dropTimer}>{dropTimer}</Text>}
        </View>
      </View>

      <View style={styles.xpSlim}>
        <Text style={styles.xpSlimLabel}>{levelInfo.label}</Text>
        <View style={styles.xpSlimTrack}>
          <Animated.View style={[styles.xpSlimFill, { width: xpBarWidth }]} />
        </View>
        <Text style={styles.xpSlimXp}>{xp} XP</Text>
      </View>

      {/* ── Scan + Événement : chips inline ── */}
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={styles.chipRow}
      >
        <Pressable style={styles.scanChip} onPress={() => router.push('/(tabs)/scan' as any)}>
          <CameraIcon size={16} color="#fff" />
          <Text style={styles.scanChipText}>Scanner</Text>
        </Pressable>
        {getActiveEvents().map((event) => {
          const done = (profile?.lessonsCompleted ?? []).includes(event.courseId);
          const left = daysLeft(event);
          return (
            <Pressable
              key={event.id}
              style={styles.eventChip}
              onPress={() => router.push(`/lesson/${event.courseId}` as any)}
            >
              <Text style={styles.eventChipEmoji}>{event.emoji}</Text>
              <Text style={styles.eventChipText} numberOfLines={1}>
                {event.title} · {left <= 1 ? "Dernier jour !" : `J-${left}`}
              </Text>
              {done && <Text style={styles.eventChipDone}>✓</Text>}
            </Pressable>
          );
        })}
      </ScrollView>

      {/* ── Raccourcis ── */}
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={styles.shortRow}
      >
        {shortcuts.map((s) => (
          <Pressable key={s.label} style={styles.shortcut} onPress={s.onPress}>
            <View style={styles.shortcutIcon}>{s.icon}</View>
            <Text style={styles.shortcutLabel}>{s.label}</Text>
          </Pressable>
        ))}
      </ScrollView>

      {/* ── Filtres du fil ── */}
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={styles.chipRow}
      >
        {FILTERS.map((f) => (
          <Pressable
            key={f.id}
            style={[styles.chip, filter === f.id && styles.chipActive]}
            onPress={() => setFilter(f.id)}
          >
            <Text style={[styles.chipText, filter === f.id && styles.chipTextActive]}>
              {f.label}
            </Text>
          </Pressable>
        ))}
      </ScrollView>

      {/* ── Fil ── */}
      <View style={styles.feed}>
        {profile?.id && (
          <Composer
            friends={friends}
            myUsername={profile.username ?? ''}
            onPublished={loadFeed}
          />
        )}
        {feedLoading ? (
          <View style={styles.emptyState}>
            <ActivityIndicator color="#8B0030" />
          </View>
        ) : filteredPosts.length === 0 ? (
          <View style={styles.emptyState}>
            <Mascot size={64} mood="happy" />
            <Text style={styles.emptyText}>
              {filter === 'all'
                ? 'Ton fil est vide — partage quelque chose ou ajoute des amis ! 🍷'
                : 'Rien ici pour le moment.'}
            </Text>
          </View>
        ) : (
          filteredPosts.map((p) => (
            <FeedPostCard
              key={p.id}
              post={p}
              myId={myId}
              onChanged={loadFeed}
              highlighted={highlightedId === p.id}
              startExpanded={highlightedId === p.id}
            />
          ))
        )}
      </View>

      <View style={{ height: 110 }} />
    </ScrollView>
  );
}

const COLORS = {
  bg: '#FBF7F4', wine: '#8B0030', text: '#1A0008',
  muted: '#9E8A8F', border: '#E8D5DB', white: '#FFFFFF',
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.bg },
  content: { paddingBottom: 40 },

  topBar: {
    flexDirection: 'row', alignItems: 'center', gap: 10,
    paddingHorizontal: 20, marginBottom: 14,
  },
  topBarCenter: { flex: 1 },
  greeting: { fontFamily: Fonts.body, fontSize: 12, color: COLORS.muted },
  username: { fontFamily: Fonts.display, fontSize: 22, color: COLORS.text },
  searchIconBtn: {
    width: 38, height: 38, borderRadius: 19, backgroundColor: '#fff',
    borderWidth: 1.5, borderColor: COLORS.border,
    alignItems: 'center', justifyContent: 'center',
  },
  searchIconBtnText: { fontSize: 19, color: COLORS.wine, lineHeight: 22 },
  crownBtn: {
    width: 38, height: 38, borderRadius: 19, backgroundColor: '#1A0008',
    alignItems: 'center', justifyContent: 'center',
  },
  streakBadge: {
    alignItems: 'center', backgroundColor: '#FBF0F3',
    paddingHorizontal: 10, paddingVertical: 6, borderRadius: 20, gap: 1,
    borderWidth: 1, borderColor: COLORS.border,
  },
  streakRow: { flexDirection: 'row', alignItems: 'center', gap: 4 },
  streakCount: { fontFamily: Fonts.bodyBold, fontSize: 15, color: COLORS.wine },
  dropTimer: { fontFamily: Fonts.body, fontSize: 9, color: COLORS.muted },

  xpSlim: {
    marginHorizontal: 20, marginBottom: 12,
    flexDirection: 'row', alignItems: 'center', gap: 10,
  },
  xpSlimLabel: { fontFamily: Fonts.bodyBold, fontSize: 13, color: COLORS.text },
  xpSlimTrack: { flex: 1, height: 6, backgroundColor: '#EADFE3', borderRadius: 3, overflow: 'hidden' },
  xpSlimFill: { height: '100%', backgroundColor: COLORS.wine, borderRadius: 3 },
  xpSlimXp: { fontFamily: Fonts.bodySemi, fontSize: 12, color: COLORS.wine },

  shortRow: { paddingHorizontal: 20, gap: 10, marginBottom: 14 },
  shortcut: { alignItems: 'center', gap: 6, width: 64 },
  shortcutIcon: {
    width: 52, height: 52, borderRadius: 26, backgroundColor: '#fff',
    borderWidth: 1, borderColor: COLORS.border,
    alignItems: 'center', justifyContent: 'center',
  },
  shortcutLabel: { fontFamily: Fonts.bodySemi, fontSize: 11, color: COLORS.text },

  chipRow: { paddingHorizontal: 20, gap: 8, marginBottom: 12 },
  scanChip: {
    flexDirection: 'row', alignItems: 'center', gap: 6,
    backgroundColor: '#8B0030', borderRadius: 20,
    paddingHorizontal: 14, paddingVertical: 8,
  },
  scanChipText: { fontFamily: Fonts.bodySemi, fontSize: 13, color: '#fff' },
  eventChip: {
    flexDirection: 'row', alignItems: 'center', gap: 6,
    backgroundColor: '#FFF3E0', borderRadius: 20,
    paddingHorizontal: 12, paddingVertical: 8,
    borderWidth: 1, borderColor: '#E65100',
  },
  eventChipEmoji: { fontSize: 14 },
  eventChipText: { fontFamily: Fonts.bodySemi, fontSize: 12, color: '#E65100', maxWidth: 200 },
  eventChipDone: {
    fontFamily: Fonts.bodyBold, fontSize: 10, color: '#fff',
    backgroundColor: '#2E7D32', borderRadius: 8, paddingHorizontal: 5, paddingVertical: 1,
    overflow: 'hidden',
  },
  chip: {
    borderRadius: 20, paddingHorizontal: 16, paddingVertical: 8,
    backgroundColor: '#fff', borderWidth: 1, borderColor: COLORS.border,
  },
  chipActive: { backgroundColor: COLORS.text, borderColor: COLORS.text },
  chipText: { fontFamily: Fonts.bodySemi, fontSize: 13, color: COLORS.muted },
  chipTextActive: { color: '#fff' },

  feed: { paddingHorizontal: 20, gap: 12 },
  emptyState: {
    backgroundColor: '#fff', borderRadius: 16, borderWidth: 1,
    borderColor: '#E8D5DB', padding: 24, alignItems: 'center', gap: 8,
  },
  emptyText: { fontFamily: Fonts.body, fontSize: 13, color: '#9E8A8F', textAlign: 'center', lineHeight: 20 },
});
