import { useEffect, useRef, useState } from 'react';
import {
  Animated,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { useRouter } from 'expo-router';
import { supabase } from '@/lib/supabase';
import { useUserStore, WineLevel, WineStyle } from '@/store/useUserStore';
import Mascot, { MascotMood } from '@/components/Mascot';

// ── Chat script ────────────────────────────────────────────────────────────────

type ChoiceId = string;

interface Choice {
  id: ChoiceId;
  label: string;
}

interface Step {
  id: string;
  message: string;
  mood: MascotMood;
  choices: Choice[];
  multi?: boolean; // allow multiple selections
}

const STEPS: Step[] = [
  {
    id: 'level',
    message: "Salut ! Je suis Goutte, ta guide dans l'univers du vin 🍷\nDis-moi, tu t'y connais comment en vin ?",
    mood: 'happy',
    choices: [
      { id: 'debutant', label: '🌱 Je débute' },
      { id: 'amateur', label: "😊 J'en connais quelques-uns" },
      { id: 'passionne', label: '🍷 Je suis passionné(e)' },
      { id: 'expert', label: '🎓 Je suis expert(e)' },
    ],
  },
  {
    id: 'style',
    message: "Top ! Et côté style, qu'est-ce qui te fait craquer ?",
    mood: 'excited',
    choices: [
      { id: 'rouge', label: '🔴 Rouge' },
      { id: 'blanc', label: '⚪ Blanc' },
      { id: 'rose', label: '🌸 Rosé' },
      { id: 'bulles', label: '✨ Bulles' },
    ],
    multi: true,
  },
  {
    id: 'region',
    message: 'Et comme région, tu as des coups de cœur ?',
    mood: 'thinking',
    choices: [
      { id: 'Bourgogne', label: '🇫🇷 Bourgogne' },
      { id: 'Bordeaux', label: '🏰 Bordeaux' },
      { id: 'Champagne', label: '🥂 Champagne' },
      { id: 'Alsace', label: '🌸 Alsace' },
      { id: 'Rhône', label: '☀️ Vallée du Rhône' },
      { id: 'Italie', label: '🇮🇹 Italie' },
      { id: 'Espagne', label: '🇪🇸 Espagne' },
      { id: 'Nouveau Monde', label: '🌎 Nouveau Monde' },
    ],
    multi: true,
  },
];

// ── Component ──────────────────────────────────────────────────────────────────

export default function OnboardingChatScreen() {
  const router = useRouter();
  const { updateProfile, completeOnboarding } = useUserStore();

  const [stepIndex, setStepIndex] = useState(0);
  const [answers, setAnswers] = useState<Record<string, ChoiceId[]>>({});
  const [selected, setSelected] = useState<ChoiceId[]>([]);
  const [saving, setSaving] = useState(false);

  const fadeAnim = useRef(new Animated.Value(0)).current;
  const slideAnim = useRef(new Animated.Value(20)).current;

  const currentStep = STEPS[stepIndex];

  // Animate in on step change
  useEffect(() => {
    fadeAnim.setValue(0);
    slideAnim.setValue(20);
    Animated.parallel([
      Animated.timing(fadeAnim, { toValue: 1, duration: 350, useNativeDriver: true }),
      Animated.timing(slideAnim, { toValue: 0, duration: 350, useNativeDriver: true }),
    ]).start();
    setSelected([]);
  }, [stepIndex]);

  function toggleChoice(id: ChoiceId) {
    if (currentStep.multi) {
      setSelected((prev) =>
        prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]
      );
    } else {
      setSelected([id]);
    }
  }

  async function handleNext() {
    if (selected.length === 0) return;

    const newAnswers = { ...answers, [currentStep.id]: selected };
    setAnswers(newAnswers);

    if (stepIndex < STEPS.length - 1) {
      setStepIndex((i) => i + 1);
    } else {
      // All steps done — save and go to home
      await saveOnboarding(newAnswers);
    }
  }

  async function saveOnboarding(finalAnswers: Record<string, ChoiceId[]>) {
    setSaving(true);
    try {
      const level = (finalAnswers.level?.[0] ?? 'debutant') as WineLevel;
      const styles = (finalAnswers.style ?? []) as WineStyle[];
      const regions = finalAnswers.region ?? [];

      updateProfile({
        wineLevel: level,
        favoriteStyles: styles,
        favoriteRegions: regions,
        xp: 0,
        streak: 0,
      });

      // Persist to Supabase (onboarding_completed reste false — sera set dans pick-lesson)
      const { data: { user } } = await supabase.auth.getUser();
      if (user) {
        await supabase.from('profiles').upsert({
          id: user.id,
          wine_level: level,
          favorite_styles: styles,
          favorite_regions: regions,
          onboarding_completed: false,
        });
      }

      // Ne pas appeler completeOnboarding() ici — le guard de _layout redirigera vers pick-lesson
      router.replace('/(onboarding)/pick-lesson');
    } catch (err) {
      console.error('Onboarding save error:', err);
      router.replace('/(onboarding)/pick-lesson');
    } finally {
      setSaving(false);
    }
  }

  const isLastStep = stepIndex === STEPS.length - 1;
  const canContinue = selected.length > 0 && !saving;

  return (
    <View style={styles.container}>
      {/* Mascot + bubble */}
      <View style={styles.mascotRow}>
        <Mascot size={90} mood={currentStep.mood} />
        <Animated.View
          style={[
            styles.bubble,
            { opacity: fadeAnim, transform: [{ translateY: slideAnim }] },
          ]}
        >
          <Text style={styles.bubbleText}>{currentStep.message}</Text>
          {/* Bubble tail */}
          <View style={styles.bubbleTail} />
        </Animated.View>
      </View>

      {/* Progress dots */}
      <View style={styles.progressRow}>
        {STEPS.map((_, i) => (
          <View
            key={i}
            style={[styles.dot, i === stepIndex && styles.dotActive]}
          />
        ))}
      </View>

      {/* Choices */}
      <Animated.View
        style={[
          styles.choicesWrapper,
          { opacity: fadeAnim, transform: [{ translateY: slideAnim }] },
        ]}
      >
        <ScrollView
          contentContainerStyle={styles.choices}
          showsVerticalScrollIndicator={false}
        >
          {currentStep.choices.map((choice) => {
            const isSelected = selected.includes(choice.id);
            return (
              <Pressable
                key={choice.id}
                style={[styles.choice, isSelected && styles.choiceSelected]}
                onPress={() => toggleChoice(choice.id)}
              >
                <Text style={[styles.choiceText, isSelected && styles.choiceTextSelected]}>
                  {choice.label}
                </Text>
                {isSelected && <Text style={styles.checkmark}>✓</Text>}
              </Pressable>
            );
          })}
        </ScrollView>
      </Animated.View>

      {/* CTA */}
      <Pressable
        style={[styles.nextButton, !canContinue && styles.nextButtonDisabled]}
        onPress={handleNext}
        disabled={!canContinue}
      >
        <Text style={styles.nextButtonText}>
          {saving ? '...' : isLastStep ? "Commencer l'aventure 🍷" : 'Continuer →'}
        </Text>
      </Pressable>
    </View>
  );
}

// ── Colors ─────────────────────────────────────────────────────────────────────

const COLORS = {
  bg: '#FBF7F4',
  wine: '#8B0030',
  wineLight: '#C0395B',
  wineAlpha: 'rgba(139,0,48,0.08)',
  text: '#1A0008',
  muted: '#9E8A8F',
  border: '#E8D5DB',
  white: '#FFFFFF',
};

// ── Styles ─────────────────────────────────────────────────────────────────────

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.bg,
    paddingTop: 60,
    paddingHorizontal: 20,
    paddingBottom: 36,
  },
  mascotRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 12,
    marginBottom: 16,
  },
  bubble: {
    flex: 1,
    backgroundColor: COLORS.white,
    borderRadius: 16,
    borderBottomLeftRadius: 4,
    padding: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.07,
    shadowRadius: 8,
    elevation: 3,
    position: 'relative',
  },
  bubbleText: {
    fontSize: 15,
    lineHeight: 22,
    color: COLORS.text,
    fontWeight: '500',
  },
  bubbleTail: {
    position: 'absolute',
    left: -8,
    bottom: 16,
    width: 0,
    height: 0,
    borderTopWidth: 8,
    borderTopColor: 'transparent',
    borderRightWidth: 8,
    borderRightColor: COLORS.white,
    borderBottomWidth: 8,
    borderBottomColor: 'transparent',
  },
  progressRow: {
    flexDirection: 'row',
    justifyContent: 'center',
    gap: 6,
    marginBottom: 20,
  },
  dot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: COLORS.border,
  },
  dotActive: {
    backgroundColor: COLORS.wine,
    width: 20,
  },
  choicesWrapper: {
    flex: 1,
  },
  choices: {
    gap: 10,
    paddingBottom: 8,
  },
  choice: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: COLORS.white,
    borderWidth: 1.5,
    borderColor: COLORS.border,
    borderRadius: 14,
    paddingVertical: 14,
    paddingHorizontal: 18,
  },
  choiceSelected: {
    backgroundColor: COLORS.wineAlpha,
    borderColor: COLORS.wine,
  },
  choiceText: {
    fontSize: 15,
    color: COLORS.text,
    fontWeight: '500',
  },
  choiceTextSelected: {
    color: COLORS.wine,
    fontWeight: '700',
  },
  checkmark: {
    color: COLORS.wine,
    fontWeight: '700',
    fontSize: 16,
  },
  nextButton: {
    backgroundColor: COLORS.wine,
    borderRadius: 14,
    paddingVertical: 16,
    alignItems: 'center',
    marginTop: 16,
  },
  nextButtonDisabled: {
    opacity: 0.4,
  },
  nextButtonText: {
    color: COLORS.white,
    fontSize: 16,
    fontWeight: '700',
  },
});
