import { useEffect, useRef, useState } from 'react';
import { Animated, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import type { LabelActivity } from '@/data/courseTypes';
import { Fonts } from '@/constants/fonts';

interface Props {
  activity: LabelActivity;
  color: string;
  onComplete: (correct: boolean) => void;
  memoMode?: boolean;
}

/**
 * LabelActivity v2 — plus clair et pédagogique.
 *
 * L'interface se divise en deux colonnes :
 * - Gauche : numéros avec le nom de la zone
 * - Droite : étiquettes à glisser dessus
 *
 * Interaction :
 * 1. Tape une zone (gauche) → elle se surligne
 * 2. Tape une étiquette (droite) → associée à la zone
 * 3. Quand tout est rempli → validation automatique
 */
export default function LabelActivityView({ activity, color, onComplete, memoMode = false }: Props) {
  const [selectedNumber, setSelectedNumber] = useState<number | null>(null);
  const [answers, setAnswers] = useState<Record<number, string>>({});
  const [revealed, setRevealed] = useState(false);
  const fadeAnim = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    setSelectedNumber(null);
    setAnswers({});
    setRevealed(false);
    Animated.timing(fadeAnim, { toValue: 1, duration: 350, useNativeDriver: true }).start();
  }, [activity.id]);

  function handleZoneTap(num: number) {
    if (revealed) return;
    setSelectedNumber(num === selectedNumber ? null : num);
  }

  function handleOptionTap(label: string) {
    if (!selectedNumber || revealed) return;
    // Si l'étiquette est déjà utilisée ailleurs → la désassocier d'abord
    const prevOwner = Object.entries(answers).find(([, v]) => v === label)?.[0];
    const newAnswers = { ...answers };
    if (prevOwner) delete newAnswers[Number(prevOwner)];
    newAnswers[selectedNumber] = label;
    setAnswers(newAnswers);
    setSelectedNumber(null);

    if (Object.keys(newAnswers).length === activity.items.length) {
      setTimeout(() => {
        setRevealed(true);
        const allCorrect = activity.items.every(item => newAnswers[item.number] === item.correctLabel);
        if (memoMode) setTimeout(() => onComplete(allCorrect), 600);
      }, 300);
    }
  }

  function handleRemoveAnswer(num: number) {
    if (revealed) return;
    const newAnswers = { ...answers };
    delete newAnswers[num];
    setAnswers(newAnswers);
    setSelectedNumber(num);
  }

  const usedLabels = Object.values(answers);
  const correctCount = revealed
    ? activity.items.filter(item => answers[item.number] === item.correctLabel).length
    : 0;
  const isSuccess = correctCount === activity.items.length;

  return (
    <Animated.View style={[styles.container, { opacity: fadeAnim }]}>
      <ScrollView contentContainerStyle={styles.scroll} showsVerticalScrollIndicator={false}>
        <Text style={styles.label}>Associe les étiquettes</Text>
        <Text style={styles.instruction}>{activity.instruction}</Text>

        {/* Instruction contextuelle */}
        {!revealed && (
          <View style={[styles.stepBadge, { backgroundColor: color + '15', borderColor: color + '40' }]}>
            <Text style={[styles.stepText, { color }]}>
              {selectedNumber
                ? `Zone ${selectedNumber} sélectionnée → choisis son étiquette ci-dessous`
                : 'Sélectionne une zone puis son étiquette'}
            </Text>
          </View>
        )}

        {/* Zones (numéros + nom) */}
        <View style={styles.zonesSection}>
          {activity.items.map((item) => {
            const answer = answers[item.number];
            const isSelected = selectedNumber === item.number;
            const isCorrect = revealed && answer === item.correctLabel;
            const isWrong   = revealed && !!answer && answer !== item.correctLabel;

            return (
              <Pressable
                key={item.number}
                style={[
                  styles.zoneRow,
                  isSelected && { borderColor: color, backgroundColor: color + '10' },
                  isCorrect  && styles.zoneCorrect,
                  isWrong    && styles.zoneWrong,
                ]}
                onPress={() => handleZoneTap(item.number)}
                disabled={revealed}
              >
                {/* Numéro */}
                <View style={[styles.zoneNumber, { backgroundColor: isSelected ? color : isCorrect ? '#2E7D32' : isWrong ? '#C62828' : '#E8D5DB' }]}>
                  <Text style={styles.zoneNumberText}>{item.number}</Text>
                </View>

                {/* Contenu */}
                <View style={styles.zoneContent}>
                  <Text style={styles.zoneHint}>{item.hint}</Text>
                  {answer ? (
                    <>
                      <Text style={[
                        styles.zoneAnswer,
                        isCorrect && { color: '#1B5E20' },
                        isWrong   && { color: '#B71C1C', textDecorationLine: 'line-through' },
                      ]}>
                        {answer}
                      </Text>
                      {isWrong && (
                        <Text style={styles.zoneCorrection}>✓ {item.correctLabel}</Text>
                      )}
                    </>
                  ) : (
                    <Text style={[styles.zonePlaceholder, isSelected && { color }]}>
                      {isSelected ? 'Choisis une étiquette ↓' : 'Appuie pour choisir'}
                    </Text>
                  )}
                </View>

                {/* Bouton effacer si répondu */}
                {answer && !revealed && (
                  <Pressable
                    style={styles.removeBtn}
                    onPress={() => handleRemoveAnswer(item.number)}
                    hitSlop={8}
                  >
                    <Text style={styles.removeBtnText}>✕</Text>
                  </Pressable>
                )}

                {/* Icône résultat */}
                {revealed && (
                  <Text style={styles.resultIcon}>{isCorrect ? '✓' : '✗'}</Text>
                )}
              </Pressable>
            );
          })}
        </View>

        {/* Étiquettes disponibles */}
        {!revealed && (
          <View style={styles.optionsSection}>
            <Text style={styles.optionsTitle}>Étiquettes :</Text>
            <View style={styles.optionsWrap}>
              {activity.options.map((opt) => {
                const isUsed = usedLabels.includes(opt);
                const isClickable = !!selectedNumber && !isUsed;
                return (
                  <Pressable
                    key={opt}
                    style={({ pressed }) => [
                      styles.optionPill,
                      isUsed && styles.optionPillUsed,
                      isClickable && { borderColor: color, backgroundColor: color + '08' },
                      pressed && isClickable && { opacity: 0.75 },
                    ]}
                    onPress={() => handleOptionTap(opt)}
                    disabled={!isClickable && !isUsed}
                  >
                    <Text style={[
                      styles.optionText,
                      isUsed      && styles.optionTextUsed,
                      isClickable && { color },
                    ]}>
                      {opt}
                    </Text>
                  </Pressable>
                );
              })}
            </View>
          </View>
        )}

        {/* Résultat global */}
        {revealed && (
          <View style={[
            styles.result,
            { borderColor: isSuccess ? '#2E7D32' : '#C62828', backgroundColor: isSuccess ? '#F1F8E9' : '#FFEBEE' },
          ]}>
            <Text style={[styles.resultTitle, { color: isSuccess ? '#1B5E20' : '#B71C1C' }]}>
              {isSuccess
                ? `✓ Parfait ! Toutes les zones correctes`
                : `${correctCount} / ${activity.items.length} correctes — corrections affichées ci-dessus`}
            </Text>
          </View>
        )}

        <View style={{ height: 20 }} />
      </ScrollView>

      {revealed && !memoMode && (
        <View style={styles.footer}>
          <Pressable
            style={[styles.btn, { backgroundColor: isSuccess ? '#2E7D32' : color }]}
            onPress={() => onComplete(isSuccess)}
          >
            <Text style={styles.btnText}>Continuer →</Text>
          </Pressable>
        </View>
      )}
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  scroll: { paddingHorizontal: 20, paddingTop: 8, paddingBottom: 8 },
  label: {
    fontFamily: Fonts.bodySemi, fontSize: 11, color: '#9E8A8F',
    textTransform: 'uppercase', letterSpacing: 1, marginBottom: 8,
  },
  instruction: {
    fontFamily: Fonts.display, fontSize: 20, color: '#1A0008', lineHeight: 26, marginBottom: 12,
  },

  stepBadge: {
    borderRadius: 10, borderWidth: 1, padding: 10, marginBottom: 16,
  },
  stepText: { fontFamily: Fonts.bodySemi, fontSize: 13 },

  // Zones
  zonesSection: { gap: 8, marginBottom: 20 },
  zoneRow: {
    flexDirection: 'row', alignItems: 'center', gap: 10,
    backgroundColor: '#fff', borderRadius: 14,
    borderWidth: 2, borderColor: '#E8D5DB', padding: 12,
    minHeight: 56,
  },
  zoneCorrect: { borderColor: '#2E7D32', backgroundColor: '#F1F8E9' },
  zoneWrong:   { borderColor: '#C62828', backgroundColor: '#FFEBEE' },
  zoneNumber: {
    width: 32, height: 32, borderRadius: 16,
    alignItems: 'center', justifyContent: 'center',
  },
  zoneNumberText: { fontFamily: Fonts.bodyBold, fontSize: 15, color: '#fff' },
  zoneContent: { flex: 1 },
  zoneHint: { fontFamily: Fonts.body, fontSize: 11, color: '#9E8A8F', marginBottom: 2 },
  zoneAnswer: { fontFamily: Fonts.bodySemi, fontSize: 14, color: '#1A0008' },
  zoneCorrection: { fontFamily: Fonts.bodySemi, fontSize: 12, color: '#1B5E20', marginTop: 2 },
  zonePlaceholder: { fontFamily: Fonts.body, fontSize: 13, color: '#C8B4BB', fontStyle: 'italic' },
  removeBtn: {
    width: 24, height: 24, borderRadius: 12,
    backgroundColor: '#F0E8EB', alignItems: 'center', justifyContent: 'center',
  },
  removeBtnText: { fontSize: 11, color: '#9E8A8F', fontWeight: '700' },
  resultIcon: { fontFamily: Fonts.bodyBold, fontSize: 18 },

  // Options
  optionsSection: { marginBottom: 16 },
  optionsTitle: {
    fontFamily: Fonts.bodySemi, fontSize: 12, color: '#9E8A8F',
    marginBottom: 10, textTransform: 'uppercase', letterSpacing: 0.5,
  },
  optionsWrap: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  optionPill: {
    borderRadius: 20, borderWidth: 1.5, borderColor: '#E8D5DB',
    paddingHorizontal: 14, paddingVertical: 9, backgroundColor: '#fff',
  },
  optionPillUsed: { opacity: 0.35 },
  optionText: { fontFamily: Fonts.bodySemi, fontSize: 13, color: '#1A0008' },
  optionTextUsed: { textDecorationLine: 'line-through', color: '#C8B4BB' },

  // Résultat
  result: { borderRadius: 14, borderWidth: 1.5, padding: 14 },
  resultTitle: { fontFamily: Fonts.bodyBold, fontSize: 14, lineHeight: 20 },

  footer: { padding: 20, paddingBottom: 36 },
  btn: { borderRadius: 14, paddingVertical: 16, alignItems: 'center' },
  btnText: { fontFamily: Fonts.bodyBold, fontSize: 16, color: '#fff' },
});
