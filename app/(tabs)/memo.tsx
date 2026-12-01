import { useCallback, useEffect, useState } from 'react';
import {
  ActivityIndicator,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { useFocusEffect, useRouter, useNavigation } from 'expo-router';
import { supabase } from '@/lib/supabase';
import { useUserStore } from '@/store/useUserStore';
import { useMemoStore, type MemoStats } from '@/store/useMemoStore';
import { loadMemoCards, togglePin, masterCard, updateMemoCard, seedMemoFromCourse, logMemoSession, loadWeeklySessions } from '@/lib/memoService';
import MemoSessionPlayer, { type SessionResult } from '@/components/memo/MemoSessionPlayer';
import {
  BookIcon, ClockIcon, FlameIcon, HelpIcon, LinkIcon, PenIcon, PinIcon,
  PlayIcon, SealIcon, SortIcon, TargetIcon, TrophyIcon,
} from '@/components/UiIcons';
import type { MemoCardWithActivity } from '@/store/useMemoStore';
import { Fonts } from '@/constants/fonts';
import { FLOATING_TAB_BAR_STYLE } from '@/constants/tabBarStyle';
import { triggerDropReward } from '@/lib/dropsService';

type Screen = 'home' | 'session' | 'recap';

export default function MemoScreen() {
  const router = useRouter();
  const navigation = useNavigation();
  const profile = useUserStore((s) => s.profile);
  const updateProfile = useUserStore((s) => s.updateProfile);
  const { cards, sessionCards, loading, setCards, setLoading, startSession, startSessionWith, updateCard } = useMemoStore();
  const [screen, setScreen] = useState<Screen>('home');

  // Masquer la barre d'onglets pendant une session (les boutons sont en bas).
  // Attention : réafficher avec seulement { display: 'flex' } écraserait le style
  // flottant défini dans le layout. On restaure donc le style complet.
  useEffect(() => {
    navigation.setOptions({
      tabBarStyle: screen === 'session'
        ? { display: 'none' }
        : FLOATING_TAB_BAR_STYLE,
    });
  }, [screen, navigation]);
  const [sessionResults, setSessionResults] = useState<SessionResult[]>([]);
  const [sessionSize, setSessionSize] = useState(10);
  const [weekly, setWeekly] = useState<{ date: string; total: number; correct: number }[]>([]);

  // Charger les cartes + l'historique hebdo au focus
  useFocusEffect(
    useCallback(() => {
      if (!profile?.id) return;
      loadCards();
      loadWeeklySessions(profile.id).then(setWeekly).catch(() => {});
    }, [profile?.id])
  );

  async function loadCards() {
    if (!profile?.id) return;
    setLoading(true);
    try {
      // Récupérer les leçons complétées directement depuis la DB (plus fiable que le store)
      const { data: profileData } = await supabase
        .from('profiles')
        .select('lessons_completed')
        .eq('id', profile.id)
        .maybeSingle();

      const completed: string[] = profileData?.lessons_completed ?? profile.lessonsCompleted ?? [];
      console.log('[MEMO] lessons to seed:', completed);

      // Seed pour toutes les leçons complétées
      for (const courseId of completed) {
        try {
          await seedMemoFromCourse(profile.id, courseId);
          console.log('[MEMO] seeded:', courseId);
        } catch (e) {
          console.error('[MEMO] seed error:', courseId, e);
        }
      }

      // Debug: voir ce qui est en DB
      const { data: rawRows, error: rawErr } = await supabase
        .from('memo_cards')
        .select('id, activity_id, course_id')
        .eq('user_id', profile.id);
      console.log('[MEMO] DB rows:', rawRows?.length ?? 0, rawErr?.message ?? 'ok');

      const loaded = await loadMemoCards(profile.id);
      console.log('[MEMO] resolved cards:', loaded.length);
      setCards(loaded);
    } catch (err) {
      console.error('[MEMO] loadCards error:', err);
    } finally {
      setLoading(false);
    }
  }

  // ── Stats ─────────────────────────────────────────────────────────────────
  const stats: MemoStats = {
    total: cards.length,
    mastered: cards.filter((c) => c.mastered).length,
    pinned: cards.filter((c) => c.pinned).length,
    struggling: cards.filter((c) => c.score <= 4 && !c.mastered).length,
    successRate: cards.length > 0 && cards.some((c) => c.timesSeen > 0)
      ? Math.round(
          (cards.reduce((s, c) => s + c.timesCorrect, 0) /
            Math.max(1, cards.reduce((s, c) => s + c.timesSeen, 0))) * 100
        )
      : 0,
  };

  const dueCount = cards.filter(
    (c) => !c.mastered && new Date(c.nextReviewAt) <= new Date()
  ).length;
  const pinnedCount = cards.filter((c) => c.pinned && !c.mastered).length;
  const activeCards = cards.filter((c) => !c.mastered);

  // ── Handlers ──────────────────────────────────────────────────────────────

  async function handleCardComplete(card: MemoCardWithActivity, correct: boolean, score: number) {
    try {
      const updates = await updateMemoCard(card.id, correct, score, card);
      updateCard(card.activityId, updates);
    } catch (err) {
      console.error('updateMemoCard error:', err);
    }
  }

  async function handlePin(card: MemoCardWithActivity) {
    const newPinned = !card.pinned;
    try {
      await togglePin(card.id, newPinned);
      updateCard(card.activityId, { pinned: newPinned });
    } catch (err) {
      console.error('togglePin error:', err);
    }
  }

  async function handleMaster(card: MemoCardWithActivity) {
    try {
      await masterCard(card.id);
      updateCard(card.activityId, { mastered: true, score: 10 });
    } catch (err) {
      console.error('masterCard error:', err);
    }
  }

  async function handleSessionEnd(results: SessionResult[]) {
    setSessionResults(results);
    setScreen('recap');
    // triggerDropReward gère tout : RPC, store, animation globale
    if (profile?.id) await triggerDropReward(profile.id);
    // Historique pour le graphique 7 jours (silencieux)
    if (profile?.id && results.length > 0) {
      const correct = results.filter((r) => r.correct).length;
      void logMemoSession(profile.id, { total: results.length, correct });
      loadWeeklySessions(profile.id).then(setWeekly).catch(() => {});
    }
  }

  function handleStartSession(size: number) {
    setSessionSize(size);
    startSession(size);
    setScreen('session');
  }

  // ── Screens ───────────────────────────────────────────────────────────────

  if (screen === 'session') {
    if (sessionCards.length === 0) {
      return (
        <View style={styles.center}>
          <SealIcon size={56} />
          <Text style={styles.emptyTitle}>Rien à réviser !</Text>
          <Text style={styles.emptySub}>Toutes tes cartes sont à jour.</Text>
          <Pressable style={styles.backBtn} onPress={() => setScreen('home')}>
            <Text style={styles.backBtnText}>Retour</Text>
          </Pressable>
        </View>
      );
    }

    return (
      <MemoSessionPlayer
        cards={sessionCards}
        onCardComplete={handleCardComplete}
        onPin={handlePin}
        onMaster={handleMaster}
        onSessionEnd={handleSessionEnd}
        onBack={() => setScreen('home')}
      />
    );
  }

  if (screen === 'recap') {
    const correct = sessionResults.filter((r) => r.correct).length;
    const total = sessionResults.length;
    const pct = total > 0 ? Math.round((correct / total) * 100) : 0;

    return (
      <View style={styles.recapContainer}>
        <View style={{ alignItems: 'center', marginBottom: 8 }}>
          {pct >= 80
            ? <SealIcon size={56} />
            : pct >= 50
              ? <TrophyIcon size={56} color="#2E7D32" />
              : <BookIcon size={56} />}
        </View>
        <Text style={styles.recapTitle}>Session terminée !</Text>
        <Text style={styles.recapScore}>{correct}/{total} correctes · {pct}%</Text>

        {/* Mini résumé par carte */}
        <ScrollView style={styles.recapScroll} showsVerticalScrollIndicator={false}>
          {sessionResults.map(({ card, correct: c }, idx) => (
            <View
              key={`${card.activityId}-${idx}`}
              style={[styles.recapRow, { borderColor: c ? '#2E7D32' : '#C62828' }]}
            >
              <Text style={styles.recapRowIcon}>{c ? '✓' : '✗'}</Text>
              <View style={{ flex: 1 }}>
                <Text style={styles.recapRowModule}>{card.moduleTitle ?? '—'}</Text>
                <Text style={styles.recapRowType}>{card.activityType ?? '—'}</Text>
              </View>
              <ScoreDots score={card.score ?? 0} />
            </View>
          ))}
          <View style={{ height: 120 }} />
        </ScrollView>

        <View style={styles.recapFooter}>
          <Pressable style={styles.recapAgainBtn} onPress={() => handleStartSession(sessionSize)}>
            <Text style={styles.recapAgainBtnText}>Nouvelle session</Text>
          </Pressable>
          <Pressable
            style={[styles.recapHomeBtn]}
            onPress={() => { setScreen('home'); loadCards(); }}
          >
            <Text style={styles.recapHomeBtnText}>← Retour aux mémos</Text>
          </Pressable>
        </View>
      </View>
    );
  }

  // ── Home screen ───────────────────────────────────────────────────────────

  if (loading) {
    return (
      <View style={styles.center}>
        <ActivityIndicator color="#8B0030" size="large" />
      </View>
    );
  }

  if (cards.length === 0) {
    return (
      <View style={styles.center}>
        <BookIcon size={56} />
        <Text style={styles.emptyTitle}>Aucune fiche mémo</Text>
        <Text style={styles.emptySub}>
          Termine une leçon pour voir tes questions ici.
        </Text>
        <Pressable style={styles.backBtn} onPress={() => router.back()}>
          <Text style={styles.backBtnText}>← Retour</Text>
        </Pressable>
      </View>
    );
  }

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
      {/* Header — même style que le reste de l'app */}
      <View style={styles.topBar}>
        <Pressable style={styles.headerBackBtn} onPress={() => router.back()} hitSlop={8}>
          <Text style={styles.headerBackText}>‹</Text>
        </Pressable>
        <View style={styles.topBarCenter}>
          <Text style={styles.greeting}>Fiches mémo</Text>
          <Text style={styles.username} numberOfLines={1}>Répétition intelligente · {activeCards.length} cartes actives</Text>
        </View>
        <View style={{ width: 36 }} />
      </View>

      {/* Barre de stats */}
      <View style={styles.statsGrid}>
        <StatCard icon={<BookIcon size={24} />} label="Total" value={stats.total} color="#8B0030" />
        <StatCard icon={<TrophyIcon size={24} color="#2E7D32" />} label="Maîtrisées" value={stats.mastered} color="#2E7D32" />
        <StatCard icon={<PinIcon size={24} color="#F57F17" />} label="Épinglées" value={stats.pinned} color="#F57F17" />
        <StatCard icon={<FlameIcon size={24} color="#C62828" />} label="À retravailler" value={stats.struggling} color="#C62828" />
      </View>

      {/* Taux de réussite */}
      <View style={styles.rateCard}>
        <View style={styles.rateRow}>
          <Text style={styles.rateLabel}>Taux de réussite global</Text>
          <Text style={styles.rateValue}>{stats.successRate}%</Text>
        </View>
        <View style={styles.rateTrack}>
          <View style={[styles.rateFill, { width: `${stats.successRate}%` }]} />
        </View>
        <Text style={styles.rateSub}>
          {cards.reduce((s, c) => s + c.timesCorrect, 0)} correctes
          · {cards.reduce((s, c) => s + (c.timesSeen - c.timesCorrect), 0)} ratées
        </Text>
      </View>

      {/* CTA principal */}
      <View style={styles.sessionSection}>
        <Text style={styles.sectionLabel}>Ma session</Text>

        {pinnedCount > 0 && (
          <Pressable
            style={[styles.sessionBtn, styles.sessionBtnPinned]}
            onPress={() => handleStartSession(pinnedCount)}
          >
            <View style={styles.sessionBtnLeft}>
              <PinIcon size={20} color="#F57F17" />
              <View>
                <Text style={styles.sessionBtnTitle}>Réviser les épinglées</Text>
                <Text style={styles.sessionBtnSub}>{pinnedCount} carte{pinnedCount > 1 ? 's' : ''}</Text>
              </View>
            </View>
            <Text style={styles.sessionBtnArrow}>→</Text>
          </Pressable>
        )}

        {dueCount > 0 && (
          <Pressable
            style={[styles.sessionBtn, { borderColor: '#8B0030' }]}
            onPress={() => handleStartSession(Math.min(dueCount, 10))}
          >
            <View style={styles.sessionBtnLeft}>
              <ClockIcon size={20} />
              <View>
                <Text style={styles.sessionBtnTitle}>Cartes dues aujourd'hui</Text>
                <Text style={styles.sessionBtnSub}>
                  {dueCount > 10 ? `10 parmi ${dueCount} dues` : `${dueCount} carte${dueCount > 1 ? 's' : ''}`}
                </Text>
              </View>
            </View>
            <Text style={styles.sessionBtnArrow}>→</Text>
          </Pressable>
        )}

        {/* Sélecteur de taille */}
        <View style={styles.sizeCard}>
          <Text style={styles.sizeLabel}>Cartes par session</Text>
          <View style={styles.sizeRow}>
            {[5, 10, 15, 20].map((n) => (
              <Pressable
                key={n}
                style={[styles.sizeChip, sessionSize === n && styles.sizeChipActive]}
                onPress={() => setSessionSize(n)}
              >
                <Text style={[styles.sizeChipText, sessionSize === n && styles.sizeChipTextActive]}>
                  {n}
                </Text>
              </Pressable>
            ))}
            <Pressable
              style={[styles.sizeChip, sessionSize === -1 && styles.sizeChipActive]}
              onPress={() => setSessionSize(-1)}
            >
              <Text style={[styles.sizeChipText, sessionSize === -1 && styles.sizeChipTextActive]}>
                Tout
              </Text>
            </Pressable>
          </View>
          <Pressable
            style={[styles.startBtn, activeCards.length === 0 && styles.startBtnDisabled]}
            onPress={() => handleStartSession(
              sessionSize === -1 ? Math.max(activeCards.length, 1) : sessionSize
            )}
            disabled={activeCards.length === 0}
          >
            <PlayIcon size={18} color="#fff" />
            <Text style={styles.startBtnText}>
              {sessionSize === -1
                ? `Réviser (${activeCards.length})`
                : `Session de ${Math.min(sessionSize, Math.max(activeCards.length, 1))} cartes`}
            </Text>
          </Pressable>
          <Text style={styles.sizeHint}>Sélection intelligente : épinglées, dues puis difficultés</Text>
        </View>
      </View>

      {/* Progrès 7 jours */}
      <WeeklyChart sessions={weekly} />

      {/* Cartes épinglées */}
      {cards.filter((c) => c.pinned && !c.mastered).length > 0 && (
        <>
          <Text style={[styles.sectionLabel, { marginHorizontal: 20, marginTop: 8 }]}>Épinglées</Text>
          {cards.filter((c) => c.pinned && !c.mastered).map((card) => (
            <MemoCardRow key={card.activityId} card={card} onUnpin={() => handlePin(card)} />
          ))}
        </>
      )}

      {/* À retravailler */}
      {cards.filter((c) => c.score <= 4 && !c.mastered && !c.pinned).length > 0 && (
        <>
          <View style={styles.struggleHeader}>
            <Text style={[styles.sectionLabel, { marginHorizontal: 0, marginBottom: 0 }]}>À retravailler</Text>
            <Pressable
              style={styles.struggleBtn}
              onPress={() => {
                const struggling = cards.filter((c) => c.score <= 4 && !c.mastered && !c.pinned);
                startSessionWith(struggling);
                setScreen('session');
              }}
            >
              <PlayIcon size={13} color="#fff" />
              <Text style={styles.struggleBtnText}>
                Réviser ({cards.filter((c) => c.score <= 4 && !c.mastered && !c.pinned).length})
              </Text>
            </Pressable>
          </View>
          {cards
            .filter((c) => c.score <= 4 && !c.mastered && !c.pinned)
            .slice(0, 5)
            .map((card) => (
              <MemoCardRow key={card.activityId} card={card} onUnpin={() => handlePin(card)} />
            ))}
        </>
      )}

      <View style={{ height: 40 }} />
    </ScrollView>
  );
}

// ── Sub-components ─────────────────────────────────────────────────────────────

function StatCard({ icon, label, value, color }: { icon: React.ReactNode; label: string; value: number; color: string }) {
  return (
    <View style={styles.statCard}>
      {icon}
      <Text style={[styles.statValue, { color }]}>{value}</Text>
      <Text style={styles.statLabel}>{label}</Text>
    </View>
  );
}

function ScoreDots({ score }: { score: number }) {
  const filled = Math.round(score / 2); // 0-5 dots
  return (
    <View style={styles.scoreDots}>
      {Array.from({ length: 5 }).map((_, i) => (
        <View
          key={i}
          style={[styles.scoreDot, i < filled && styles.scoreDotFilled]}
        />
      ))}
    </View>
  );
}

// ── Graphique 7 derniers jours ────────────────────────────────────────────────

const DAY_LETTERS = ['D', 'L', 'M', 'M', 'J', 'V', 'S'];

function WeeklyChart({ sessions }: { sessions: { date: string; total: number; correct: number }[] }) {
  // Agréger par jour local (7 derniers jours incluant aujourd'hui)
  const days: { key: string; label: string; total: number; correct: number }[] = [];
  for (let i = 6; i >= 0; i--) {
    const d = new Date();
    d.setDate(d.getDate() - i);
    const key = `${d.getFullYear()}-${d.getMonth()}-${d.getDate()}`;
    days.push({ key, label: DAY_LETTERS[d.getDay()], total: 0, correct: 0 });
  }
  sessions.forEach((s) => {
    const d = new Date(s.date);
    const key = `${d.getFullYear()}-${d.getMonth()}-${d.getDate()}`;
    const day = days.find((x) => x.key === key);
    if (day) {
      day.total += s.total;
      day.correct += s.correct;
    }
  });

  const max = Math.max(1, ...days.map((d) => d.total));
  const weekTotal = days.reduce((s, d) => s + d.total, 0);

  return (
    <View style={styles.weekCard}>
      <View style={styles.weekHeader}>
        <Text style={styles.weekTitle}>Cette semaine</Text>
        <Text style={styles.weekTotal}>{weekTotal} carte{weekTotal > 1 ? 's' : ''}</Text>
      </View>
      <View style={styles.weekBars}>
        {days.map((d, i) => {
          const rate = d.total > 0 ? d.correct / d.total : 0;
          const barColor = d.total === 0 ? '#E8D5DB' : rate >= 0.8 ? '#2E7D32' : rate >= 0.5 ? '#8B0030' : '#C62828';
          return (
            <View key={d.key + i} style={styles.weekDay}>
              <View style={styles.weekTrack}>
                <View style={[styles.weekFill, {
                  height: `${Math.max(d.total > 0 ? 12 : 4, (d.total / max) * 100)}%`,
                  backgroundColor: barColor,
                }]} />
              </View>
              <Text style={styles.weekCount}>{d.total > 0 ? d.total : ''}</Text>
              <Text style={styles.weekLabel}>{d.label}</Text>
            </View>
          );
        })}
      </View>
    </View>
  );
}

function MemoCardRow({ card, onUnpin }: { card: MemoCardWithActivity; onUnpin: () => void }) {
  const typeIcons: Record<string, React.ReactNode> = {
    qcm: <HelpIcon size={20} color="#9E8A8F" />,
    pair: <LinkIcon size={20} color="#9E8A8F" />,
    sort: <SortIcon size={20} color="#9E8A8F" />,
    fill: <PenIcon size={20} color="#9E8A8F" />,
    spot: <TargetIcon size={20} color="#9E8A8F" />,
  };

  let preview = '';
  const a = card.activity as any;
  if (a.question) preview = a.question;
  else if (a.instruction) preview = a.instruction;
  else if (a.sentence) preview = a.sentence;

  return (
    <View style={styles.cardRow}>
      {typeIcons[card.activityType] ?? <PlayIcon size={20} color="#9E8A8F" />}
      <View style={{ flex: 1 }}>
        <Text style={styles.cardRowModule}>{card.moduleTitle}</Text>
        <Text style={styles.cardRowPreview} numberOfLines={1}>{preview}</Text>
      </View>
      <ScoreDots score={card.score} />
      {card.pinned && (
        <Pressable onPress={onUnpin} style={styles.unpinBtn}>
          <PinIcon size={16} />
        </Pressable>
      )}
    </View>
  );
}

// ── Styles ─────────────────────────────────────────────────────────────────────

const COLORS = { bg: '#FBF7F4', wine: '#8B0030', text: '#1A0008', muted: '#9E8A8F', border: '#E8D5DB', white: '#FFFFFF' };

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.bg },
  content: { paddingBottom: 40 },
  center: { flex: 1, backgroundColor: COLORS.bg, alignItems: 'center', justifyContent: 'center', gap: 10, padding: 32 },

  emptyEmoji: { fontSize: 56 },
  emptyTitle: { fontFamily: Fonts.display, fontSize: 24, color: COLORS.text, textAlign: 'center' },
  emptySub: { fontFamily: Fonts.body, fontSize: 14, color: COLORS.muted, textAlign: 'center', lineHeight: 20 },
  backBtn: { backgroundColor: COLORS.wine, borderRadius: 14, paddingVertical: 12, paddingHorizontal: 24, marginTop: 8 },
  backBtnText: { fontFamily: Fonts.bodyBold, fontSize: 14, color: '#fff' },

  pageTitle: { fontFamily: Fonts.display, fontSize: 32, color: COLORS.text, marginBottom: 2 },
  pageSub: { fontFamily: Fonts.body, fontSize: 13, color: COLORS.muted, marginBottom: 20 },
  topBar: {
    flexDirection: 'row', alignItems: 'center', gap: 12,
    paddingHorizontal: 20, paddingTop: 60, paddingBottom: 12,
  },
  headerBackBtn: {
    width: 36, height: 36, borderRadius: 18, backgroundColor: '#E8D5DB',
    alignItems: 'center', justifyContent: 'center',
  },
  headerBackText: { fontFamily: Fonts.bodyBold, fontSize: 18, color: '#8B0030' },
  topBarCenter: { flex: 1 },
  greeting: { fontFamily: Fonts.display, fontSize: 22, color: COLORS.text },
  username: { fontFamily: Fonts.body, fontSize: 12, color: COLORS.muted, marginTop: 2 },

  // Stats grid 2×2
  statsGrid: { flexDirection: 'row', flexWrap: 'wrap', paddingHorizontal: 20, gap: 10, marginBottom: 16 },
  statCard: {
    width: '47%', backgroundColor: COLORS.white, borderRadius: 14,
    borderWidth: 1, borderColor: COLORS.border, padding: 14, alignItems: 'center', gap: 4,
  },
  statEmoji: { fontSize: 22 },
  statValue: { fontFamily: Fonts.bodyBold, fontSize: 22 },
  statLabel: { fontFamily: Fonts.body, fontSize: 11, color: COLORS.muted },

  // Rate card
  rateCard: {
    marginHorizontal: 20, backgroundColor: COLORS.white, borderRadius: 14,
    borderWidth: 1, borderColor: COLORS.border, padding: 16, gap: 8, marginBottom: 24,
  },
  rateRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  rateLabel: { fontFamily: Fonts.bodySemi, fontSize: 14, color: COLORS.text },
  rateValue: { fontFamily: Fonts.bodyBold, fontSize: 18, color: COLORS.wine },
  rateTrack: { height: 8, backgroundColor: '#E8D5DB', borderRadius: 4, overflow: 'hidden' },
  rateFill: { height: '100%', backgroundColor: COLORS.wine, borderRadius: 4 },
  rateSub: { fontFamily: Fonts.body, fontSize: 12, color: COLORS.muted },

  sectionLabel: {
    fontFamily: Fonts.bodySemi, fontSize: 11, color: COLORS.muted,
    textTransform: 'uppercase', letterSpacing: 1, marginBottom: 10,
  },

  // Session buttons
  sessionSection: { paddingHorizontal: 20, gap: 10, marginBottom: 24 },
  sessionBtn: {
    backgroundColor: COLORS.white, borderRadius: 14,
    borderWidth: 1.5, borderColor: COLORS.border,
    padding: 14, flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center',
  },
  sessionBtnPinned: { borderColor: '#F9A825', backgroundColor: '#FFF8E1' },
  sessionBtnLeft: { flexDirection: 'row', alignItems: 'center', gap: 10, flex: 1 },
  sessionBtnTitle: { fontFamily: Fonts.bodySemi, fontSize: 15, color: COLORS.text },
  sessionBtnSub: { fontFamily: Fonts.body, fontSize: 12, color: COLORS.muted },
  sessionBtnArrow: { fontFamily: Fonts.bodyBold, fontSize: 18, color: COLORS.wine },

  // Sélecteur de taille + CTA
  sizeCard: {
    backgroundColor: COLORS.white, borderRadius: 14,
    borderWidth: 1.5, borderColor: COLORS.border,
    padding: 14, gap: 10,
  },
  sizeLabel: { fontFamily: Fonts.bodySemi, fontSize: 14, color: COLORS.text },
  sizeRow: { flexDirection: 'row', gap: 8 },
  sizeChip: {
    flex: 1, borderRadius: 10, paddingVertical: 9, alignItems: 'center',
    backgroundColor: '#F0EDE8',
  },
  sizeChipActive: { backgroundColor: COLORS.wine },
  sizeChipText: { fontFamily: Fonts.bodyBold, fontSize: 13, color: COLORS.muted },
  sizeChipTextActive: { color: '#fff' },
  startBtn: {
    backgroundColor: COLORS.wine, borderRadius: 12, paddingVertical: 14,
    flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8,
  },
  startBtnDisabled: { opacity: 0.4 },
  startBtnText: { fontFamily: Fonts.bodyBold, fontSize: 15, color: '#fff' },
  sizeHint: { fontFamily: Fonts.body, fontSize: 11, color: COLORS.muted, textAlign: 'center' },

  // Graphique hebdo
  weekCard: {
    marginHorizontal: 20, backgroundColor: COLORS.white, borderRadius: 14,
    borderWidth: 1, borderColor: COLORS.border, padding: 16, gap: 12, marginBottom: 24,
  },
  weekHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  weekTitle: { fontFamily: Fonts.bodyBold, fontSize: 14, color: COLORS.text },
  weekTotal: { fontFamily: Fonts.bodySemi, fontSize: 12, color: COLORS.wine },
  weekBars: { flexDirection: 'row', gap: 6, alignItems: 'stretch' },
  weekDay: { flex: 1, alignItems: 'center', gap: 4 },
  weekTrack: {
    height: 72, width: '100%', maxWidth: 28, backgroundColor: '#F5EFEF',
    borderRadius: 6, overflow: 'hidden', justifyContent: 'flex-end',
  },
  weekFill: { width: '100%', borderRadius: 6 },
  weekCount: { fontFamily: Fonts.bodyBold, fontSize: 10, color: COLORS.text, height: 13 },
  weekLabel: { fontFamily: Fonts.body, fontSize: 10, color: COLORS.muted },

  // Session "à retravailler"
  struggleHeader: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between',
    marginHorizontal: 20, marginTop: 8, marginBottom: 10,
  },
  struggleBtn: {
    flexDirection: 'row', alignItems: 'center', gap: 6,
    backgroundColor: '#C62828', borderRadius: 20, paddingHorizontal: 12, paddingVertical: 7,
  },
  struggleBtnText: { fontFamily: Fonts.bodyBold, fontSize: 12, color: '#fff' },

  // Card rows
  cardRow: {
    flexDirection: 'row', alignItems: 'center', gap: 10,
    backgroundColor: COLORS.white, marginHorizontal: 20, marginBottom: 6,
    borderRadius: 12, borderWidth: 1, borderColor: COLORS.border, padding: 12,
  },
  cardRowEmoji: { fontSize: 20 },
  cardRowModule: { fontFamily: Fonts.bodySemi, fontSize: 11, color: COLORS.muted },
  cardRowPreview: { fontFamily: Fonts.body, fontSize: 13, color: COLORS.text },
  scoreDots: { flexDirection: 'row', gap: 3 },
  scoreDot: { width: 7, height: 7, borderRadius: 4, backgroundColor: '#E8D5DB' },
  scoreDotFilled: { backgroundColor: '#8B0030' },
  unpinBtn: { padding: 4 },
  unpinBtnText: { fontSize: 16 },

  // Recap
  recapContainer: { flex: 1, backgroundColor: COLORS.bg, paddingTop: 60, paddingHorizontal: 20 },
  recapEmoji: { fontSize: 56, textAlign: 'center', marginBottom: 8 },
  recapTitle: { fontFamily: Fonts.display, fontSize: 30, color: COLORS.text, textAlign: 'center', marginBottom: 4 },
  recapScore: { fontFamily: Fonts.bodySemi, fontSize: 16, color: COLORS.muted, textAlign: 'center', marginBottom: 20 },
  recapScroll: { flex: 1 },
  recapRow: {
    flexDirection: 'row', alignItems: 'center', gap: 10,
    backgroundColor: COLORS.white, borderRadius: 12, borderWidth: 1.5, padding: 12, marginBottom: 8,
  },
  recapRowIcon: { fontFamily: Fonts.bodyBold, fontSize: 18 },
  recapRowModule: { fontFamily: Fonts.bodySemi, fontSize: 13, color: COLORS.text },
  recapRowType: { fontFamily: Fonts.body, fontSize: 11, color: COLORS.muted },
  recapFooter: { paddingTop: 12, paddingBottom: 36, gap: 8 },
  recapAgainBtn: { backgroundColor: COLORS.wine, borderRadius: 14, paddingVertical: 14, alignItems: 'center' },
  recapAgainBtnText: { fontFamily: Fonts.bodyBold, fontSize: 15, color: '#fff' },
  recapHomeBtn: {
    borderRadius: 14, paddingVertical: 12, alignItems: 'center',
    backgroundColor: COLORS.white, borderWidth: 1.5, borderColor: COLORS.border,
  },
  recapHomeBtnText: { fontFamily: Fonts.bodySemi, fontSize: 14, color: COLORS.muted },
});
