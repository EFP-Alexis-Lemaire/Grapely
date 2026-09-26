import { useRef, useState, useEffect } from 'react';
import { Animated, Pressable, StyleSheet, Text, View } from 'react-native';
import type { SpotActivity } from '@/data/courseTypes';
import { Fonts } from '@/constants/fonts';

interface Props {
  activity: SpotActivity;
  color: string;
  onComplete: (correct: boolean) => void;
  memoMode?: boolean;
}

export default function SpotActivityView({ activity, color, onComplete, memoMode = false }: Props) {
  const [selected, setSelected] = useState<string | null>(null);
  const [revealed, setRevealed] = useState(false);
  const fadeAnim = useRef(new Animated.Value(0)).current;
  const shakeAnim = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    setSelected(null);
    setRevealed(false);
    Animated.timing(fadeAnim, { toValue: 1, duration: 350, useNativeDriver: true }).start();
  }, [activity.id]);

  function handleSelect(id: string) {
    if (revealed) return;
    setSelected(id);
    setRevealed(true);
    if (id !== activity.correctId) {
      Animated.sequence([
        Animated.timing(shakeAnim, { toValue: 8, duration: 60, useNativeDriver: true }),
        Animated.timing(shakeAnim, { toValue: -8, duration: 60, useNativeDriver: true }),
        Animated.timing(shakeAnim, { toValue: 6, duration: 60, useNativeDriver: true }),
        Animated.timing(shakeAnim, { toValue: 0, duration: 60, useNativeDriver: true }),
      ]).start();
    }
    if (memoMode) {
      setTimeout(() => onComplete(id === activity.correctId), 400);
    }
  }

  const isCorrect = selected === activity.correctId;

  return (
    <Animated.View style={[styles.container, { opacity: fadeAnim }]}>
      <Text style={styles.label}>Trouve la bonne réponse</Text>
      <Text style={styles.question}>{activity.question}</Text>

      {/* 2×2 grid */}
      <Animated.View style={[styles.grid, { transform: [{ translateX: shakeAnim }] }]}>
        {activity.cards.map((card) => {
          const isThis = card.id === selected;
          const isAnswer = card.id === activity.correctId;
          let bg = '#fff';
          let border = '#E8D5DB';
          if (revealed) {
            if (isAnswer) { bg = '#F1F8E9'; border = '#2E7D32'; }
            else if (isThis) { bg = '#FFEBEE'; border = '#C62828'; }
            else { bg = '#faf8f7'; }
          } else if (isThis) {
            bg = color + '12'; border = color;
          }

          return (
            <Pressable
              key={card.id}
              style={({ pressed }) => [
                styles.card,
                { backgroundColor: bg, borderColor: border },
                revealed && !isAnswer && card.id !== selected && { opacity: 0.45 },
                pressed && !revealed && { opacity: 0.8 },
              ]}
              onPress={() => handleSelect(card.id)}
            >
              <Text style={styles.cardEmoji}>{card.emoji}</Text>
              <Text style={[
                styles.cardLabel,
                revealed && isAnswer && { color: '#1B5E20', fontFamily: Fonts.bodyBold },
                revealed && isThis && !isAnswer && { color: '#B71C1C' },
              ]}>
                {card.label}
              </Text>
              {revealed && isAnswer && <Text style={styles.check}>✓</Text>}
            </Pressable>
          );
        })}
      </Animated.View>

      {/* Explication */}
      {revealed && (
        <View style={[
          styles.explanation,
          { borderColor: isCorrect ? '#2E7D32' : '#C62828', backgroundColor: isCorrect ? '#F1F8E9' : '#FFEBEE' },
        ]}>
          <Text style={[styles.expTitle, { color: isCorrect ? '#1B5E20' : '#B71C1C' }]}>
            {isCorrect ? '✓ Exactement !' : '✗ Pas tout à fait...'}
          </Text>
          <Text style={styles.expText}>{activity.explanation}</Text>
        </View>
      )}

      {revealed && !memoMode && (
        <View style={styles.footer}>
          <Pressable
            style={[styles.btn, { backgroundColor: isCorrect ? '#2E7D32' : color }]}
            onPress={() => onComplete(isCorrect)}
          >
            <Text style={styles.btnText}>Continuer →</Text>
          </Pressable>
        </View>
      )}
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, paddingHorizontal: 24, paddingTop: 8 },
  label: {
    fontFamily: Fonts.bodySemi, fontSize: 11, color: '#9E8A8F',
    textTransform: 'uppercase', letterSpacing: 1, marginBottom: 10,
  },
  question: {
    fontFamily: Fonts.display, fontSize: 22, color: '#1A0008', lineHeight: 28, marginBottom: 24,
  },
  grid: { flexDirection: 'row', flexWrap: 'wrap', gap: 12 },
  card: {
    width: '47%',
    borderRadius: 16,
    borderWidth: 2,
    padding: 16,
    alignItems: 'center',
    gap: 8,
    minHeight: 110,
    justifyContent: 'center',
  },
  cardEmoji: { fontSize: 36 },
  cardLabel: {
    fontFamily: Fonts.bodySemi, fontSize: 13, color: '#1A0008', textAlign: 'center',
  },
  check: { fontSize: 18, color: '#2E7D32', fontWeight: '700' },
  explanation: {
    marginTop: 20,
    borderRadius: 14,
    borderWidth: 1.5,
    padding: 14,
    gap: 5,
  },
  expTitle: { fontFamily: Fonts.bodyBold, fontSize: 14 },
  expText: { fontFamily: Fonts.body, fontSize: 13, color: '#1A0008', lineHeight: 19 },
  footer: { padding: 0, paddingTop: 16, paddingBottom: 36 },
  btn: { borderRadius: 14, paddingVertical: 16, alignItems: 'center' },
  btnText: { fontFamily: Fonts.bodyBold, fontSize: 16, color: '#fff' },
});
