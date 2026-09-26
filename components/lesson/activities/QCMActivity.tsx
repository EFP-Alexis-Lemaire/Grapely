import { useRef, useState, useEffect } from 'react';
import { Animated, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import type { QCMActivity } from '@/data/courseTypes';
import { Fonts } from '@/constants/fonts';

interface Props {
  activity: QCMActivity;
  color: string;
  onComplete: (correct: boolean) => void;
  memoMode?: boolean;
}

export default function QCMActivityView({ activity, color, onComplete, memoMode = false }: Props) {
  const [selected, setSelected] = useState<string | null>(null);
  const [revealed, setRevealed] = useState(false);
  const fadeAnim = useRef(new Animated.Value(0)).current;
  const explanationAnim = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    setSelected(null);
    setRevealed(false);
    explanationAnim.setValue(0);
    Animated.timing(fadeAnim, { toValue: 1, duration: 350, useNativeDriver: true }).start();
  }, [activity.id]);

  function handleSelect(id: string) {
    if (revealed) return;
    setSelected(id);
    setRevealed(true);
    Animated.spring(explanationAnim, { toValue: 1, useNativeDriver: true, tension: 60, friction: 10 }).start();
    if (memoMode) {
      // En mode mémo on appelle onComplete directement — le Player gère le "suivant"
      setTimeout(() => onComplete(id === activity.correctId), 400);
    }
  }

  const isCorrect = selected === activity.correctId;

  function getChoiceStyle(id: string) {
    if (!revealed) return [styles.choice, selected === id && styles.choiceSelected];
    if (id === activity.correctId) return [styles.choice, styles.choiceCorrect];
    if (id === selected && id !== activity.correctId) return [styles.choice, styles.choiceWrong];
    return [styles.choice, styles.choiceFaded];
  }

  function getChoiceTextStyle(id: string) {
    if (!revealed) return styles.choiceText;
    if (id === activity.correctId) return [styles.choiceText, { color: '#1B5E20' }];
    if (id === selected && id !== activity.correctId) return [styles.choiceText, { color: '#B71C1C' }];
    return [styles.choiceText, { color: '#9E8A8F' }];
  }

  return (
    <Animated.View style={[styles.container, { opacity: fadeAnim }]}>
      <ScrollView contentContainerStyle={styles.scroll} showsVerticalScrollIndicator={false}>
        <Text style={styles.label}>Question</Text>
        <Text style={styles.question}>{activity.question}</Text>

        {activity.hint && (
          <View style={styles.hintBox}>
            <Text style={styles.hintText}>💡 {activity.hint}</Text>
          </View>
        )}

        <View style={styles.choices}>
          {activity.choices.map((choice) => (
            <Pressable
              key={choice.id}
              style={({ pressed }) => [...getChoiceStyle(choice.id), pressed && !revealed && { opacity: 0.82 }]}
              onPress={() => handleSelect(choice.id)}
            >
              <View style={styles.choiceInner}>
                <Text style={getChoiceTextStyle(choice.id) as any}>{choice.label}</Text>
                {revealed && choice.id === activity.correctId && (
                  <Text style={styles.icon}>✓</Text>
                )}
                {revealed && choice.id === selected && choice.id !== activity.correctId && (
                  <Text style={styles.icon}>✗</Text>
                )}
              </View>
            </Pressable>
          ))}
        </View>

        {/* Explication */}
        {revealed && (
          <Animated.View
            style={[
              styles.explanationBox,
              { borderColor: isCorrect ? '#2E7D32' : '#C62828', backgroundColor: isCorrect ? '#F1F8E9' : '#FFEBEE' },
              { opacity: explanationAnim, transform: [{ translateY: explanationAnim.interpolate({ inputRange: [0, 1], outputRange: [20, 0] }) }] },
            ]}
          >
            <Text style={[styles.explanationTitle, { color: isCorrect ? '#1B5E20' : '#B71C1C' }]}>
              {isCorrect ? '✓ Bonne réponse !' : '✗ Pas tout à fait...'}
            </Text>
            <Text style={styles.explanationText}>{activity.explanation}</Text>
          </Animated.View>
        )}
        <View style={{ height: 20 }} />
      </ScrollView>

      {revealed && !memoMode && (
        <View style={styles.footer}>
          <Pressable
            style={[styles.btn, { backgroundColor: isCorrect ? '#2E7D32' : color }]}
            onPress={() => onComplete(isCorrect)}
          >
            <Text style={styles.btnText}>{isCorrect ? 'Continuer →' : 'Compris, continuer →'}</Text>
          </Pressable>
        </View>
      )}
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  scroll: { paddingHorizontal: 24, paddingTop: 8, paddingBottom: 8 },
  label: {
    fontFamily: Fonts.bodySemi,
    fontSize: 11,
    color: '#9E8A8F',
    textTransform: 'uppercase',
    letterSpacing: 1,
    marginBottom: 10,
  },
  question: {
    fontFamily: Fonts.display,
    fontSize: 24,
    color: '#1A0008',
    lineHeight: 30,
    marginBottom: 16,
  },
  hintBox: {
    backgroundColor: '#FFFBEA',
    borderRadius: 10,
    padding: 10,
    marginBottom: 14,
  },
  hintText: { fontFamily: Fonts.body, fontSize: 13, color: '#7A6000' },
  choices: { gap: 10, marginBottom: 16 },
  choice: {
    backgroundColor: '#fff',
    borderRadius: 14,
    borderWidth: 1.5,
    borderColor: '#E8D5DB',
    padding: 16,
  },
  choiceSelected: { borderColor: '#8B0030', backgroundColor: 'rgba(139,0,48,0.06)' },
  choiceCorrect: { borderColor: '#2E7D32', backgroundColor: '#F1F8E9' },
  choiceWrong:   { borderColor: '#C62828', backgroundColor: '#FFEBEE' },
  choiceFaded:   { opacity: 0.45 },
  choiceInner: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  choiceText: { fontFamily: Fonts.bodyMedium, fontSize: 15, color: '#1A0008', flex: 1 },
  icon: { fontSize: 18, fontWeight: '700' },
  explanationBox: {
    borderRadius: 14,
    borderWidth: 1.5,
    padding: 16,
    gap: 6,
    marginTop: 4,
  },
  explanationTitle: { fontFamily: Fonts.bodyBold, fontSize: 15 },
  explanationText: { fontFamily: Fonts.body, fontSize: 14, color: '#1A0008', lineHeight: 21 },
  footer: { padding: 20, paddingBottom: 36 },
  btn: { borderRadius: 14, paddingVertical: 16, alignItems: 'center' },
  btnText: { fontFamily: Fonts.bodyBold, fontSize: 16, color: '#fff' },
});
