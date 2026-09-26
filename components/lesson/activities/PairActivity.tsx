import { useRef, useState, useEffect } from 'react';
import { Animated, Pressable, StyleSheet, Text, View } from 'react-native';
import type { PairActivity } from '@/data/courseTypes';
import { Fonts } from '@/constants/fonts';

interface Props {
  activity: PairActivity;
  color: string;
  onComplete: (correct: boolean) => void;
  memoMode?: boolean;
}

export default function PairActivityView({ activity, color, onComplete, memoMode = false }: Props) {
  const pairs = activity.pairs;

  // Shuffle right column once
  const [shuffledRight] = useState(() => [...pairs].sort(() => Math.random() - 0.5));

  const [selectedLeft, setSelectedLeft] = useState<string | null>(null);
  const [matched, setMatched] = useState<Record<string, string>>({}); // leftId → rightId
  const [errors, setErrors] = useState<string[]>([]);
  const [done, setDone] = useState(false);

  const shakeAnims = useRef<Record<string, Animated.Value>>(
    Object.fromEntries(pairs.map((p) => [p.id, new Animated.Value(0)]))
  ).current;

  function shake(id: string) {
    Animated.sequence([
      Animated.timing(shakeAnims[id], { toValue: 8,  duration: 50, useNativeDriver: true }),
      Animated.timing(shakeAnims[id], { toValue: -8, duration: 50, useNativeDriver: true }),
      Animated.timing(shakeAnims[id], { toValue: 5,  duration: 50, useNativeDriver: true }),
      Animated.timing(shakeAnims[id], { toValue: 0,  duration: 50, useNativeDriver: true }),
    ]).start();
  }

  function handleLeft(id: string) {
    if (matched[id]) return;
    setSelectedLeft(id === selectedLeft ? null : id);
    setErrors([]);
  }

  function handleRight(rightId: string) {
    if (!selectedLeft) return;
    // Check if already matched
    const alreadyMatched = Object.values(matched).includes(rightId);
    if (alreadyMatched) return;

    const pair = pairs.find((p) => p.id === selectedLeft)!;
    const isCorrect = shuffledRight.find((p) => p.id === selectedLeft)?.right === pair.right &&
      shuffledRight.find((p) => p.right === shuffledRight.find((r) => r.id === rightId)?.right)?.id === selectedLeft;

    // Simpler correctness: the correct right for selectedLeft is pairs[selectedLeft].right
    const correctRight = pair.right;
    const chosenRight = shuffledRight.find((p) => p.id === rightId)?.right
      ?? pairs.find((p) => p.id === rightId)?.right ?? '';

    // Find which pair has this rightId as its "right" value
    const chosenRightValue = shuffledRight.find((_p, idx) => shuffledRight[idx].id === rightId)?.right ?? '';

    if (correctRight === chosenRightValue) {
      const newMatched = { ...matched, [selectedLeft]: rightId };
      setMatched(newMatched);
      setSelectedLeft(null);
      if (Object.keys(newMatched).length === pairs.length) {
        setTimeout(() => setDone(true), 600);
      }
    } else {
      setErrors([selectedLeft, rightId]);
      shake(selectedLeft);
      setTimeout(() => setErrors([]), 800);
    }
  }

  const allCorrect = Object.keys(matched).length === pairs.length;

  if (done) {
    // En memoMode : onComplete appelé directement après animation
    if (memoMode) {
      setTimeout(() => onComplete(true), 600);
    }
    return (
      <View style={styles.doneContainer}>
        <Text style={styles.doneEmoji}>🎯</Text>
        <Text style={styles.doneTitle}>Toutes les paires trouvées !</Text>
        <View style={styles.donePairs}>
          {pairs.map((p) => (
            <View key={p.id} style={styles.donePairRow}>
              <Text style={styles.donePairLeft}>{p.left}</Text>
              <Text style={styles.donePairArrow}>→</Text>
              <Text style={styles.donePairRight}>{p.right}</Text>
            </View>
          ))}
        </View>
        {!memoMode && (
          <Pressable style={[styles.btn, { backgroundColor: '#2E7D32' }]} onPress={() => onComplete(true)}>
            <Text style={styles.btnText}>Continuer →</Text>
          </Pressable>
        )}
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <Text style={styles.label}>Association</Text>
      <Text style={styles.instruction}>{activity.instruction}</Text>

      <View style={styles.columns}>
        {/* Left column */}
        <View style={styles.col}>
          {pairs.map((pair) => {
            const isMatched = !!matched[pair.id];
            const isSelected = selectedLeft === pair.id;
            const isError = errors.includes(pair.id);
            return (
              <Animated.View key={pair.id} style={{ transform: [{ translateX: shakeAnims[pair.id] }] }}>
                <Pressable
                  style={[
                    styles.pill,
                    isMatched && { backgroundColor: '#F1F8E9', borderColor: '#2E7D32' },
                    isSelected && { backgroundColor: color + '15', borderColor: color },
                    isError && { backgroundColor: '#FFEBEE', borderColor: '#C62828' },
                    !isMatched && !isSelected && !isError && styles.pillDefault,
                  ]}
                  onPress={() => handleLeft(pair.id)}
                  disabled={isMatched}
                >
                  <Text style={[styles.pillText, isMatched && { color: '#2E7D32' }]}>{pair.left}</Text>
                  {isMatched && <Text style={styles.matchIcon}>✓</Text>}
                </Pressable>
              </Animated.View>
            );
          })}
        </View>

        {/* Right column */}
        <View style={styles.col}>
          {shuffledRight.map((pair) => {
            const isMatched = Object.values(matched).includes(pair.id);
            const isError = errors.includes(pair.id);
            return (
              <Pressable
                key={pair.id}
                style={[
                  styles.pill,
                  isMatched && { backgroundColor: '#F1F8E9', borderColor: '#2E7D32', opacity: 0.5 },
                  isError && { backgroundColor: '#FFEBEE', borderColor: '#C62828' },
                  !isMatched && !isError && styles.pillDefault,
                  selectedLeft && !isMatched && { borderColor: color },
                ]}
                onPress={() => handleRight(pair.id)}
                disabled={isMatched}
              >
                <Text style={[styles.pillText, isMatched && { color: '#2E7D32' }]}>{pair.right}</Text>
              </Pressable>
            );
          })}
        </View>
      </View>

      {selectedLeft && (
        <Text style={styles.hint}>Maintenant sélectionne la bonne réponse →</Text>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, paddingHorizontal: 24, paddingTop: 8 },
  label: {
    fontFamily: Fonts.bodySemi, fontSize: 11, color: '#9E8A8F',
    textTransform: 'uppercase', letterSpacing: 1, marginBottom: 10,
  },
  instruction: { fontFamily: Fonts.body, fontSize: 14, color: '#9E8A8F', marginBottom: 20 },
  columns: { flexDirection: 'row', gap: 10 },
  col: { flex: 1, gap: 10 },
  pill: {
    borderRadius: 12,
    borderWidth: 1.5,
    padding: 12,
    minHeight: 52,
    justifyContent: 'center',
    alignItems: 'center',
    flexDirection: 'row',
    gap: 6,
  },
  pillDefault: { backgroundColor: '#fff', borderColor: '#E8D5DB' },
  pillText: { fontFamily: Fonts.bodySemi, fontSize: 13, color: '#1A0008', textAlign: 'center', flex: 1 },
  matchIcon: { fontSize: 14, color: '#2E7D32', fontWeight: '700' },
  hint: { fontFamily: Fonts.body, fontSize: 13, color: '#9E8A8F', textAlign: 'center', marginTop: 16 },
  // Done screen
  doneContainer: { flex: 1, paddingHorizontal: 24, paddingTop: 8, alignItems: 'center' },
  doneEmoji: { fontSize: 48, marginBottom: 8 },
  doneTitle: { fontFamily: Fonts.display, fontSize: 26, color: '#1A0008', marginBottom: 20 },
  donePairs: { width: '100%', gap: 8, marginBottom: 24 },
  donePairRow: {
    flexDirection: 'row', alignItems: 'center', gap: 8,
    backgroundColor: '#F1F8E9', borderRadius: 12, padding: 12,
    borderWidth: 1, borderColor: '#A5D6A7',
  },
  donePairLeft: { fontFamily: Fonts.bodySemi, fontSize: 13, color: '#1A0008', flex: 1 },
  donePairArrow: { fontFamily: Fonts.bodyBold, fontSize: 16, color: '#2E7D32' },
  donePairRight: { fontFamily: Fonts.bodySemi, fontSize: 13, color: '#1B5E20', flex: 1, textAlign: 'right' },
  btn: { width: '100%', borderRadius: 14, paddingVertical: 16, alignItems: 'center' },
  btnText: { fontFamily: Fonts.bodyBold, fontSize: 16, color: '#fff' },
});
