import { useRef, useState, useEffect } from 'react';
import { Animated, Pressable, StyleSheet, Text, View } from 'react-native';
import type { FillActivity } from '@/data/courseTypes';
import { Fonts } from '@/constants/fonts';

interface Props {
  activity: FillActivity;
  color: string;
  onComplete: (correct: boolean) => void;
  memoMode?: boolean;
}

export default function FillActivityView({ activity, color, onComplete, memoMode = false }: Props) {
  const [selected, setSelected] = useState<string | null>(null);
  const [revealed, setRevealed] = useState(false);
  const fadeAnim = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    setSelected(null);
    setRevealed(false);
    Animated.timing(fadeAnim, { toValue: 1, duration: 350, useNativeDriver: true }).start();
  }, [activity.id]);

  function handleSelect(option: string) {
    if (revealed) return;
    setSelected(option);
    setRevealed(true);
    if (memoMode) {
      setTimeout(() => onComplete(option === activity.correctAnswer), 400);
    }
  }

  const isCorrect = selected === activity.correctAnswer;

  // Split sentence around ___
  const [before, after] = activity.sentence.split('___');

  return (
    <Animated.View style={[styles.container, { opacity: fadeAnim }]}>
      <Text style={styles.label}>Complète la phrase</Text>
      <Text style={styles.instruction}>{activity.instruction}</Text>

      {/* Sentence display */}
      <View style={styles.sentenceBox}>
        <Text style={styles.sentencePart}>{before}</Text>
        <View style={[
          styles.blank,
          revealed && { borderColor: isCorrect ? '#2E7D32' : '#C62828', borderStyle: 'solid' },
        ]}>
          {selected ? (
            <Text style={[
              styles.blankFilled,
              { color: isCorrect ? '#1B5E20' : '#B71C1C' },
            ]}>
              {selected}
            </Text>
          ) : (
            <Text style={styles.blankPlaceholder}>        </Text>
          )}
        </View>
        {after ? <Text style={styles.sentencePart}>{after}</Text> : null}
      </View>

      {/* Options */}
      <View style={styles.options}>
        {activity.options.map((opt) => {
          let bg = '#fff';
          let border = '#E8D5DB';
          let textColor = '#1A0008';
          if (revealed) {
            if (opt === activity.correctAnswer) { bg = '#F1F8E9'; border = '#2E7D32'; textColor = '#1B5E20'; }
            else if (opt === selected) { bg = '#FFEBEE'; border = '#C62828'; textColor = '#B71C1C'; }
            else { bg = '#faf8f7'; textColor = '#9E8A8F'; }
          } else if (opt === selected) {
            bg = color + '12'; border = color;
          }

          return (
            <Pressable
              key={opt}
              style={({ pressed }) => [
                styles.option,
                { backgroundColor: bg, borderColor: border },
                pressed && !revealed && { opacity: 0.8 },
              ]}
              onPress={() => handleSelect(opt)}
            >
              <Text style={[styles.optionText, { color: textColor }]}>{opt}</Text>
              {revealed && opt === activity.correctAnswer && <Text style={styles.optIcon}>✓</Text>}
              {revealed && opt === selected && opt !== activity.correctAnswer && <Text style={styles.optIcon}>✗</Text>}
            </Pressable>
          );
        })}
      </View>

      {/* Explication */}
      {revealed && (
        <View style={[
          styles.explanation,
          { borderColor: isCorrect ? '#2E7D32' : '#C62828', backgroundColor: isCorrect ? '#F1F8E9' : '#FFEBEE' },
        ]}>
          <Text style={[styles.expTitle, { color: isCorrect ? '#1B5E20' : '#B71C1C' }]}>
            {isCorrect ? '✓ Parfait !' : `✗ La bonne réponse : "${activity.correctAnswer}"`}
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
  instruction: { fontFamily: Fonts.body, fontSize: 14, color: '#9E8A8F', marginBottom: 16 },
  sentenceBox: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    alignItems: 'center',
    backgroundColor: '#fff',
    borderRadius: 14,
    borderWidth: 1,
    borderColor: '#E8D5DB',
    padding: 16,
    marginBottom: 24,
    gap: 4,
  },
  sentencePart: { fontFamily: Fonts.bodySemi, fontSize: 17, color: '#1A0008' },
  blank: {
    borderBottomWidth: 2,
    borderStyle: 'dashed',
    borderColor: '#9E8A8F',
    minWidth: 80,
    paddingHorizontal: 8,
    paddingBottom: 2,
    alignItems: 'center',
  },
  blankFilled: { fontFamily: Fonts.bodyBold, fontSize: 17 },
  blankPlaceholder: { fontFamily: Fonts.body, fontSize: 17, color: 'transparent' },
  options: { flexDirection: 'row', flexWrap: 'wrap', gap: 10, marginBottom: 16 },
  option: {
    borderRadius: 12,
    borderWidth: 1.5,
    paddingVertical: 12,
    paddingHorizontal: 18,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  optionText: { fontFamily: Fonts.bodySemi, fontSize: 15 },
  optIcon: { fontSize: 16, fontWeight: '700' },
  explanation: {
    borderRadius: 14, borderWidth: 1.5, padding: 14, gap: 5, marginBottom: 8,
  },
  expTitle: { fontFamily: Fonts.bodyBold, fontSize: 14 },
  expText: { fontFamily: Fonts.body, fontSize: 13, color: '#1A0008', lineHeight: 19 },
  footer: { paddingTop: 12, paddingBottom: 36 },
  btn: { borderRadius: 14, paddingVertical: 16, alignItems: 'center' },
  btnText: { fontFamily: Fonts.bodyBold, fontSize: 16, color: '#fff' },
});
