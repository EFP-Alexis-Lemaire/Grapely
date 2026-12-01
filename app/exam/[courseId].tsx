import { useEffect, useRef, useState } from 'react';
import {
  ActivityIndicator, Alert, Animated, Pressable,
  ScrollView, Share, StyleSheet, Text, View,
} from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import Svg, { Circle, Defs, Path, RadialGradient, Stop, Text as SvgText } from 'react-native-svg';
import { supabase } from '@/lib/supabase';
import { useUserStore } from '@/store/useUserStore';
import { LESSONS } from '@/data/lessons';
import { getCourse } from '@/data/courses';
import type { Activity, Course } from '@/data/courseTypes';
import { Fonts } from '@/constants/fonts';
import QCMActivityView from '@/components/lesson/activities/QCMActivity';
import SpotActivityView from '@/components/lesson/activities/SpotActivity';
import FillActivityView from '@/components/lesson/activities/FillActivity';
import SortActivityView from '@/components/lesson/activities/SortActivity';
import PairActivityView from '@/components/lesson/activities/PairActivity';
import { shareExamPassed } from '@/lib/feedService';
import { triggerDropReward } from '@/lib/dropsService';

const ELIGIBLE_TYPES = ['qcm', 'spot', 'fill', 'sort', 'pair'];

// ── Sélectionner 10 questions aléatoires dans le cours ────────────────────────
const EXAM_SIZE = 10;

function buildExam(course: Course): Activity[] {
  const pool: Activity[] = [];
  for (const mod of course.modules) {
    for (const act of mod.activities) {
      if (ELIGIBLE_TYPES.includes(act.type)) pool.push(act);
    }
  }
  // Shuffle + take EXAM_SIZE
  const shuffled = [...pool].sort(() => Math.random() - 0.5);
  return shuffled.slice(0, Math.min(EXAM_SIZE, shuffled.length));
}

// ── Score → étoiles ───────────────────────────────────────────────────────────
function scoreToStars(score: number, total: number): number {
  const pct = score / total;
  if (pct >= 0.95) return 5;
  if (pct >= 0.80) return 4;
  if (pct >= 0.65) return 3;
  if (pct >= 0.50) return 2;
  return 1;
}

// ── Badge SVG ─────────────────────────────────────────────────────────────────
function BadgeSvg({ color, emoji, title, stars, size = 200 }: {
  color: string; emoji: string; title: string; stars: number; size?: number;
}) {
  const cx = size / 2;
  const cy = size / 2;
  const r = size * 0.42;

  return (
    <Svg width={size} height={size} viewBox={`0 0 ${size} ${size}`}>
      <Defs>
        <RadialGradient id="bg" cx="40%" cy="35%" r="65%">
          <Stop offset="0%" stopColor={color} stopOpacity="0.18" />
          <Stop offset="100%" stopColor={color} stopOpacity="0.06" />
        </RadialGradient>
      </Defs>

      {/* Outer ring */}
      <Circle cx={cx} cy={cy} r={r + 8} fill={color} opacity={0.15} />
      <Circle cx={cx} cy={cy} r={r + 4} fill="none" stroke={color} strokeWidth={3} />
      {/* Inner circle */}
      <Circle cx={cx} cy={cy} r={r} fill="url(#bg)" />
      <Circle cx={cx} cy={cy} r={r} fill="none" stroke={color} strokeWidth={2} />

      {/* Emoji */}
      <SvgText
        x={cx} y={cy - size * 0.07}
        textAnchor="middle" alignmentBaseline="middle"
        fontSize={size * 0.22}
      >{emoji}</SvgText>

      {/* Title */}
      <SvgText
        x={cx} y={cy + size * 0.14}
        textAnchor="middle" alignmentBaseline="middle"
        fontSize={size * 0.09} fontWeight="700" fill={color}
      >{title}</SvgText>

      {/* Stars */}
      <SvgText
        x={cx} y={cy + size * 0.27}
        textAnchor="middle" alignmentBaseline="middle"
        fontSize={size * 0.1}
      >{'⭐'.repeat(stars)}{'☆'.repeat(5 - stars)}</SvgText>

      {/* "ROVINNA" watermark */}
      <SvgText
        x={cx} y={cy + size * 0.38}
        textAnchor="middle" fontSize={size * 0.055}
        fill={color} opacity={0.5} fontWeight="600"
      >ROVINNA</SvgText>
    </Svg>
  );
}

// ── Composant principal ───────────────────────────────────────────────────────

type ExamStep = 'intro' | 'question' | 'result';

export default function ExamScreen() {
  const { courseId } = useLocalSearchParams<{ courseId: string }>();
  const router = useRouter();
  const { profile, updateProfile } = useUserStore();

  const lesson = LESSONS.find(l => l.id === courseId);
  const course = getCourse(courseId);
  const color = lesson?.color ?? '#8B0030';

  const [step, setStep] = useState<ExamStep>('intro');
  const [questions, setQuestions] = useState<Activity[]>([]);
  const [qIndex, setQIndex] = useState(0);
  const [results, setResults] = useState<{ correct: boolean }[]>([]);
  const [saving, setSaving] = useState(false);
  const [activityKey, setActivityKey] = useState(0);
  const fadeAnim = useRef(new Animated.Value(1)).current;

  useEffect(() => {
    if (course) setQuestions(buildExam(course));
  }, []);

  function fade(cb: () => void) {
    Animated.timing(fadeAnim, { toValue: 0, duration: 150, useNativeDriver: true }).start(() => {
      cb();
      Animated.timing(fadeAnim, { toValue: 1, duration: 200, useNativeDriver: true }).start();
    });
  }

  function handleAnswer(correct: boolean) {
    const newResults = [...results, { correct }];
    setResults(newResults);
    if (qIndex + 1 >= questions.length) {
      saveResult(newResults);
      fade(() => setStep('result'));
    } else {
      fade(() => {
        setQIndex(i => i + 1);
        setActivityKey(k => k + 1);
      });
    }
  }

  async function saveResult(res: { correct: boolean }[]) {
    if (!profile?.id) return;
    setSaving(true);
    try {
      const score = res.filter(r => r.correct).length;
      const total = res.length;
      const stars = scoreToStars(score, total);
      const passed = score / total >= 0.5;

      // Compter les tentatives précédentes
      const { data: prev } = await supabase
        .from('exam_results')
        .select('attempt')
        .eq('user_id', profile.id)
        .eq('course_id', courseId)
        .order('attempt', { ascending: false })
        .limit(1)
        .maybeSingle();
      const attempt = (prev?.attempt ?? 0) + 1;

      await supabase.from('exam_results').insert({
        user_id: profile.id, course_id: courseId,
        score, total, stars, passed, attempt,
        best_stars: stars,
      });

      // Mettre à jour exam_badges sur le profil
      const existingBadges = profile.examBadges ?? {};
      const currentBest = existingBadges[courseId!]?.stars ?? 0;
      const newBadge = {
        stars: Math.max(stars, currentBest),
        passed,
        date: new Date().toISOString().slice(0, 10),
      };
      const updatedBadges = { ...existingBadges, [courseId!]: newBadge };

      // Optimiste d'abord : l'UI reflète le résultat immédiatement,
      // même si la sauvegarde réseau échoue ensuite
      updateProfile({ examBadges: updatedBadges });

      try {
        await supabase.from('profiles')
          .update({ exam_badges: updatedBadges })
          .eq('id', profile.id);
      } catch (dbErr) {
        console.error('exam_badges save error:', dbErr);
        Alert.alert(
          'Sauvegarde impossible',
          'Ton résultat est affiché mais n\u2019a pas pu être enregistré en ligne. Vérifie ta connexion puis repasse l\u2019examen.'
        );
        return;
      }

      // Partager l'achievement dans le feed (réussi + nouveau record uniquement)
      if (passed && stars > currentBest && lesson) {
        shareExamPassed(lesson.title, courseId!, stars, score, total);
      }

      // XP bonus si réussi
      if (passed) {
        const xpBonus = stars * 20;
        await supabase.from('profiles')
          .update({ xp: (profile.xp ?? 0) + xpBonus })
          .eq('id', profile.id);
        updateProfile({ xp: (profile.xp ?? 0) + xpBonus });
      }

      // Examen passé → goutte du jour (streak)
      await triggerDropReward(profile.id);
    } catch (err) {
      console.error('saveResult error:', err);
    } finally {
      setSaving(false);
    }
  }

  async function handleShare() {
    const score = results.filter(r => r.correct).length;
    const stars = scoreToStars(score, results.length);
    try {
      await Share.share({
        message: `Je viens d'obtenir ${'⭐'.repeat(stars)} à l'examen "${lesson?.title}" sur Rovinna ! 🍷\nScore : ${score}/${results.length}\n\nDécouvre le vin avec Rovinna 🍇`,
        title: `Badge Rovinna — ${lesson?.title}`,
      });
    } catch (_) {}
  }

  if (!course || !lesson) {
    return (
      <View style={styles.center}>
        <Text style={styles.errorText}>Examen introuvable</Text>
        <Pressable style={styles.backBtn} onPress={() => router.back()}>
          <Text style={styles.backBtnText}>← Retour</Text>
        </Pressable>
      </View>
    );
  }

  // Les examens sont ouverts à tous, quel que soit le statut Premium.

  const score = results.filter(r => r.correct).length;
  const total = results.length;
  const stars = total > 0 ? scoreToStars(score, total) : 0;
  const passed = total > 0 && score / total >= 0.5;

  // ── INTRO ─────────────────────────────────────────────────────────────────
  if (step === 'intro') {
    const bestBadge = profile?.examBadges?.[courseId!];
    return (
      <View style={styles.container}>
        <View style={styles.introContent}>
          <Pressable style={styles.closeBtn} onPress={() => router.back()}>
            <Text style={styles.closeBtnText}>✕</Text>
          </Pressable>

          <BadgeSvg color={color} emoji={lesson.emoji} title={lesson.title} stars={bestBadge?.stars ?? 0} size={180} />

          <Text style={styles.introTitle}>Examen — {lesson.title}</Text>
          <Text style={styles.introDesc}>
            {questions.length} questions · Minimum 50% pour réussir{'\n'}
            Vise 5 étoiles pour débloquer le badge parfait !
          </Text>

          {bestBadge && (
            <View style={[styles.bestBadge, { borderColor: color }]}>
              <Text style={styles.bestBadgeText}>
                Meilleur score : {'⭐'.repeat(bestBadge.stars)} · {bestBadge.passed ? '✓ Réussi' : '✗ Non réussi'}
              </Text>
            </View>
          )}

          <View style={styles.rulesCard}>
            <Text style={styles.rulesTitle}>Règles</Text>
            <Text style={styles.rulesText}>
              ⭐⭐⭐⭐⭐  95-100% — Parfait{'\n'}
              ⭐⭐⭐⭐    80-94%  — Excellent{'\n'}
              ⭐⭐⭐      65-79%  — Bien{'\n'}
              ⭐⭐        50-64%  — Réussi{'\n'}
              ⭐          {'<'}50%   — À retenter
            </Text>
          </View>

          <Pressable
            style={[styles.startBtn, { backgroundColor: color }]}
            onPress={() => { setQuestions(buildExam(course)); setStep('question'); setQIndex(0); setResults([]); }}
          >
            <Text style={styles.startBtnText}>Commencer l'examen →</Text>
          </Pressable>
        </View>
      </View>
    );
  }

  // ── QUESTIONS ─────────────────────────────────────────────────────────────
  if (step === 'question') {
    const activity = questions[qIndex];
    return (
      <Animated.View style={[styles.container, { opacity: fadeAnim }]}>
        {/* Header */}
        <View style={styles.examHeader}>
          <Pressable style={styles.navBtn} onPress={() => router.back()}>
            <Text style={styles.navBtnText}>✕</Text>
          </Pressable>
          <View style={styles.progressTrack}>
            <View style={[styles.progressFill, { width: `${(qIndex / questions.length) * 100}%`, backgroundColor: color }]} />
          </View>
          <Text style={styles.progressText}>{qIndex + 1}/{questions.length}</Text>
        </View>

        <Animated.View key={activityKey} style={[styles.activityWrap, { opacity: fadeAnim }]}>
          <ActivityRenderer activity={activity} color={color} onComplete={handleAnswer} />
        </Animated.View>
      </Animated.View>
    );
  }

  // ── RÉSULTAT ──────────────────────────────────────────────────────────────
  return (
    <Animated.View style={[styles.container, { opacity: fadeAnim }]}>
      <ScrollView contentContainerStyle={styles.resultScroll} showsVerticalScrollIndicator={false}>
        {saving && <ActivityIndicator color={color} style={{ marginTop: 20 }} />}

        {/* Badge */}
        <BadgeSvg color={color} emoji={passed ? lesson.emoji : '📚'} title={lesson.title} stars={stars} size={200} />

        <Text style={styles.resultTitle}>
          {passed
            ? stars === 5 ? '🏆 Parfait !' : stars >= 4 ? '🎉 Excellent !' : '✓ Réussi !'
            : '📚 Presque...'}
        </Text>

        <Text style={styles.resultScore}>
          {score}/{total} correctes
        </Text>

        <Text style={styles.resultStars}>{'⭐'.repeat(stars)}{'☆'.repeat(5 - stars)}</Text>

        {!passed && (
          <View style={styles.failCard}>
            <Text style={styles.failText}>
              Il te faut au moins 50% pour valider le badge.{'\n'}
              Encore {Math.ceil(total * 0.5) - score} bonne{Math.ceil(total * 0.5) - score > 1 ? 's' : ''} réponse{Math.ceil(total * 0.5) - score > 1 ? 's' : ''} !
            </Text>
          </View>
        )}

        {passed && (
          <View style={[styles.successCard, { borderColor: color }]}>
            <Text style={[styles.successText, { color }]}>
              Badge débloqué {'⭐'.repeat(stars)}{'\n'}
              +{stars * 20} XP gagnés !
            </Text>
          </View>
        )}

        {/* Actions */}
        <View style={styles.resultActions}>
          <Pressable style={[styles.retryBtn, { borderColor: color }]}
            onPress={() => { setQuestions(buildExam(course)); setQIndex(0); setResults([]); setActivityKey(0); setStep('question'); }}>
            <Text style={[styles.retryBtnText, { color }]}>
              {passed ? '↺ Améliorer mon score' : '↺ Réessayer'}
            </Text>
          </Pressable>

          {passed && (
            <Pressable style={[styles.shareBtn, { backgroundColor: color }]} onPress={handleShare}>
              <Text style={styles.shareBtnText}>📤 Partager mon badge</Text>
            </Pressable>
          )}

          <Pressable style={styles.homeBtn} onPress={() => router.replace('/(tabs)')}>
            <Text style={styles.homeBtnText}>← Retour à l'accueil</Text>
          </Pressable>
        </View>

        <View style={{ height: 40 }} />
      </ScrollView>
    </Animated.View>
  );
}

// ── Activity renderer ─────────────────────────────────────────────────────────
function ActivityRenderer({ activity, color, onComplete }: {
  activity: Activity; color: string; onComplete: (correct: boolean) => void;
}) {
  switch (activity.type) {
    case 'qcm':  return <QCMActivityView  activity={activity} color={color} onComplete={onComplete} />;
    case 'spot': return <SpotActivityView activity={activity} color={color} onComplete={onComplete} />;
    case 'fill': return <FillActivityView activity={activity} color={color} onComplete={onComplete} />;
    case 'sort': return <SortActivityView activity={activity} color={color} onComplete={onComplete} />;
    case 'pair': return <PairActivityView activity={activity} color={color} onComplete={onComplete} />;
    default:     return null;
  }
}

// ── Styles ────────────────────────────────────────────────────────────────────
const C = { bg: '#FBF7F4', text: '#1A0008', muted: '#9E8A8F', border: '#E8D5DB', white: '#fff' };

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: C.bg },
  center: { flex: 1, backgroundColor: C.bg, alignItems: 'center', justifyContent: 'center', gap: 12 },
  errorText: { fontFamily: Fonts.display, fontSize: 22, color: C.text },
  backBtn: { backgroundColor: '#8B0030', borderRadius: 14, paddingVertical: 12, paddingHorizontal: 24 },
  backBtnText: { fontFamily: Fonts.bodyBold, fontSize: 14, color: C.white },

  // Intro
  introContent: {
    flex: 1, alignItems: 'center', justifyContent: 'center',
    paddingHorizontal: 28, paddingTop: 52, paddingBottom: 32, gap: 14,
  },
  closeBtn: {
    position: 'absolute', top: 52, left: 20,
    width: 34, height: 34, borderRadius: 17, backgroundColor: '#E8D5DB',
    alignItems: 'center', justifyContent: 'center',
  },
  closeBtnText: { fontFamily: Fonts.bodyBold, fontSize: 13, color: '#8B0030' },
  introTitle: { fontFamily: Fonts.display, fontSize: 26, color: C.text, textAlign: 'center' },
  introDesc: { fontFamily: Fonts.body, fontSize: 14, color: C.muted, textAlign: 'center', lineHeight: 21 },
  bestBadge: {
    borderRadius: 20, borderWidth: 1.5, paddingHorizontal: 16, paddingVertical: 6,
  },
  bestBadgeText: { fontFamily: Fonts.bodySemi, fontSize: 13, color: C.text },
  rulesCard: {
    backgroundColor: C.white, borderRadius: 14, borderWidth: 1, borderColor: C.border,
    padding: 14, alignSelf: 'stretch', gap: 6,
  },
  rulesTitle: { fontFamily: Fonts.bodyBold, fontSize: 14, color: C.text },
  rulesText: { fontFamily: Fonts.body, fontSize: 13, color: C.muted, lineHeight: 22 },
  startBtn: { borderRadius: 14, paddingVertical: 16, paddingHorizontal: 32, alignSelf: 'stretch', alignItems: 'center' },
  startBtnText: { fontFamily: Fonts.bodyBold, fontSize: 16, color: C.white },

  // Exam
  examHeader: {
    flexDirection: 'row', alignItems: 'center', gap: 10,
    paddingHorizontal: 16, paddingTop: 54, paddingBottom: 8,
  },
  navBtn: {
    width: 34, height: 34, borderRadius: 17, backgroundColor: '#E8D5DB',
    alignItems: 'center', justifyContent: 'center',
  },
  navBtnText: { fontFamily: Fonts.bodyBold, fontSize: 13, color: '#8B0030' },
  progressTrack: { flex: 1, height: 8, backgroundColor: C.border, borderRadius: 4, overflow: 'hidden' },
  progressFill: { height: '100%', borderRadius: 4 },
  progressText: { fontFamily: Fonts.body, fontSize: 12, color: C.muted },
  activityWrap: { flex: 1 },

  // Result
  resultScroll: { paddingHorizontal: 28, paddingTop: 60, paddingBottom: 24, alignItems: 'center', gap: 14 },
  resultTitle: { fontFamily: Fonts.display, fontSize: 34, color: C.text, textAlign: 'center' },
  resultScore: { fontFamily: Fonts.bodySemi, fontSize: 18, color: C.muted },
  resultStars: { fontSize: 30 },
  failCard: {
    backgroundColor: '#FFEBEE', borderRadius: 12, padding: 14,
    borderWidth: 1, borderColor: '#C62828', alignSelf: 'stretch',
  },
  failText: { fontFamily: Fonts.body, fontSize: 14, color: '#B71C1C', textAlign: 'center', lineHeight: 21 },
  successCard: {
    borderRadius: 12, padding: 14, borderWidth: 2,
    backgroundColor: '#F1F8E9', alignSelf: 'stretch',
  },
  successText: { fontFamily: Fonts.bodyBold, fontSize: 15, textAlign: 'center', lineHeight: 24 },
  resultActions: { alignSelf: 'stretch', gap: 10 },
  retryBtn: { borderRadius: 14, paddingVertical: 14, alignItems: 'center', borderWidth: 2 },
  retryBtnText: { fontFamily: Fonts.bodyBold, fontSize: 15 },
  shareBtn: { borderRadius: 14, paddingVertical: 14, alignItems: 'center' },
  shareBtnText: { fontFamily: Fonts.bodyBold, fontSize: 15, color: C.white },
  homeBtn: {
    borderRadius: 14, paddingVertical: 12, alignItems: 'center',
    backgroundColor: C.white, borderWidth: 1.5, borderColor: C.border,
  },
  homeBtnText: { fontFamily: Fonts.bodySemi, fontSize: 14, color: C.muted },
});
