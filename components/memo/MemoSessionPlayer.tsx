import { useEffect, useRef, useState } from 'react';
import { Animated, Platform, Pressable, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import type { MemoCardWithActivity } from '@/store/useMemoStore';
import QCMActivityView from '@/components/lesson/activities/QCMActivity';
import PairActivityView from '@/components/lesson/activities/PairActivity';
import SortActivityView from '@/components/lesson/activities/SortActivity';
import FillActivityView from '@/components/lesson/activities/FillActivity';
import SpotActivityView from '@/components/lesson/activities/SpotActivity';
import MapActivityView from '@/components/lesson/activities/MapActivity';
import LabelActivityView from '@/components/lesson/activities/LabelActivity';
import { PinIcon, TrophyIcon } from '@/components/UiIcons';
import { Fonts } from '@/constants/fonts';

interface Props {
  cards: MemoCardWithActivity[];
  onCardComplete: (card: MemoCardWithActivity, correct: boolean, score: number) => void;
  onPin: (card: MemoCardWithActivity) => void;
  onMaster: (card: MemoCardWithActivity) => void;
  onSessionEnd: (results: SessionResult[]) => void;
  onBack: () => void;
}

export interface SessionResult {
  card: MemoCardWithActivity;
  correct: boolean;
  score: number;
}

export default function MemoSessionPlayer({ cards, onCardComplete, onPin, onMaster, onSessionEnd, onBack }: Props) {
  const insets = useSafeAreaInsets();
  const [index, setIndex] = useState(0);
  const [results, setResults] = useState<SessionResult[]>([]);
  const [lastCorrect, setLastCorrect] = useState<boolean | null>(null);
  const [showPinMenu, setShowPinMenu] = useState(false);
  const [activityKey, setActivityKey] = useState(0);
  const completedRef = useRef(false); // guard contre les double-appels memoMode

  const slideAnim = useRef(new Animated.Value(0)).current;
  const progressAnim = useRef(new Animated.Value(0)).current;

  const total = cards.length;
  const current = cards[index];

  // Reset complet quand une NOUVELLE session arrive (sinon l'index pointe
  // dans le vide → écran blanc sans boutons)
  // On compare les IDs pour éviter le reset quand le store recharge les mêmes cartes
  const cardsKey = cards.map((c) => c.activityId).join(',');
  const prevKeyRef = useRef(cardsKey);
  useEffect(() => {
    if (prevKeyRef.current === cardsKey) return; // mêmes cartes → pas de reset
    prevKeyRef.current = cardsKey;
    setIndex(0);
    setResults([]);
    setLastCorrect(null);
    setShowPinMenu(false);
    setActivityKey(0);
    completedRef.current = false;
    progressAnim.setValue(0);
    slideAnim.setValue(0);
  }, [cardsKey]);

  function animateToNext(next: number) {
    Animated.timing(slideAnim, { toValue: -30, duration: 150, useNativeDriver: true }).start(() => {
      setIndex(next);
      setLastCorrect(null);
      setShowPinMenu(false);
      setActivityKey((k) => k + 1);
      slideAnim.setValue(30);
      Animated.timing(slideAnim, { toValue: 0, duration: 200, useNativeDriver: true }).start();
    });
    Animated.timing(progressAnim, { toValue: next / total, duration: 400, useNativeDriver: false }).start();
  }

  function handleComplete(correct: boolean, score: number) {
    if (completedRef.current) return; // guard double-appel
    completedRef.current = true;
    setLastCorrect(correct);
    const result: SessionResult = { card: current, correct, score };
    const newResults = [...results, result];
    setResults(newResults);
    onCardComplete(current, correct, score);
    setShowPinMenu(true);
  }

  function handleNext() {
    completedRef.current = false; // reset pour la prochaine carte
    const next = index + 1;
    if (next >= total) {
      onSessionEnd(results);
      return;
    }
    animateToNext(next);
  }

  // Sécurité anti-blocage : passer une carte récalcitrante.
  // Comptée comme ratée (score 0 → reviendra vite), jamais bloquant.
  function handleSkip() {
    if (completedRef.current) return;
    completedRef.current = true;
    const result: SessionResult = { card: current, correct: false, score: 0 };
    const newResults = [...results, result];
    setResults(newResults);
    onCardComplete(current, false, 0);
    completedRef.current = false;
    const next = index + 1;
    if (next >= total) {
      onSessionEnd(newResults);
      return;
    }
    animateToNext(next);
  }

  if (!current) return null;

  const progressWidth = progressAnim.interpolate({ inputRange: [0, 1], outputRange: ['0%', '100%'] });
  const isPinned = current.pinned;
  const isMastered = current.mastered;

  const PIN_MENU_HEIGHT = 160; // hauteur approximative du menu (pin + suivant)

  return (
    <View style={[styles.container, { paddingTop: insets.top + 8 }]}>
      {/* Header */}
      <View style={styles.header}>
        <Pressable style={styles.backBtn} onPress={onBack}>
          <Text style={styles.backBtnText}>←</Text>
        </Pressable>
        <View style={styles.progressTrack}>
          <Animated.View style={[styles.progressFill, { width: progressWidth, backgroundColor: current.courseColor }]} />
        </View>
        <Text style={styles.counter}>{index + 1}/{total}</Text>
        <Pressable style={styles.skipBtn} onPress={handleSkip}>
          <Text style={styles.skipBtnText}>Passer</Text>
        </Pressable>
      </View>

      {/* Badge module */}
      <View style={styles.sourceBadge}>
        <View style={[styles.sourceTag, { backgroundColor: current.courseColor + '18' }]}>
          <Text style={[styles.sourceTagText, { color: current.courseColor }]}>
            {current.moduleTitle}
          </Text>
        </View>
        {isPinned && (
          <View style={styles.pinnedTag}>
            <PinIcon size={12} color="#F57F17" />
            <Text style={styles.pinnedTagText}>Épinglée</Text>
          </View>
        )}
      </View>

      {/* Activité — padding bottom réservé quand le menu est visible */}
      <Animated.View
        key={activityKey}
        style={[
          styles.activityWrap,
          { transform: [{ translateY: slideAnim }] },
          showPinMenu && { paddingBottom: PIN_MENU_HEIGHT + insets.bottom },
        ]}
      >
        <ActivityRenderer card={current} onComplete={handleComplete} />
      </Animated.View>

      {/* Menu pin/master/suivant — position absolue en bas */}
      {showPinMenu && lastCorrect !== null && (
        <View style={[
          styles.pinMenu,
          // La barre d'onglets est masquée pendant la session : le menu reste au ras du bas.
          { paddingBottom: insets.bottom + 12, bottom: 0 },
        ]}>
          <Pressable
            style={[styles.pinBtn, isPinned && styles.pinBtnActive]}
            onPress={() => { onPin(current); setShowPinMenu(false); handleNext(); }}
          >
            <View style={styles.pinBtnInner}>
              <PinIcon size={15} />
              <Text style={styles.pinBtnText}>
                {isPinned ? 'Désépingler' : 'Épingler'}
              </Text>
            </View>
          </Pressable>

          {current.score >= 9 && current.timesSeen >= 3 && !isMastered && (
            <Pressable
              style={styles.masterBtn}
              onPress={() => { onMaster(current); handleNext(); }}
            >
              <View style={styles.pinBtnInner}>
                <TrophyIcon size={15} color="#7A6000" />
                <Text style={styles.masterBtnText}>Je maîtrise — ne plus afficher</Text>
              </View>
            </Pressable>
          )}

          <Pressable
            style={[styles.nextBtn, { backgroundColor: lastCorrect ? '#2E7D32' : current.courseColor }]}
            onPress={handleNext}
          >
            <Text style={styles.nextBtnText}>
              {index + 1 >= total ? 'Terminer la session →' : 'Suivante →'}
            </Text>
          </Pressable>
        </View>
      )}
    </View>
  );
}

// ── Activity renderer — memoMode=true sur toutes les activités ────────────────

function ActivityRenderer({
  card,
  onComplete,
}: {
  card: MemoCardWithActivity;
  onComplete: (correct: boolean, score: number) => void;
}) {
  const { activity, courseColor } = card;
  const memo = true;
  switch (activity.type) {
    case 'qcm':  return <QCMActivityView  activity={activity} color={courseColor} memoMode={memo} onComplete={(c) => onComplete(c, c ? 10 : 2)} />;
    case 'pair': return <PairActivityView activity={activity} color={courseColor} memoMode={memo} onComplete={(c) => onComplete(c, c ? 10 : 3)} />;
    case 'sort': return <SortActivityView activity={activity} color={courseColor} memoMode={memo} onComplete={(c) => onComplete(c, c ? 10 : 3)} />;
    case 'fill': return <FillActivityView activity={activity} color={courseColor} memoMode={memo} onComplete={(c) => onComplete(c, c ? 10 : 2)} />;
    case 'spot': return <SpotActivityView activity={activity} color={courseColor} memoMode={memo} onComplete={(c) => onComplete(c, c ? 10 : 2)} />;
    case 'map':  return <MapActivityView  activity={activity} color={courseColor} memoMode={memo} onComplete={(c) => onComplete(c, c ? 10 : 2)} />;
    case 'label':return <LabelActivityView activity={activity} color={courseColor} memoMode={memo} onComplete={(c) => onComplete(c, c ? 10 : 3)} />;
    default:     return null;
  }
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#FBF7F4' },

  header: {
    flexDirection: 'row', alignItems: 'center', gap: 10,
    paddingHorizontal: 16, paddingBottom: 8,
  },
  backBtn: {
    width: 36, height: 36, borderRadius: 18,
    backgroundColor: '#E8D5DB', alignItems: 'center', justifyContent: 'center',
  },
  backBtnText: { fontFamily: Fonts.bodyBold, fontSize: 16, color: '#8B0030' },
  progressTrack: { flex: 1, height: 6, backgroundColor: '#E8D5DB', borderRadius: 3, overflow: 'hidden' },
  progressFill: { height: '100%', borderRadius: 3 },
  counter: { fontFamily: Fonts.body, fontSize: 12, color: '#9E8A8F', minWidth: 36, textAlign: 'right' },
  skipBtn: {
    paddingHorizontal: 10, paddingVertical: 6, borderRadius: 10,
    backgroundColor: '#F0EDE8',
  },
  skipBtnText: { fontFamily: Fonts.bodySemi, fontSize: 12, color: '#9E8A8F' },

  sourceBadge: { flexDirection: 'row', gap: 8, paddingHorizontal: 20, marginBottom: 8, alignItems: 'center' },
  sourceTag: { borderRadius: 20, paddingHorizontal: 10, paddingVertical: 4 },
  sourceTagText: { fontFamily: Fonts.bodySemi, fontSize: 12 },
  pinnedTag: { flexDirection: 'row', alignItems: 'center', gap: 4, backgroundColor: '#FFF8E1', borderRadius: 20, paddingHorizontal: 10, paddingVertical: 4 },
  pinnedTagText: { fontFamily: Fonts.bodySemi, fontSize: 12, color: '#F57F17' },

  activityWrap: { flex: 1 },

  pinMenu: {
    position: 'absolute',
    left: 0,
    right: 0,
    paddingHorizontal: 20,
    paddingTop: 10,
    gap: 8,
    borderTopWidth: 1,
    borderTopColor: '#E8D5DB',
    backgroundColor: '#FBF7F4',
    // Légère ombre vers le haut pour signaler qu'il y a du contenu scrollable au-dessus
    shadowColor: '#000',
    shadowOffset: { width: 0, height: -2 },
    shadowOpacity: 0.05,
    shadowRadius: 4,
    elevation: 8,
  },
  pinBtn: {
    borderRadius: 12, paddingVertical: 11, alignItems: 'center',
    backgroundColor: '#fff', borderWidth: 1.5, borderColor: '#E8D5DB',
  },
  pinBtnActive: { backgroundColor: '#FFF8E1', borderColor: '#F9A825' },
  pinBtnInner: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 6 },
  pinBtnText: { fontFamily: Fonts.bodySemi, fontSize: 13, color: '#1A0008' },
  masterBtn: {
    borderRadius: 12, paddingVertical: 11, alignItems: 'center',
    backgroundColor: '#FFFBEA', borderWidth: 1.5, borderColor: '#FFD180',
  },
  masterBtnText: { fontFamily: Fonts.bodySemi, fontSize: 13, color: '#7A6000' },
  nextBtn: { borderRadius: 14, paddingVertical: 14, alignItems: 'center' },
  nextBtnText: { fontFamily: Fonts.bodyBold, fontSize: 15, color: '#fff' },
});
