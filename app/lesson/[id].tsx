import { useState } from 'react';
import { StyleSheet, Text, View, Pressable } from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { supabase } from '@/lib/supabase';
import { useUserStore } from '@/store/useUserStore';
import LessonEngine from '@/components/lesson/LessonEngine';
import { Fonts } from '@/constants/fonts';
import { getCourse } from '@/data/courses';
import type { ActivityResult } from '@/data/courseTypes';
import { seedMemoFromCourse } from '@/lib/memoService';
import { triggerDropReward } from '@/lib/dropsService';
import { shareLessonCompleted } from '@/lib/feedService';

export default function LessonScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const router = useRouter();
  const { profile, updateProfile } = useUserStore();

  const [finished, setFinished] = useState(false);
  const [finalScore, setFinalScore] = useState(0);
  const [earnedXP, setEarnedXP] = useState(0);

  const course = getCourse(id);

  // Reprendre depuis la progression sauvegardée
  const savedProgress = profile?.lessonProgress?.[id ?? ''];
  const startIndex = savedProgress && !savedProgress.completed ? savedProgress.step : 0;

  if (!course) {
    return (
      <View style={styles.center}>
        <Text style={styles.errorText}>Leçon introuvable 😕</Text>
        <Pressable onPress={() => router.back()} style={styles.backBtn}>
          <Text style={styles.backBtnText}>Retour</Text>
        </Pressable>
      </View>
    );
  }

  // Toutes les leçons sont accessibles à tous ; seules les fonctions IA
  // restent limitées pour les comptes gratuits.

  // ── Sauvegarde partielle (quitter en cours) ───────────────────────────────
  async function handleSaveAndExit(currentIndex: number, results: ActivityResult[]) {
    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) { router.replace('/(tabs)'); return; }

      const xpGained = computePartialXP(results);
      const newXP = (profile?.xp ?? 0) + xpGained;

      // Mettre à jour lesson_progress
      const existingProgress = profile?.lessonProgress ?? {};
      const updatedProgress = {
        ...existingProgress,
        [id!]: {
          step: currentIndex,
          score: computeAvgScore(results),
          completed: false,
          startedAt: existingProgress[id!]?.startedAt ?? new Date().toISOString(),
        },
      };

      await supabase.from('profiles').update({
        lesson_progress: updatedProgress,
        xp: newXP,
      }).eq('id', user.id);

      updateProfile({
        xp: newXP,
        lessonProgress: updatedProgress,
      });

      // Chapitre travaillé → goutte du jour (streak)
      await triggerDropReward(user.id);
    } catch (err) {
      console.error('SaveAndExit error:', err);
    } finally {
      router.replace('/(tabs)');
    }
  }

  // ── Fin de leçon ─────────────────────────────────────────────────────────
  async function handleFinish(results: ActivityResult[], score: number) {
    setFinalScore(score);
    const xpGained = Math.round((score / 10) * 50);
    setEarnedXP(xpGained);
    setFinished(true);

    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) return;

      const newXP = (profile?.xp ?? 0) + xpGained;
      const lessonsCompleted = profile?.lessonsCompleted ?? [];
      const alreadyCompleted = lessonsCompleted.includes(id!);

      // Marquer leçon comme complétée dans lesson_progress
      const updatedProgress = {
        ...(profile?.lessonProgress ?? {}),
        [id!]: {
          step: results.length,
          score,
          completed: true,
          startedAt: profile?.lessonProgress?.[id!]?.startedAt ?? new Date().toISOString(),
        },
      };

      await supabase.from('profiles').update({
        xp: newXP,
        lesson_progress: updatedProgress,
        ...(!alreadyCompleted ? { lessons_completed: [...lessonsCompleted, id] } : {}),
      }).eq('id', user.id);

      updateProfile({
        xp: newXP,
        lessonProgress: updatedProgress,
        ...(!alreadyCompleted ? { lessonsCompleted: [...lessonsCompleted, id!] } : {}),
      });

      // Alimenter les mémos avec les activités de cette leçon (idempotent)
      try { await seedMemoFromCourse(user.id, id!); } catch (_) {}

      // Drop reward — animation globale dans _layout
      await triggerDropReward(user.id);

      // Partager l'achievement dans le feed (1re complétion uniquement)
      if (!alreadyCompleted) shareLessonCompleted(course?.title ?? 'cette leçon', id!, score, xpGained);
    } catch (err) {
      console.error('Finish error:', err);
    }
  }

  // ── Écran de fin ──────────────────────────────────────────────────────────
  if (finished) {
    const isPerfect = finalScore >= 9;
    return (
      <View style={[styles.finishContainer, { backgroundColor: '#FBF7F4' }]}>

        <Text style={styles.finishEmoji}>{isPerfect ? '🏆' : '🎉'}</Text>
        <Text style={styles.finishTitle}>{isPerfect ? 'Parfait !' : 'Bien joué !'}</Text>
        <Text style={styles.finishScore}>Score : {finalScore}/10</Text>

        <Text style={[styles.finishScore, { fontSize: 13, marginTop: 4 }]}>
          Leçon terminée ! Tu peux maintenant passer l'examen pour débloquer ton badge.
        </Text>

        <View style={[styles.xpBadge, { backgroundColor: course.color + '15', borderColor: course.color }]}>
          <Text style={[styles.xpBadgeText, { color: course.color }]}>+{earnedXP} XP gagnés</Text>
        </View>

        {isPerfect && (
          <View style={styles.badgeBox}>
            <Text style={styles.badgeEmoji}>🎖️</Text>
            <Text style={styles.badgeText}>Badge "{course.title}" débloqué !</Text>
          </View>
        )}

        <View style={styles.finishButtons}>
          <Pressable
            style={[styles.finishBtn, { backgroundColor: course.color }]}
            onPress={() => router.replace(`/exam/${id}` as any)}
          >
            <Text style={styles.finishBtnText}>📝 Passer l'examen de cette leçon</Text>
          </Pressable>
          <Pressable
            style={[styles.finishBtn, { backgroundColor: '#2E7D32' }]}
            onPress={() => router.replace('/(tabs)')}
          >
            <Text style={styles.finishBtnText}>Retour à l'accueil</Text>
          </Pressable>
          <Pressable
            style={[styles.finishBtnSecondary, { borderColor: course.color }]}
            onPress={() => router.replace(`/lesson/review/${id}` as any)}
          >
            <Text style={[styles.finishBtnSecondaryText, { color: course.color }]}>🔁 Réviser des activités</Text>
          </Pressable>
          <Pressable
            style={styles.finishBtnGhost}
            onPress={() => { setFinished(false); setFinalScore(0); }}
          >
            <Text style={styles.finishBtnGhostText}>Rejouer depuis le début</Text>
          </Pressable>
        </View>
      </View>
    );
  }

  return (
    <LessonEngine
      course={course}
      startIndex={startIndex}
      onFinish={handleFinish}
      onSaveAndExit={handleSaveAndExit}
    />
  );
}

// ── Helpers ────────────────────────────────────────────────────────────────────

function computePartialXP(results: ActivityResult[]): number {
  if (results.length === 0) return 0;
  const avg = results.reduce((s, r) => s + r.score, 0) / results.length;
  return Math.round((avg / 10) * results.length * 2); // 2 XP par activité en moyenne
}

function computeAvgScore(results: ActivityResult[]): number {
  if (results.length === 0) return 0;
  return Math.round(results.reduce((s, r) => s + r.score, 0) / results.length);
}

// ── Styles ────────────────────────────────────────────────────────────────────

const styles = StyleSheet.create({
  center: { flex: 1, alignItems: 'center', justifyContent: 'center', backgroundColor: '#FBF7F4', gap: 16 },
  errorText: { fontFamily: Fonts.display, fontSize: 22, color: '#1A0008' },
  backBtn: { backgroundColor: '#8B0030', borderRadius: 14, paddingVertical: 12, paddingHorizontal: 24 },
  backBtnText: { fontFamily: Fonts.bodyBold, fontSize: 15, color: '#fff' },

  finishContainer: { flex: 1, alignItems: 'center', justifyContent: 'center', paddingHorizontal: 28, gap: 14 },
  finishEmoji: { fontSize: 72 },
  finishTitle: { fontFamily: Fonts.display, fontSize: 38, color: '#1A0008' },
  finishScore: { fontFamily: Fonts.bodySemi, fontSize: 18, color: '#9E8A8F' },
  xpBadge: { borderRadius: 24, borderWidth: 2, paddingHorizontal: 20, paddingVertical: 8 },
  xpBadgeText: { fontFamily: Fonts.bodyBold, fontSize: 18 },
  badgeBox: {
    flexDirection: 'row', alignItems: 'center', gap: 10,
    backgroundColor: '#FFFBEA', borderRadius: 14, padding: 14,
    borderWidth: 1, borderColor: '#FFD180',
  },
  badgeEmoji: { fontSize: 28 },
  badgeText: { fontFamily: Fonts.bodySemi, fontSize: 14, color: '#7A6000' },
  finishButtons: { width: '100%', gap: 10, marginTop: 8 },
  finishBtn: { borderRadius: 14, paddingVertical: 16, alignItems: 'center' },
  finishBtnText: { fontFamily: Fonts.bodyBold, fontSize: 16, color: '#fff' },
  finishBtnSecondary: { borderRadius: 14, paddingVertical: 14, alignItems: 'center', borderWidth: 2, backgroundColor: 'transparent' },
  finishBtnSecondaryText: { fontFamily: Fonts.bodyBold, fontSize: 15 },
  finishBtnGhost: { paddingVertical: 10, alignItems: 'center' },
  finishBtnGhostText: { fontFamily: Fonts.bodySemi, fontSize: 14, color: '#9E8A8F' },
});
