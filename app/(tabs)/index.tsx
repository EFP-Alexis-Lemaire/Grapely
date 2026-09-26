import { useEffect, useRef, useState, useCallback } from 'react';
import {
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
import { LESSONS, type Lesson } from '@/data/lessons';
import { getRandomFact, type WineFact } from '@/data/wineFacts';
import { courseActivityCount } from '@/data/courses';
import Avatar from '@/components/Avatar';
import ChangeLessonSheet from '@/components/ChangeLessonSheet';
import { BookIcon, CrownIcon, GlassIcon, GraduationIcon } from '@/components/UiIcons';
import { daysLeft, formatEventDate, getActiveEvents } from '@/data/events';
import {
  scheduleDropsReminder, scheduleStreakDanger,
} from '@/lib/notifications';
import { Fonts } from '@/constants/fonts';

const LEVEL_THRESHOLDS = [
  { level: 'debutant',  label: 'Débutant',  min: 0,    max: 500  },
  { level: 'amateur',   label: 'Amateur',   min: 500,  max: 1500 },
  { level: 'passionne', label: 'Passionné', min: 1500, max: 3500 },
  { level: 'expert',    label: 'Expert',    min: 3500, max: 7000 },
];

function getLevelInfo(xp: number) {
  const idx = [...LEVEL_THRESHOLDS].reverse().findIndex((l) => xp >= l.min);
  const current = [...LEVEL_THRESHOLDS].reverse()[idx] ?? LEVEL_THRESHOLDS[0];
  const next = LEVEL_THRESHOLDS[LEVEL_THRESHOLDS.indexOf(current) + 1];
  const progress = next ? (xp - current.min) / (next.min - current.min) : 1;
  return { current, next, progress: Math.min(Math.max(progress, 0), 1) };
}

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

function Stars({ count, size = 16 }: { count: number; size?: number }) {
  return (
    <Text style={{ fontSize: size, letterSpacing: 1, color: '#C0A060' }}>
      {'★'.repeat(count)}{'☆'.repeat(Math.max(0, 5 - count))}
    </Text>
  );
}

export default function HomeScreen() {
  const router = useRouter();
  const profile = useUserStore((s) => s.profile);
  const insets = useSafeAreaInsets();

  const xp = profile?.xp ?? 0;
  const drops = profile?.drops ?? 0;
  const { current: levelInfo, next: nextLevel, progress } = getLevelInfo(xp);

  const activeLesson: Lesson | undefined = profile?.currentLessonId
    ? LESSONS.find((l) => l.id === profile.currentLessonId)
    : undefined;

  const lessonDone = activeLesson
    ? (profile?.lessonsCompleted ?? []).includes(activeLesson.id)
    : false;
  const examBadge = activeLesson ? profile?.examBadges?.[activeLesson.id] : undefined;
  const examsPassed = Object.values(profile?.examBadges ?? {}).filter(b => b.passed).length;
  const lessonCount = profile?.lessonsCompleted?.length ?? 0;
  const isPremium = profile?.isPremium ?? false;
  const lessonProgress = activeLesson ? profile?.lessonProgress?.[activeLesson.id] : undefined;
  const totalActs = activeLesson ? courseActivityCount(activeLesson.id) : 10;
  const lessonPct = lessonDone
    ? 100
    : lessonProgress
      ? Math.min(100, Math.round((lessonProgress.step / totalActs) * 100))
      : 0;

  const [fact, setFact] = useState<WineFact>(() => getRandomFact());
  const factFade = useRef(new Animated.Value(1)).current;

  useEffect(() => {
    const interval = setInterval(() => {
      Animated.timing(factFade, { toValue: 0, duration: 400, useNativeDriver: true }).start(() => {
        setFact((prev) => getRandomFact(prev.id));
        Animated.timing(factFade, { toValue: 1, duration: 400, useNativeDriver: true }).start();
      });
    }, 15000);
    return () => clearInterval(interval);
  }, []);

  const xpAnim = useRef(new Animated.Value(0)).current;
  useEffect(() => {
    Animated.timing(xpAnim, { toValue: progress, duration: 900, useNativeDriver: false }).start();
  }, [progress]);
  const xpBarWidth = xpAnim.interpolate({ inputRange: [0, 1], outputRange: ['0%', '100%'] });

  const [sheetVisible, setSheetVisible] = useState(false);
  const [expandedEventId, setExpandedEventId] = useState<string | null>(null);

  // Timer discret d'expiration des gouttes (rafraîchi chaque minute)
  const [, setTick] = useState(0);
  useEffect(() => {
    const t = setInterval(() => setTick((v) => v + 1), 60000);
    return () => clearInterval(t);
  }, []);

  // Rappels locaux : gouttes -3h + série en danger (20h)
  useFocusEffect(
    useCallback(() => {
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
    }, [profile?.lastActivityDate, profile?.drops, profile?.streak])
  );

  // Les gouttes expirent si plus d'activité pendant 2 jours pleins :
  // échéance = (dernière activité + 2 jours) à minuit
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

  return (
    <>
      <ScrollView
        style={styles.container}
        contentContainerStyle={styles.content}
        showsVerticalScrollIndicator={false}
      >
        <View style={[styles.topBar, { paddingTop: insets.top + 12 }]}>
          <Avatar size={44} />
          <View style={styles.topBarCenter}>
            <Text style={styles.greeting}>Bonjour</Text>
            <Text style={styles.username} numberOfLines={1}>@{profile?.username ?? '...'}</Text>
          </View>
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

        {!isPremium && (
          <Pressable style={styles.premiumSlim} onPress={() => router.push('/premium' as any)}>
            <CrownIcon size={16} color="#C0A060" />
            <Text style={styles.premiumSlimText}>Grapely Premium</Text>
            <Text style={styles.premiumSlimArrow}>→</Text>
          </Pressable>
        )}

        {/* ── Événement en avant (compact, dépliable) ── */}
        {getActiveEvents().map((event) => {
          const done = (profile?.lessonsCompleted ?? []).includes(event.courseId);
          const expanded = expandedEventId === event.id;
          const left = daysLeft(event);
          return (
            <View key={event.id} style={styles.eventCard}>
              {/* Ligne compacte : emoji + titre */}
              <Pressable
                style={styles.eventCompact}
                onPress={() => setExpandedEventId(expanded ? null : event.id)}
              >
                <Text style={styles.eventEmoji}>{event.emoji}</Text>
                <Text style={styles.eventCompactTitle} numberOfLines={1}>{event.title}</Text>
                {done && <Text style={styles.eventDoneTick}>✓</Text>}
                <Text style={[styles.eventChevron, expanded && styles.eventChevronOpen]}>›</Text>
              </Pressable>

              {/* Détail déplié */}
              {expanded && (
                <View style={styles.eventDetail}>
                  <View style={styles.eventPill}>
                    <Text style={styles.eventPillText}>
                      {`Événement · jusqu'au ${formatEventDate(event.availableUntil)}`}
                    </Text>
                  </View>
                  <Text style={styles.eventSub}>{event.subtitle}</Text>
                  <Text style={styles.eventCountdown}>
                    {left <= 1 ? 'Dernier jour !' : `Plus que ${left} jours`}
                  </Text>
                  <Pressable
                    style={styles.eventCtaBtn}
                    onPress={() => router.push(`/lesson/${event.courseId}` as any)}
                  >
                    <Text style={styles.eventCtaBtnText}>
                      {done ? 'Rejouer la leçon' : 'Commencer →'}
                    </Text>
                  </Pressable>
                </View>
              )}

            </View>
          );
        })}

        <View style={styles.sectionHeader}>
          <Text style={styles.sectionTitle}>Ton parcours</Text>
          <Pressable onPress={() => setSheetVisible(true)}>
            <Text style={styles.changeLessonLink}>Changer →</Text>
          </Pressable>
        </View>

        {activeLesson ? (
          <JourneyCard
            lesson={activeLesson}
            lessonDone={lessonDone}
            lessonPct={lessonPct}
            examBadge={examBadge}
            isPremium={isPremium}
            onPlay={() => router.push(`/lesson/${activeLesson.id}` as any)}
            onReview={() => router.push(`/lesson/review/${activeLesson.id}` as any)}
            onExam={() => router.push(`/exam/${activeLesson.id}` as any)}
            onTasting={() => router.push(`/tasting/${activeLesson.id}` as any)}
            onChange={() => setSheetVisible(true)}
          />
        ) : (
          <Pressable
            style={styles.emptyMission}
            onPress={() => router.replace('/(onboarding)/pick-lesson')}
          >
            <Text style={styles.emptyMissionText}>Aucune leçon sélectionnée</Text>
            <Text style={styles.emptyMissionCta}>Choisir une leçon →</Text>
          </Pressable>
        )}

        <View style={styles.statsRow}>
          <StatBox icon={<BookIcon size={22} />} label="Leçons" value={String(lessonCount)} />
          <StatBox icon={<GraduationIcon size={22} />} label="Examens" value={String(examsPassed)} />
          <StatBox icon={<DropIcon size={22} color="#8B0030" />} label="Gouttes" value={String(drops)} />
        </View>

        <Pressable style={styles.freeTastingCard} onPress={() => router.push('/tasting/libre' as any)}>
          <View style={styles.freeTastingLeft}>
            <GlassIcon size={26} />
            <View style={styles.freeTastingText}>
              <Text style={styles.freeTastingTitle}>Dégustation libre</Text>
              <Text style={styles.freeTastingSub}>Aucune leçon requise · Goutte te conseille et te guide</Text>
            </View>
          </View>
          <Text style={styles.freeTastingCta}>→</Text>
        </Pressable>

        <Animated.View style={[styles.factCard, { opacity: factFade }]}>
          <View style={styles.factHeader}>
            <DropIcon size={16} color="#8B0030" />
            <Text style={styles.factLabel}>Le saviez-vous ?</Text>
            <Text style={styles.factEmoji}>{fact.emoji}</Text>
          </View>
          <Text style={styles.factText}>{fact.fact}</Text>
          <Pressable
            style={styles.factNext}
            onPress={() => {
              Animated.timing(factFade, { toValue: 0, duration: 300, useNativeDriver: true }).start(() => {
                setFact((prev) => getRandomFact(prev.id));
                Animated.timing(factFade, { toValue: 1, duration: 300, useNativeDriver: true }).start();
              });
            }}
          >
            <Text style={styles.factNextText}>Un autre →</Text>
          </Pressable>
        </Animated.View>

        <View style={{ height: 24 }} />
      </ScrollView>

      <ChangeLessonSheet
        visible={sheetVisible}
        onClose={() => setSheetVisible(false)}
      />
    </>
  );
}

function JourneyCard({
  lesson, lessonDone, lessonPct, examBadge, isPremium,
  onPlay, onReview, onExam, onTasting, onChange,
}: {
  lesson: Lesson;
  lessonDone: boolean;
  lessonPct: number;
  examBadge?: { stars: number; passed: boolean; date: string };
  isPremium: boolean;
  onPlay: () => void;
  onReview: () => void;
  onExam: () => void;
  onTasting: () => void;
  onChange: () => void;
}) {
  const hasTasting = lesson.bottleCount > 0;
  const examDone = !!examBadge;
  const next: 'lesson' | 'exam' | 'done' = !lessonDone ? 'lesson' : !examDone ? 'exam' : 'done';

  return (
    <View style={[styles.journeyCard, { borderColor: lesson.color }]}>
      <View style={styles.journeyTop}>
        <Text style={styles.journeyEmoji}>{lesson.emoji}</Text>
        <View style={{ flex: 1 }}>
          <Text style={[styles.journeyTitle, { color: lesson.color }]}>{lesson.title}</Text>
          <Text style={styles.journeySub}>{lesson.subtitle}</Text>
        </View>
      </View>

      <View style={styles.stepsRow}>
        <Step
          n={1}
          label="Leçon"
          state={lessonDone ? 'done' : lessonPct > 0 ? 'current' : 'todo'}
          color={lesson.color}
        />
        <View style={styles.stepLine} />
        {hasTasting && (
          <>
            <Step n={2} label="Déguster" state="todo" color={lesson.color} optional />
            <View style={styles.stepLine} />
          </>
        )}
        <Step
          n={hasTasting ? 3 : 2}
          label="Examen"
          state={examDone ? 'done' : next === 'exam' ? 'current' : 'todo'}
          color={lesson.color}
        />
      </View>

      {next === 'lesson' && (
        <>
          <View style={styles.progressWrap}>
            <View style={styles.progressTrack}>
              <View style={[styles.progressFill, { width: `${lessonPct}%`, backgroundColor: lesson.color }]} />
            </View>
            <Text style={styles.progressLabel}>
              {lessonPct > 0 ? `${lessonPct}% de la leçon` : `~${lesson.durationMin} min`}
            </Text>
          </View>
          <Pressable style={[styles.primaryBtn, { backgroundColor: lesson.color }]} onPress={onPlay}>
            <Text style={styles.primaryBtnText}>
              {lessonPct > 0 ? 'Continuer la leçon →' : 'Commencer la leçon →'}
            </Text>
          </Pressable>
        </>
      )}

      {next === 'exam' && (
        <>
          <View style={styles.statusNote}>
            <Text style={styles.statusNoteTitle}>Leçon terminée</Text>
            <Text style={styles.statusNoteSub}>
              L'examen n'est pas encore passé. C'est lui qui valide le parcours et donne tes étoiles.
            </Text>
          </View>
          <Pressable style={[styles.primaryBtn, { backgroundColor: lesson.color }]} onPress={onExam}>
            <Text style={styles.primaryBtnText}>Passer l'examen →</Text>
          </Pressable>
          <View style={styles.secondaryRow}>
            <Pressable style={styles.secondaryBtn} onPress={onReview}>
              <Text style={styles.secondaryBtnText}>Réviser</Text>
            </Pressable>
            <Pressable style={styles.secondaryBtn} onPress={onPlay}>
              <Text style={styles.secondaryBtnText}>Rejouer</Text>
            </Pressable>
          </View>
        </>
      )}

      {next === 'done' && examBadge && (
        <>
          <View style={styles.examResult}>
            <Text style={styles.examResultLabel}>
              {examBadge.passed ? 'Examen validé' : 'Examen passé'}
            </Text>
            <Stars count={examBadge.stars} size={22} />
            <Text style={styles.examResultSub}>
              {examBadge.stars} étoile{examBadge.stars > 1 ? 's' : ''}
              {examBadge.passed ? ' · Badge obtenu' : ' · Tu peux retenter'}
            </Text>
          </View>
          <View style={styles.secondaryRow}>
            <Pressable style={[styles.secondaryBtn, { flex: 1.2 }]} onPress={onExam}>
              <Text style={styles.secondaryBtnText}>Repasser</Text>
            </Pressable>
            <Pressable style={styles.secondaryBtn} onPress={onReview}>
              <Text style={styles.secondaryBtnText}>Réviser</Text>
            </Pressable>
            <Pressable style={styles.secondaryBtn} onPress={onPlay}>
              <Text style={styles.secondaryBtnText}>Rejouer</Text>
            </Pressable>
          </View>
        </>
      )}

      {hasTasting && (
        <Pressable style={styles.tastingRow} onPress={onTasting}>
          <GlassIcon size={22} />
          <View style={{ flex: 1 }}>
            <Text style={styles.tastingRowTitle}>Dégustation guidée</Text>
            <Text style={styles.tastingRowSub}>
              {lesson.bottleCount} bouteille{lesson.bottleCount > 1 ? 's' : ''} · optionnel
              {!isPremium ? ' · 1 essai gratuit' : ''}
            </Text>
          </View>
          <Text style={[styles.tastingRowCta, { color: lesson.color }]}>Ouvrir →</Text>
        </Pressable>
      )}

      <Pressable onPress={onChange} style={styles.changeLessonBtn}>
        <Text style={styles.changeLessonBtnText}>Choisir une autre leçon →</Text>
      </Pressable>
    </View>
  );
}

function Step({
  n, label, state, color, optional,
}: {
  n: number; label: string; state: 'todo' | 'current' | 'done'; color: string; optional?: boolean;
}) {
  const bg = state === 'done' ? '#2E7D32' : state === 'current' ? color : '#E8D5DB';
  const text = state === 'todo' ? '#9E8A8F' : color;
  return (
    <View style={styles.stepItem}>
      <View style={[styles.stepDot, { backgroundColor: bg }]}>
        <Text style={styles.stepDotText}>{state === 'done' ? '✓' : n}</Text>
      </View>
      <Text style={[styles.stepLabel, { color: state === 'todo' ? '#9E8A8F' : text }]}>
        {label}{optional ? '*' : ''}
      </Text>
    </View>
  );
}

function StatBox({
  emoji, icon, label, value,
}: {
  emoji?: string; icon?: React.ReactNode; label: string; value: string;
}) {
  return (
    <View style={styles.statBox}>
      {icon ?? <Text style={styles.statEmoji}>{emoji}</Text>}
      <Text style={styles.statValue}>{value}</Text>
      <Text style={styles.statLabel}>{label}</Text>
    </View>
  );
}

const COLORS = {
  bg: '#FBF7F4',
  wine: '#8B0030',
  text: '#1A0008',
  muted: '#9E8A8F',
  border: '#E8D5DB',
  white: '#FFFFFF',
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.bg },
  content: { paddingBottom: 40 },

  topBar: {
    flexDirection: 'row', alignItems: 'center', gap: 10,
    paddingHorizontal: 20, marginBottom: 16,
  },
  topBarCenter: { flex: 1 },
  greeting: { fontFamily: Fonts.body, fontSize: 12, color: COLORS.muted },
  username: { fontFamily: Fonts.display, fontSize: 22, color: COLORS.text },
  streakBadge: {
    alignItems: 'center', backgroundColor: '#FBF0F3',
    paddingHorizontal: 10, paddingVertical: 6, borderRadius: 20, gap: 1,
    borderWidth: 1, borderColor: COLORS.border,
  },
  streakRow: { flexDirection: 'row', alignItems: 'center', gap: 4 },
  dropTimer: { fontFamily: Fonts.body, fontSize: 9, color: COLORS.muted },
  streakCount: { fontFamily: Fonts.bodyBold, fontSize: 15, color: COLORS.wine },
  searchIconBtn: {
    width: 38, height: 38, borderRadius: 19, backgroundColor: '#fff',
    borderWidth: 1.5, borderColor: COLORS.border,
    alignItems: 'center', justifyContent: 'center',
  },
  searchIconBtnText: { fontSize: 19, color: COLORS.wine, lineHeight: 22 },

  premiumSlim: {
    marginHorizontal: 20, marginBottom: 12, backgroundColor: '#1A0008',
    borderRadius: 12, paddingHorizontal: 14, paddingVertical: 9,
    flexDirection: 'row', alignItems: 'center', gap: 8,
  },
  premiumSlimText: { flex: 1, fontFamily: Fonts.bodyBold, fontSize: 13, color: '#F5E6C8' },
  premiumSlimArrow: { fontFamily: Fonts.bodyBold, fontSize: 14, color: '#C0A060' },

  xpSlim: {
    marginHorizontal: 20, marginBottom: 16,
    flexDirection: 'row', alignItems: 'center', gap: 10,
  },
  xpSlimLabel: { fontFamily: Fonts.bodyBold, fontSize: 13, color: COLORS.text },
  xpSlimTrack: { flex: 1, height: 6, backgroundColor: '#EADFE3', borderRadius: 3, overflow: 'hidden' },
  xpSlimFill: { height: '100%', backgroundColor: COLORS.wine, borderRadius: 3 },
  xpSlimXp: { fontFamily: Fonts.bodySemi, fontSize: 12, color: COLORS.wine },

  premiumBanner: {
    marginHorizontal: 20, marginBottom: 16, backgroundColor: '#1A0008',
    borderRadius: 16, padding: 14, flexDirection: 'row', alignItems: 'center',
    justifyContent: 'space-between',
  },
  premiumLeft: { flexDirection: 'row', alignItems: 'center', gap: 10, flex: 1 },
  premiumEmoji: { fontSize: 22 },
  premiumTitle: { fontFamily: Fonts.bodyBold, fontSize: 13, color: '#F5E6C8' },
  premiumSub: { fontFamily: Fonts.body, fontSize: 11, color: '#A89070', marginTop: 2 },
  premiumCta: { backgroundColor: '#C0A060', paddingHorizontal: 12, paddingVertical: 6, borderRadius: 20 },
  eventCard: {
    marginHorizontal: 20, backgroundColor: '#fff', borderRadius: 18,
    padding: 14, gap: 10, marginBottom: 20,
    borderWidth: 1.5, borderColor: '#E65100',
    shadowColor: '#E65100', shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.18, shadowRadius: 8, elevation: 3,
  },
  eventCompact: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  eventEmoji: { fontSize: 26 },
  eventCompactTitle: { flex: 1, fontFamily: Fonts.display, fontSize: 16, color: '#1A0008' },
  eventDoneTick: {
    fontFamily: Fonts.bodyBold, fontSize: 12, color: '#1A0008',
    backgroundColor: '#2E7D32', borderRadius: 10, paddingHorizontal: 7, paddingVertical: 2,
    overflow: 'hidden',
  },
  eventChevron: { fontFamily: Fonts.bodyBold, fontSize: 22, color: '#E65100' },
  eventChevronOpen: { transform: [{ rotate: '90deg' }] },
  eventDetail: { gap: 8, borderTopWidth: 1, borderTopColor: 'rgba(230,81,0,0.35)', paddingTop: 10 },
  eventPill: {
    alignSelf: 'flex-start', backgroundColor: '#E65100',
    borderRadius: 20, paddingHorizontal: 10, paddingVertical: 3,
  },
  eventPillText: { fontFamily: Fonts.bodyBold, fontSize: 10, color: '#fff', letterSpacing: 0.4 },
  eventSub: { fontFamily: Fonts.body, fontSize: 12, color: COLORS.muted, lineHeight: 17 },
  eventCountdown: { fontFamily: Fonts.bodyBold, fontSize: 13, color: '#E65100' },
  eventCtaBtn: {
    backgroundColor: '#E65100', borderRadius: 12, paddingVertical: 12, alignItems: 'center',
  },
  eventCtaBtnText: { fontFamily: Fonts.bodyBold, fontSize: 14, color: '#fff' },
  searchEntry: {
    marginHorizontal: 20, backgroundColor: '#fff', borderRadius: 14,
    borderWidth: 1.5, borderColor: '#E8D5DB',
    flexDirection: 'row', alignItems: 'center', gap: 10,
    paddingHorizontal: 14, paddingVertical: 12, marginBottom: 16,
  },
  searchEntryIcon: { fontSize: 18, color: '#8B0030' },
  searchEntryText: { fontFamily: Fonts.body, fontSize: 14, color: '#9E8A8F' },
  premiumCtaText: { fontFamily: Fonts.bodyBold, fontSize: 12, color: '#1A0008' },

  card: {
    marginHorizontal: 20, backgroundColor: COLORS.white, borderRadius: 16,
    padding: 16, gap: 10, borderWidth: 1, borderColor: COLORS.border, marginBottom: 20,
  },
  levelRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  levelLabel: { fontFamily: Fonts.bodyBold, fontSize: 15, color: COLORS.text },
  xpText: { fontFamily: Fonts.bodySemi, fontSize: 14, color: COLORS.wine },
  xpBarTrack: { height: 10, backgroundColor: '#E8D5DB', borderRadius: 5, overflow: 'hidden' },
  xpBarFill: { height: '100%', backgroundColor: COLORS.wine, borderRadius: 5 },
  xpNextLabel: { fontFamily: Fonts.body, fontSize: 12, color: COLORS.muted, textAlign: 'right' },

  sectionHeader: {
    flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center',
    marginHorizontal: 20, marginBottom: 10,
  },
  sectionTitle: {
    fontFamily: Fonts.bodySemi, fontSize: 12, color: COLORS.muted,
    textTransform: 'uppercase', letterSpacing: 1,
  },
  changeLessonLink: { fontFamily: Fonts.bodySemi, fontSize: 13, color: COLORS.wine },

  journeyCard: {
    marginHorizontal: 20, borderRadius: 16, borderWidth: 2,
    backgroundColor: COLORS.white, padding: 16, gap: 14, marginBottom: 20,
  },
  journeyTop: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  journeyEmoji: { fontSize: 32 },
  journeyTitle: { fontFamily: Fonts.bodyBold, fontSize: 16 },
  journeySub: { fontFamily: Fonts.body, fontSize: 12, color: COLORS.muted, marginTop: 2 },

  stepsRow: { flexDirection: 'row', alignItems: 'center' },
  stepItem: { alignItems: 'center', gap: 4, minWidth: 56 },
  stepDot: {
    width: 26, height: 26, borderRadius: 13, alignItems: 'center', justifyContent: 'center',
  },
  stepDotText: { fontFamily: Fonts.bodyBold, fontSize: 11, color: '#fff' },
  stepLabel: { fontFamily: Fonts.bodySemi, fontSize: 10 },
  stepLine: { flex: 1, height: 2, backgroundColor: COLORS.border, marginBottom: 16 },

  progressWrap: { gap: 6 },
  progressTrack: { height: 8, backgroundColor: '#F0EDE8', borderRadius: 4, overflow: 'hidden' },
  progressFill: { height: '100%', borderRadius: 4 },
  progressLabel: { fontFamily: Fonts.body, fontSize: 12, color: COLORS.muted },

  statusNote: {
    backgroundColor: '#FFF8E8', borderRadius: 12, padding: 12, gap: 4,
    borderWidth: 1, borderColor: '#F0E0B8',
  },
  statusNoteTitle: { fontFamily: Fonts.bodyBold, fontSize: 14, color: COLORS.text },
  statusNoteSub: { fontFamily: Fonts.body, fontSize: 13, color: COLORS.muted, lineHeight: 18 },

  examResult: {
    alignItems: 'center', gap: 6, paddingVertical: 8,
    backgroundColor: '#FBF7F0', borderRadius: 12,
  },
  examResultLabel: { fontFamily: Fonts.bodySemi, fontSize: 12, color: COLORS.muted, textTransform: 'uppercase', letterSpacing: 0.6 },
  examResultSub: { fontFamily: Fonts.body, fontSize: 13, color: COLORS.muted },

  primaryBtn: { borderRadius: 14, paddingVertical: 14, alignItems: 'center' },
  primaryBtnText: { fontFamily: Fonts.bodyBold, fontSize: 15, color: '#fff' },
  secondaryRow: { flexDirection: 'row', gap: 8 },
  secondaryBtn: {
    flex: 1, borderRadius: 12, paddingVertical: 11, alignItems: 'center',
    backgroundColor: '#F0EDE8', borderWidth: 1, borderColor: COLORS.border,
  },
  secondaryBtnText: { fontFamily: Fonts.bodySemi, fontSize: 13, color: COLORS.text },

  tastingRow: {
    flexDirection: 'row', alignItems: 'center', gap: 10,
    backgroundColor: '#FBF7F4', borderRadius: 12, padding: 12,
    borderWidth: 1, borderColor: COLORS.border,
  },
  tastingRowEmoji: { fontSize: 22 },
  tastingRowTitle: { fontFamily: Fonts.bodySemi, fontSize: 13, color: COLORS.text },
  tastingRowSub: { fontFamily: Fonts.body, fontSize: 11, color: COLORS.muted, marginTop: 1 },
  tastingRowCta: { fontFamily: Fonts.bodyBold, fontSize: 12 },

  changeLessonBtn: {
    paddingTop: 4, alignItems: 'center',
  },
  changeLessonBtnText: { fontFamily: Fonts.bodySemi, fontSize: 13, color: COLORS.muted },

  emptyMission: {
    marginHorizontal: 20, backgroundColor: COLORS.white, borderRadius: 16,
    borderWidth: 1.5, borderColor: COLORS.border, borderStyle: 'dashed',
    padding: 24, alignItems: 'center', gap: 8, marginBottom: 20,
  },
  emptyMissionText: { fontFamily: Fonts.bodySemi, fontSize: 15, color: COLORS.muted },
  emptyMissionCta: { fontFamily: Fonts.bodyBold, fontSize: 14, color: COLORS.wine },

  statsRow: { flexDirection: 'row', marginHorizontal: 20, gap: 10, marginBottom: 20 },
  statBox: {
    flex: 1, backgroundColor: COLORS.white, borderRadius: 14, borderWidth: 1,
    borderColor: COLORS.border, padding: 14, alignItems: 'center', gap: 4,
  },
  statEmoji: { fontSize: 22 },
  statValue: { fontFamily: Fonts.bodyBold, fontSize: 18, color: COLORS.text },
  statLabel: { fontFamily: Fonts.body, fontSize: 11, color: COLORS.muted, textAlign: 'center' },

  freeTastingCard: {
    marginHorizontal: 20, backgroundColor: '#fff', borderRadius: 16,
    borderWidth: 1.5, borderColor: COLORS.border,
    padding: 16, flexDirection: 'row', alignItems: 'center',
    justifyContent: 'space-between', marginBottom: 20,
  },
  freeTastingLeft: { flexDirection: 'row', alignItems: 'center', gap: 12, flex: 1 },
  freeTastingText: { flex: 1 },
  freeTastingEmoji: { fontSize: 26 },
  freeTastingTitle: { fontFamily: Fonts.bodyBold, fontSize: 14, color: COLORS.text },
  freeTastingSub: { fontFamily: Fonts.body, fontSize: 11, color: COLORS.muted, marginTop: 2 },
  freeTastingCta: { fontFamily: Fonts.bodyBold, fontSize: 18, color: COLORS.wine, marginLeft: 8 },

  factCard: {
    marginHorizontal: 20, backgroundColor: COLORS.white, borderRadius: 16,
    borderWidth: 1, borderColor: COLORS.border, padding: 16, gap: 10,
  },
  factHeader: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  factLabel: {
    fontFamily: Fonts.bodySemi, fontSize: 12, color: COLORS.wine,
    textTransform: 'uppercase', letterSpacing: 0.8, flex: 1,
  },
  factEmoji: { fontSize: 18 },
  factText: { fontFamily: Fonts.body, fontSize: 14, color: COLORS.text, lineHeight: 21 },
  factNext: { alignSelf: 'flex-end' },
  factNextText: { fontFamily: Fonts.bodySemi, fontSize: 13, color: COLORS.wine },
});
