import { useRef, useState } from 'react';
import { Animated, Pressable, StyleSheet, Text, View } from 'react-native';
import type { Course, Activity, ActivityResult } from '@/data/courseTypes';
import SlideActivityView from './activities/SlideActivity';
import QCMActivityView from './activities/QCMActivity';
import PairActivityView from './activities/PairActivity';
import SortActivityView from './activities/SortActivity';
import FillActivityView from './activities/FillActivity';
import SpotActivityView from './activities/SpotActivity';
import MapActivityView from './activities/MapActivity';
import LabelActivityView from './activities/LabelActivity';
import { Fonts } from '@/constants/fonts';

interface Props {
  course: Course;
  startIndex?: number;                        // reprendre depuis un index sauvegardé
  onFinish: (results: ActivityResult[], totalScore: number) => void;
  onSaveAndExit: (index: number, results: ActivityResult[]) => void;  // sauvegarde + quitte
}

// Flatten all activities with module info
function flattenActivities(course: Course) {
  const flat: { activity: Activity; moduleTitle: string; moduleEmoji: string; moduleIndex: number }[] = [];
  for (let mi = 0; mi < course.modules.length; mi++) {
    const mod = course.modules[mi];
    for (const act of mod.activities) {
      flat.push({ activity: act, moduleTitle: mod.title, moduleEmoji: mod.emoji, moduleIndex: mi });
    }
  }
  return flat;
}

export default function LessonEngine({ course, startIndex = 0, onFinish, onSaveAndExit }: Props) {
  const flat = flattenActivities(course);
  const total = flat.length;

  const [index, setIndex] = useState(startIndex);
  const [results, setResults] = useState<ActivityResult[]>([]);
  const [showModuleIntro, setShowModuleIntro] = useState<boolean>(index === 0 || true);
  const [exitConfirm, setExitConfirm] = useState(false);

  // Track which activities have been completed (for back navigation — must redo)
  const [activityKey, setActivityKey] = useState(0); // force remount on back

  const slideAnim = useRef(new Animated.Value(0)).current;
  const progressAnim = useRef(new Animated.Value(startIndex / total)).current;

  const current = flat[index];
  const isFirstOfModule = index === 0 || flat[index].moduleIndex !== flat[index - 1]?.moduleIndex;
  const isModuleBoundary = index > 0 && isFirstOfModule; // entre deux modules (pas le tout début)

  function animateProgress(to: number) {
    Animated.timing(progressAnim, { toValue: to, duration: 400, useNativeDriver: false }).start();
  }

  function handleActivityComplete(correct: boolean, score = correct ? 10 : 0) {
    const result: ActivityResult = { activityId: current.activity.id, correct, score };
    const newResults = [...results, result];
    setResults(newResults);

    const next = index + 1;
    animateProgress(next / total);

    if (next >= total) {
      const totalScore = Math.round(newResults.reduce((s, r) => s + r.score, 0) / total);
      onFinish(newResults, totalScore);
      return;
    }

    const nextIsNewModule = flat[next].moduleIndex !== flat[index].moduleIndex;

    Animated.timing(slideAnim, { toValue: -40, duration: 180, useNativeDriver: true }).start(() => {
      setIndex(next);
      setShowModuleIntro(nextIsNewModule); // show module break screen if new module
      slideAnim.setValue(40);
      Animated.timing(slideAnim, { toValue: 0, duration: 220, useNativeDriver: true }).start();
    });
  }

  function handleBack() {
    if (index === 0) return;
    const prev = index - 1;
    // Remove last result if exists
    setResults((r) => r.slice(0, r.length - 1));
    animateProgress(prev / total);

    Animated.timing(slideAnim, { toValue: 40, duration: 180, useNativeDriver: true }).start(() => {
      setIndex(prev);
      setShowModuleIntro(false); // don't show module intro when going back
      setActivityKey((k) => k + 1); // force remount → refaire l'activité
      slideAnim.setValue(-40);
      Animated.timing(slideAnim, { toValue: 0, duration: 220, useNativeDriver: true }).start();
    });
  }

  // ── Module break screen (entre deux modules) ──────────────────────────────
  if (showModuleIntro && isFirstOfModule && index > 0) {
    const prevModule = course.modules[flat[index - 1]?.moduleIndex];
    const nextModule = course.modules[flat[index].moduleIndex];
    return (
      <View style={styles.breakContainer}>
        {/* Résumé module précédent */}
        <View style={[styles.breakDone, { backgroundColor: course.color + '12', borderColor: course.color + '40' }]}>
          <Text style={styles.breakDoneEmoji}>✓</Text>
          <Text style={[styles.breakDoneText, { color: course.color }]}>
            "{prevModule?.title}" terminé !
          </Text>
        </View>

        {/* Prochain module */}
        <View style={[styles.introIconWrap, { backgroundColor: course.color + '18' }]}>
          <Text style={styles.introIcon}>{nextModule?.emoji}</Text>
        </View>
        <Text style={styles.introLabel}>Module suivant</Text>
        <Text style={styles.introTitle}>{nextModule?.title}</Text>
        <Text style={styles.introSub}>
          {nextModule?.activities.length} activités · ~{(nextModule?.activities.length ?? 0) * 2} min
        </Text>

        <View style={styles.breakButtons}>
          {/* Retour accueil — sauvegarde la progression */}
          <Pressable
            style={styles.breakHomeBtn}
            onPress={() => onSaveAndExit(index, results)}
          >
            <Text style={styles.breakHomeBtnText}>🏠 Pause — retour à l'accueil</Text>
          </Pressable>
          <Pressable
            style={[styles.introBtn, { backgroundColor: course.color }]}
            onPress={() => setShowModuleIntro(false)}
          >
            <Text style={styles.introBtnText}>Continuer →</Text>
          </Pressable>
        </View>
      </View>
    );
  }

  // ── Intro premier module ──────────────────────────────────────────────────
  if (showModuleIntro && index === 0) {
    return (
      <View style={styles.introContainer}>
        <View style={[styles.introIconWrap, { backgroundColor: course.color + '18' }]}>
          <Text style={styles.introIcon}>{current.moduleEmoji}</Text>
        </View>
        <Text style={styles.introLabel}>Module 1</Text>
        <Text style={styles.introTitle}>{current.moduleTitle}</Text>
        <Text style={styles.introSub}>
          {getModuleActivityCount(course, current.moduleTitle)} activités · ~{getModuleActivityCount(course, current.moduleTitle) * 2} min
        </Text>
        <Pressable
          style={[styles.introBtn, { backgroundColor: course.color }]}
          onPress={() => setShowModuleIntro(false)}
        >
          <Text style={styles.introBtnText}>C'est parti →</Text>
        </Pressable>
      </View>
    );
  }

  // ── Exit confirm ──────────────────────────────────────────────────────────
  if (exitConfirm) {
    return (
      <View style={styles.exitContainer}>
        <Text style={styles.exitEmoji}>⏸️</Text>
        <Text style={styles.exitTitle}>Faire une pause ?</Text>
        <Text style={styles.exitSub}>Ta progression sera sauvegardée. Tu reprends ici la prochaine fois.</Text>
        <View style={styles.exitButtons}>
          <Pressable style={styles.exitCancelBtn} onPress={() => setExitConfirm(false)}>
            <Text style={styles.exitCancelText}>Continuer</Text>
          </Pressable>
          <Pressable
            style={[styles.exitConfirmBtn, { backgroundColor: course.color }]}
            onPress={() => onSaveAndExit(index, results)}
          >
            <Text style={styles.exitConfirmText}>Sauvegarder & quitter</Text>
          </Pressable>
        </View>
      </View>
    );
  }

  const progressWidth = progressAnim.interpolate({ inputRange: [0, 1], outputRange: ['0%', '100%'] });
  const canGoBack = index > 0;

  return (
    <View style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        {/* Bouton retour */}
        <Pressable
          style={[styles.navBtn, !canGoBack && styles.navBtnHidden]}
          onPress={canGoBack ? handleBack : undefined}
        >
          <Text style={styles.navBtnText}>←</Text>
        </Pressable>

        {/* Barre de progression */}
        <View style={styles.progressTrack}>
          <Animated.View style={[styles.progressFill, { width: progressWidth, backgroundColor: course.color }]} />
        </View>

        {/* Bouton quitter */}
        <Pressable style={styles.navBtn} onPress={() => setExitConfirm(true)}>
          <Text style={styles.navBtnText}>✕</Text>
        </Pressable>
      </View>

      {/* Compteur + module */}
      <View style={styles.subHeader}>
        <Text style={styles.moduleLabel} numberOfLines={1}>
          {current.moduleEmoji} {current.moduleTitle}
        </Text>
        <Text style={styles.progressText}>{index + 1}/{total}</Text>
      </View>

      {/* Activité */}
      <Animated.View
        key={`${index}-${activityKey}`}
        style={[styles.activityContainer, { transform: [{ translateY: slideAnim }] }]}
      >
        <ActivityRenderer
          activity={current.activity}
          color={course.color}
          onComplete={handleActivityComplete}
        />
      </Animated.View>
    </View>
  );
}

// ── Activity renderer ─────────────────────────────────────────────────────────

function ActivityRenderer({
  activity,
  color,
  onComplete,
}: {
  activity: Activity;
  color: string;
  onComplete: (correct: boolean, score?: number) => void;
}) {
  switch (activity.type) {
    case 'slide': return <SlideActivityView activity={activity} color={color} onComplete={() => onComplete(true, 10)} />;
    case 'qcm':   return <QCMActivityView   activity={activity} color={color} onComplete={(c) => onComplete(c, c ? 10 : 3)} />;
    case 'pair':  return <PairActivityView  activity={activity} color={color} onComplete={(c) => onComplete(c, c ? 10 : 4)} />;
    case 'sort':  return <SortActivityView  activity={activity} color={color} onComplete={(c) => onComplete(c, c ? 10 : 4)} />;
    case 'fill':  return <FillActivityView  activity={activity} color={color} onComplete={(c) => onComplete(c, c ? 10 : 3)} />;
    case 'spot':  return <SpotActivityView  activity={activity} color={color} onComplete={(c) => onComplete(c, c ? 10 : 3)} />;
    case 'map':   return <MapActivityView   activity={activity} color={color} onComplete={(c) => onComplete(c, c ? 10 : 3)} />;
    case 'label': return <LabelActivityView activity={activity} color={color} onComplete={(c) => onComplete(c, c ? 10 : 4)} />;
    default:      return null;
  }
}

// ── Helpers ───────────────────────────────────────────────────────────────────

function getModuleActivityCount(course: Course, moduleTitle: string): number {
  return course.modules.find((m) => m.title === moduleTitle)?.activities.length ?? 0;
}

// ── Styles ────────────────────────────────────────────────────────────────────

const C = { bg: '#FBF7F4', text: '#1A0008', muted: '#9E8A8F', border: '#E8D5DB', white: '#FFFFFF' };

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: C.bg },

  header: {
    flexDirection: 'row', alignItems: 'center',
    paddingHorizontal: 16, paddingTop: 56, paddingBottom: 8, gap: 10,
  },
  navBtn: {
    width: 36, height: 36, borderRadius: 18,
    backgroundColor: '#E8D5DB', alignItems: 'center', justifyContent: 'center',
  },
  navBtnHidden: { opacity: 0 },
  navBtnText: { fontFamily: Fonts.bodyBold, fontSize: 15, color: '#8B0030' },
  progressTrack: { flex: 1, height: 8, backgroundColor: C.border, borderRadius: 4, overflow: 'hidden' },
  progressFill: { height: '100%', borderRadius: 4 },

  subHeader: {
    flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center',
    paddingHorizontal: 24, paddingBottom: 6,
  },
  moduleLabel: {
    fontFamily: Fonts.bodySemi, fontSize: 12, color: C.muted,
    textTransform: 'uppercase', letterSpacing: 0.8, flex: 1,
  },
  progressText: { fontFamily: Fonts.body, fontSize: 12, color: C.muted },

  activityContainer: { flex: 1 },

  // Module intro (premier)
  introContainer: {
    flex: 1, backgroundColor: C.bg, alignItems: 'center', justifyContent: 'center',
    paddingHorizontal: 32, gap: 12,
  },
  introIconWrap: { width: 96, height: 96, borderRadius: 48, alignItems: 'center', justifyContent: 'center', marginBottom: 8 },
  introIcon: { fontSize: 46 },
  introLabel: { fontFamily: Fonts.bodySemi, fontSize: 12, color: C.muted, textTransform: 'uppercase', letterSpacing: 1 },
  introTitle: { fontFamily: Fonts.display, fontSize: 32, color: C.text, textAlign: 'center' },
  introSub: { fontFamily: Fonts.body, fontSize: 14, color: C.muted },
  introBtn: { borderRadius: 14, paddingVertical: 16, paddingHorizontal: 40, marginTop: 8 },
  introBtnText: { fontFamily: Fonts.bodyBold, fontSize: 16, color: C.white },

  // Module break (entre modules)
  breakContainer: {
    flex: 1, backgroundColor: C.bg, alignItems: 'center', justifyContent: 'center',
    paddingHorizontal: 32, gap: 12,
  },
  breakDone: {
    flexDirection: 'row', alignItems: 'center', gap: 8,
    borderRadius: 12, borderWidth: 1, paddingHorizontal: 14, paddingVertical: 8, marginBottom: 8,
  },
  breakDoneEmoji: { fontSize: 16 },
  breakDoneText: { fontFamily: Fonts.bodyBold, fontSize: 14 },
  breakButtons: { width: '100%', gap: 10, marginTop: 16 },
  breakHomeBtn: {
    borderRadius: 14, paddingVertical: 14, alignItems: 'center',
    backgroundColor: C.white, borderWidth: 1.5, borderColor: C.border,
  },
  breakHomeBtnText: { fontFamily: Fonts.bodySemi, fontSize: 15, color: C.text },

  // Exit confirm
  exitContainer: {
    flex: 1, backgroundColor: C.bg, alignItems: 'center', justifyContent: 'center',
    paddingHorizontal: 32, gap: 10,
  },
  exitEmoji: { fontSize: 48 },
  exitTitle: { fontFamily: Fonts.display, fontSize: 28, color: C.text },
  exitSub: { fontFamily: Fonts.body, fontSize: 14, color: C.muted, textAlign: 'center', lineHeight: 20 },
  exitButtons: { flexDirection: 'row', gap: 12, marginTop: 16, width: '100%' },
  exitCancelBtn: {
    flex: 1, borderRadius: 14, paddingVertical: 14, alignItems: 'center',
    backgroundColor: C.white, borderWidth: 1.5, borderColor: C.border,
  },
  exitCancelText: { fontFamily: Fonts.bodySemi, fontSize: 15, color: C.text },
  exitConfirmBtn: { flex: 1, borderRadius: 14, paddingVertical: 14, alignItems: 'center' },
  exitConfirmText: { fontFamily: Fonts.bodyBold, fontSize: 13, color: C.white },
});
