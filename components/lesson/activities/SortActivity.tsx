import { useRef, useState, useEffect } from 'react';
import { Animated, PanResponder, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import type { SortActivity, SortCard } from '@/data/courseTypes';
import { Fonts } from '@/constants/fonts';

interface Props {
  activity: SortActivity;
  color: string;
  onComplete: (correct: boolean) => void;
  memoMode?: boolean;
}

export default function SortActivityView({ activity, color, onComplete, memoMode = false }: Props) {
  const [cardIndex, setCardIndex] = useState(0);
  const [results, setResults] = useState<{ card: SortCard; userAnswer: boolean }[]>([]);
  const [showResult, setShowResult] = useState(false);
  const [swiping, setSwiping] = useState(false);

  const cardIndexRef = useRef(0);
  const resultsRef = useRef<{ card: SortCard; userAnswer: boolean }[]>([]);
  const swipingRef = useRef(false);

  const pan = useRef(new Animated.ValueXY()).current;
  const tilt = pan.x.interpolate({ inputRange: [-150, 0, 150], outputRange: ['-12deg', '0deg', '12deg'] });
  const trueOpacity  = pan.x.interpolate({ inputRange: [0, 80],   outputRange: [0, 1], extrapolate: 'clamp' });
  const falseOpacity = pan.x.interpolate({ inputRange: [-80, 0],  outputRange: [1, 0], extrapolate: 'clamp' });

  useEffect(() => {
    cardIndexRef.current = 0;
    resultsRef.current = [];
    swipingRef.current = false;
    setCardIndex(0);
    setResults([]);
    setShowResult(false);
    setSwiping(false);
    pan.setValue({ x: 0, y: 0 });
  }, [activity.id]);

  function swipe(userAnswer: boolean) {
    if (swipingRef.current) return;
    swipingRef.current = true;
    setSwiping(true);
    const idx = cardIndexRef.current;
    const cards = activity.cards;
    if (idx >= cards.length) return;
    const toX = userAnswer ? 400 : -400;
    Animated.timing(pan, { toValue: { x: toX, y: 0 }, duration: 220, useNativeDriver: false }).start(() => {
      const newResults = [...resultsRef.current, { card: cards[idx], userAnswer }];
      resultsRef.current = newResults;
      setResults(newResults);
      if (idx + 1 >= cards.length) {
        setShowResult(true);
      } else {
        pan.setValue({ x: 0, y: 0 });
        cardIndexRef.current = idx + 1;
        setCardIndex(idx + 1);
        swipingRef.current = false;
        setSwiping(false);
      }
    });
  }

  const panResponder = useRef(
    PanResponder.create({
      onMoveShouldSetPanResponder: (_, g) => Math.abs(g.dx) > 8,
      onPanResponderMove: Animated.event([null, { dx: pan.x, dy: pan.y }], { useNativeDriver: false }),
      onPanResponderRelease: (_, gesture) => {
        if (swipingRef.current) return;
        if (gesture.dx > 100)       swipe(true);
        else if (gesture.dx < -100) swipe(false);
        else Animated.spring(pan, { toValue: { x: 0, y: 0 }, useNativeDriver: false }).start();
      },
    })
  ).current;

  // ── Result screen ─────────────────────────────────────────────────────────
  if (showResult) {
    const correct = results.filter((r) => r.userAnswer === r.card.isTrue).length;
    const total = results.length;
    const allGood = correct === total;
    const isSuccess = correct >= Math.ceil(total / 2);

    // En memoMode : appelle onComplete directement, pas de bouton
    if (memoMode) {
      // Déclenche onComplete une seule fois après affichage du résumé
      setTimeout(() => onComplete(isSuccess), 500);
    }

    return (
      <ScrollView contentContainerStyle={styles.resultContainer} showsVerticalScrollIndicator={false}>
        <Text style={styles.resultEmoji}>{allGood ? '🎉' : '📚'}</Text>
        <Text style={styles.resultTitle}>{correct}/{total} correctes</Text>
        {results.map((r) => (
          <View
            key={r.card.id}
            style={[styles.resultRow, { borderColor: r.userAnswer === r.card.isTrue ? '#2E7D32' : '#C62828' }]}
          >
            <Text style={styles.resultIcon}>{r.userAnswer === r.card.isTrue ? '✓' : '✗'}</Text>
            <View style={{ flex: 1 }}>
              <Text style={styles.resultStatement}>{r.card.statement}</Text>
              <Text style={styles.resultExp}>{r.card.explanation}</Text>
            </View>
          </View>
        ))}
        {!memoMode && (
          <Pressable
            style={[styles.btn, { backgroundColor: allGood ? '#2E7D32' : color, marginTop: 16 }]}
            onPress={() => onComplete(isSuccess)}
          >
            <Text style={styles.btnText}>Continuer →</Text>
          </Pressable>
        )}
      </ScrollView>
    );
  }

  // ── Game screen ───────────────────────────────────────────────────────────
  const currentCard = activity.cards[cardIndex];
  if (!currentCard) return null;

  return (
    <View style={styles.container}>
      <Text style={styles.instruction}>{activity.instruction}</Text>

      <View style={styles.hintRow}>
        <View style={[styles.hintPill, { backgroundColor: '#FFEBEE' }]}>
          <Text style={[styles.hintPillText, { color: '#C62828' }]}>← FAUX</Text>
        </View>
        <Text style={styles.cardCount}>{cardIndex + 1} / {activity.cards.length}</Text>
        <View style={[styles.hintPill, { backgroundColor: '#F1F8E9' }]}>
          <Text style={[styles.hintPillText, { color: '#2E7D32' }]}>VRAI →</Text>
        </View>
      </View>

      <View style={styles.swipeIndicators} pointerEvents="none">
        <Animated.View style={[styles.swipeIndicator, styles.falseIndicator, { opacity: falseOpacity }]}>
          <Text style={styles.swipeIndicatorText}>FAUX</Text>
        </Animated.View>
        <Animated.View style={[styles.swipeIndicator, styles.trueIndicator, { opacity: trueOpacity }]}>
          <Text style={styles.swipeIndicatorText}>VRAI</Text>
        </Animated.View>
      </View>

      <Animated.View
        style={[styles.card, { transform: [{ translateX: pan.x }, { translateY: pan.y }, { rotate: tilt }] }]}
        {...panResponder.panHandlers}
      >
        <Text style={styles.cardText}>{currentCard.statement}</Text>
        <Text style={styles.cardHint}>← Swipe pour répondre →</Text>
      </Animated.View>

      <View style={styles.tapButtons}>
        <Pressable
          style={[styles.tapBtn, styles.tapFalse, swiping && styles.tapDisabled]}
          onPress={() => swipe(false)}
          disabled={swiping}
        >
          <Text style={styles.tapBtnText}>✗ FAUX</Text>
        </Pressable>
        <Pressable
          style={[styles.tapBtn, styles.tapTrue, swiping && styles.tapDisabled]}
          onPress={() => swipe(true)}
          disabled={swiping}
        >
          <Text style={styles.tapBtnText}>✓ VRAI</Text>
        </Pressable>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, paddingHorizontal: 24, paddingTop: 8, alignItems: 'center' },
  instruction: { fontFamily: Fonts.bodySemi, fontSize: 14, color: '#9E8A8F', textAlign: 'center', marginBottom: 16 },
  hintRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', width: '100%', marginBottom: 12 },
  hintPill: { borderRadius: 20, paddingHorizontal: 12, paddingVertical: 5 },
  hintPillText: { fontFamily: Fonts.bodyBold, fontSize: 12 },
  cardCount: { fontFamily: Fonts.body, fontSize: 13, color: '#9E8A8F' },
  swipeIndicators: { position: 'absolute', top: 100, left: 24, right: 24, flexDirection: 'row', justifyContent: 'space-between', zIndex: 10 },
  swipeIndicator: { paddingHorizontal: 16, paddingVertical: 8, borderRadius: 8, borderWidth: 3 },
  falseIndicator: { borderColor: '#C62828', backgroundColor: '#FFEBEE' },
  trueIndicator:  { borderColor: '#2E7D32', backgroundColor: '#F1F8E9' },
  swipeIndicatorText: { fontFamily: Fonts.bodyBold, fontSize: 16 },
  card: {
    width: '100%', backgroundColor: '#fff', borderRadius: 20, borderWidth: 1.5,
    borderColor: '#E8D5DB', padding: 28, alignItems: 'center', justifyContent: 'center',
    minHeight: 200, shadowColor: '#000', shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.1, shadowRadius: 12, elevation: 4, marginTop: 24,
  },
  cardText: { fontFamily: Fonts.displaySemi, fontSize: 20, color: '#1A0008', textAlign: 'center', lineHeight: 28 },
  cardHint: { fontFamily: Fonts.body, fontSize: 12, color: '#C8B4BB', marginTop: 20 },
  tapButtons: { flexDirection: 'row', gap: 12, marginTop: 32, width: '100%' },
  tapBtn: { flex: 1, borderRadius: 14, paddingVertical: 14, alignItems: 'center' },
  tapFalse: { backgroundColor: '#FFEBEE', borderWidth: 1.5, borderColor: '#C62828' },
  tapTrue:  { backgroundColor: '#F1F8E9', borderWidth: 1.5, borderColor: '#2E7D32' },
  tapBtnText: { fontFamily: Fonts.bodyBold, fontSize: 15, color: '#1A0008' },
  tapDisabled: { opacity: 0.4 },
  resultContainer: { paddingHorizontal: 24, paddingTop: 16, paddingBottom: 36 },
  resultEmoji: { fontSize: 48, textAlign: 'center', marginBottom: 8 },
  resultTitle: { fontFamily: Fonts.display, fontSize: 28, color: '#1A0008', textAlign: 'center', marginBottom: 20 },
  resultRow: { flexDirection: 'row', gap: 10, backgroundColor: '#fff', borderRadius: 12, borderWidth: 1.5, padding: 12, marginBottom: 8, alignItems: 'flex-start' },
  resultIcon: { fontSize: 18, fontWeight: '700', marginTop: 1 },
  resultStatement: { fontFamily: Fonts.bodySemi, fontSize: 13, color: '#1A0008', marginBottom: 3 },
  resultExp: { fontFamily: Fonts.body, fontSize: 12, color: '#9E8A8F', lineHeight: 17 },
  btn: { borderRadius: 14, paddingVertical: 16, alignItems: 'center' },
  btnText: { fontFamily: Fonts.bodyBold, fontSize: 16, color: '#fff' },
});
