import { useState, useRef } from 'react';
import {
  Animated,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { getCourse } from '@/data/courses';
import { isLessonFree } from '@/data/lessons';
import { useUserStore } from '@/store/useUserStore';
import PremiumLock from '@/components/PremiumLock';
import { triggerDropReward } from '@/lib/dropsService';
import type { Course, Activity } from '@/data/courseTypes';
import LessonEngine from '@/components/lesson/LessonEngine';
import { Fonts } from '@/constants/fonts';

// ── Registry ──────────────────────────────────────────────────────────────────
const TYPE_LABELS: Record<string, { label: string; emoji: string }> = {
  slide:  { label: 'Lecture',      emoji: '📖' },
  qcm:    { label: 'Question',     emoji: '❓' },
  pair:   { label: 'Association',  emoji: '🔗' },
  sort:   { label: 'Vrai / Faux',  emoji: '↔️' },
  fill:   { label: 'À compléter',  emoji: '✏️' },
  spot:   { label: 'Trouve !',     emoji: '🎯' },
  map:    { label: 'Carte',        emoji: '🗺️' },
  label:  { label: 'Étiquettes',   emoji: '🏷️' },
};

// ── Flatten activities with module context ────────────────────────────────────
function flattenWithModule(course: Course) {
  const result: {
    activity: Activity;
    moduleTitle: string;
    moduleEmoji: string;
    moduleIndex: number;
    globalIndex: number;
  }[] = [];
  let gi = 0;
  for (let mi = 0; mi < course.modules.length; mi++) {
    const mod = course.modules[mi];
    for (const act of mod.activities) {
      result.push({
        activity: act,
        moduleTitle: mod.title,
        moduleEmoji: mod.emoji,
        moduleIndex: mi,
        globalIndex: gi++,
      });
    }
  }
  return result;
}

// ── Composant principal ───────────────────────────────────────────────────────
export default function ReviewScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const router = useRouter();
  const isPremium = useUserStore((s) => s.profile?.isPremium ?? false);
  const userId = useUserStore((s) => s.profile?.id ?? null);
  const course = getCourse(id);

  const [selectedIds, setSelectedIds] = useState<Set<string>>(new Set());
  const [playing, setPlaying] = useState(false);
  const [customCourse, setCustomCourse] = useState<Course | null>(null);
  const [done, setDone] = useState(false);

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

  // Verrou Premium : les gratuits ne révisent que les leçons gratuites
  if (!isPremium && !isLessonFree(id)) {
    return <PremiumLock title="Révision Premium" />;
  }

  const flat = flattenWithModule(course);

  function toggleSelect(actId: string) {
    setSelectedIds((prev) => {
      const next = new Set(prev);
      next.has(actId) ? next.delete(actId) : next.add(actId);
      return next;
    });
  }

  function selectAll() {
    setSelectedIds(new Set(flat.map((f) => f.activity.id)));
  }

  function selectNone() {
    setSelectedIds(new Set());
  }

  function selectModule(moduleIndex: number) {
    const ids = flat.filter((f) => f.moduleIndex === moduleIndex).map((f) => f.activity.id);
    setSelectedIds((prev) => {
      const next = new Set(prev);
      // if all already selected → deselect
      if (ids.every((id) => next.has(id))) {
        ids.forEach((id) => next.delete(id));
      } else {
        ids.forEach((id) => next.add(id));
      }
      return next;
    });
  }

  function handleStartReview() {
    if (selectedIds.size === 0 || !course) return;

    // Build a custom course with only selected activities
    // Group selected activities back into a single module for simplicity
    const selectedActivities = flat
      .filter((f) => selectedIds.has(f.activity.id))
      .map((f) => f.activity);

    const reviewCourse: Course = {
      id: course.id,
      title: `Révision — ${course.title}`,
      color: course.color,
      modules: [
        {
          id: 'review_module',
          title: 'Révision personnalisée',
          emoji: '🔁',
          activities: selectedActivities,
        },
      ],
    };

    setCustomCourse(reviewCourse);
    setPlaying(true);
  }

  // ── Mode jeu ────────────────────────────────────────────────────────────────
  if (playing && customCourse) {
    if (done) {      return (
        <View style={styles.doneContainer}>
          <Text style={styles.doneEmoji}>🔁</Text>
          <Text style={styles.doneTitle}>Révision terminée !</Text>
          <Text style={styles.doneSub}>{selectedIds.size} activité{selectedIds.size > 1 ? 's' : ''} révisée{selectedIds.size > 1 ? 's' : ''}</Text>
          <View style={styles.doneButtons}>
            <Pressable
              style={[styles.doneBtn, { backgroundColor: course.color }]}
              onPress={() => router.replace('/(tabs)')}
            >
              <Text style={styles.doneBtnText}>Retour à l'accueil</Text>
            </Pressable>
            <Pressable
              style={styles.doneBtnSecondary}
              onPress={() => { setDone(false); setPlaying(false); }}
            >
              <Text style={[styles.doneBtnSecondaryText, { color: course.color }]}>Modifier la sélection</Text>
            </Pressable>
          </View>
        </View>
      );
    }

    return (
      <LessonEngine
        course={customCourse}
        onFinish={() => {
          setDone(true);
          // Révision terminée → goutte du jour (streak)
          if (userId) void triggerDropReward(userId);
        }}
        onSaveAndExit={() => { setPlaying(false); }}
      />
    );
  }

  // ── Écran de sélection ──────────────────────────────────────────────────────
  // Group by module for display
  const modules = course.modules.map((mod, mi) => ({
    ...mod,
    activities: flat.filter((f) => f.moduleIndex === mi),
  }));

  return (
    <View style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <Pressable style={styles.backBtnNav} onPress={() => router.back()}>
          <Text style={styles.backBtnNavText}>←</Text>
        </Pressable>
        <View style={{ flex: 1 }}>
          <Text style={styles.headerTitle}>Réviser</Text>
          <Text style={styles.headerSub}>{course.title}</Text>
        </View>
        <Text style={[styles.selectedCount, { color: course.color }]}>
          {selectedIds.size} sélect.
        </Text>
      </View>

      {/* Actions rapides */}
      <View style={styles.quickActions}>
        <Pressable style={styles.quickBtn} onPress={selectAll}>
          <Text style={styles.quickBtnText}>Tout sélectionner</Text>
        </Pressable>
        <Pressable style={styles.quickBtn} onPress={selectNone}>
          <Text style={styles.quickBtnText}>Tout désélectionner</Text>
        </Pressable>
      </View>

      <ScrollView
        style={styles.scroll}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        {modules.map((mod, mi) => {
          const modIds = mod.activities.map((f) => f.activity.id);
          const allModSelected = modIds.every((aid) => selectedIds.has(aid));
          const someModSelected = modIds.some((aid) => selectedIds.has(aid));

          return (
            <View key={mod.id} style={styles.moduleSection}>
              {/* Module header — tap pour sélectionner tout le module */}
              <Pressable
                style={styles.moduleHeader}
                onPress={() => selectModule(mi)}
              >
                <Text style={styles.moduleEmoji}>{mod.emoji}</Text>
                <Text style={styles.moduleTitle}>{mod.title}</Text>
                <View style={[
                  styles.moduleCheckbox,
                  allModSelected && { backgroundColor: course.color, borderColor: course.color },
                  someModSelected && !allModSelected && { borderColor: course.color },
                ]}>
                  {allModSelected && <Text style={styles.moduleCheckboxTick}>✓</Text>}
                  {someModSelected && !allModSelected && <Text style={[styles.moduleCheckboxTick, { color: course.color }]}>−</Text>}
                </View>
              </Pressable>

              {/* Activités */}
              {mod.activities.map((f) => {
                const isSelected = selectedIds.has(f.activity.id);
                const meta = TYPE_LABELS[f.activity.type] ?? { label: f.activity.type, emoji: '▶️' };

                // Get a title for the activity
                let actTitle = '';
                if (f.activity.type === 'slide') actTitle = (f.activity as any).title;
                else if (f.activity.type === 'qcm') actTitle = (f.activity as any).question;
                else if (f.activity.type === 'pair') actTitle = (f.activity as any).instruction;
                else if (f.activity.type === 'sort') actTitle = (f.activity as any).instruction;
                else if (f.activity.type === 'fill') actTitle = (f.activity as any).sentence;
                else if (f.activity.type === 'spot') actTitle = (f.activity as any).question;
                else if (f.activity.type === 'map')  actTitle = (f.activity as any).question;
                else if (f.activity.type === 'label') actTitle = (f.activity as any).instruction;

                return (
                  <Pressable
                    key={f.activity.id}
                    style={({ pressed }) => [
                      styles.activityRow,
                      isSelected && { borderColor: course.color, backgroundColor: course.color + '0D' },
                      pressed && { opacity: 0.82 },
                    ]}
                    onPress={() => toggleSelect(f.activity.id)}
                  >
                    <View style={[styles.typeBadge, { backgroundColor: course.color + '18' }]}>
                      <Text style={styles.typeBadgeEmoji}>{meta.emoji}</Text>
                    </View>
                    <View style={{ flex: 1 }}>
                      <Text style={styles.activityType}>{meta.label}</Text>
                      <Text style={styles.activityTitle} numberOfLines={2}>{actTitle}</Text>
                    </View>
                    <View style={[
                      styles.checkbox,
                      isSelected && { backgroundColor: course.color, borderColor: course.color },
                    ]}>
                      {isSelected && <Text style={styles.checkboxTick}>✓</Text>}
                    </View>
                  </Pressable>
                );
              })}
            </View>
          );
        })}
        <View style={{ height: 120 }} />
      </ScrollView>

      {/* CTA fixe */}
      <View style={styles.footer}>
        <Pressable
          style={[styles.startBtn, { backgroundColor: course.color }, selectedIds.size === 0 && styles.startBtnDisabled]}
          onPress={handleStartReview}
          disabled={selectedIds.size === 0}
        >
          <Text style={styles.startBtnText}>
            {selectedIds.size === 0
              ? 'Sélectionne des activités'
              : `Réviser ${selectedIds.size} activité${selectedIds.size > 1 ? 's' : ''} →`}
          </Text>
        </Pressable>
      </View>
    </View>
  );
}

const COLORS = {
  bg: '#FBF7F4', text: '#1A0008', muted: '#9E8A8F', border: '#E8D5DB', white: '#FFFFFF',
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.bg },
  center: { flex: 1, alignItems: 'center', justifyContent: 'center', backgroundColor: COLORS.bg, gap: 16 },
  errorText: { fontFamily: Fonts.display, fontSize: 22, color: COLORS.text },
  backBtn: { backgroundColor: '#8B0030', borderRadius: 14, paddingVertical: 12, paddingHorizontal: 24 },
  backBtnText: { fontFamily: Fonts.bodyBold, fontSize: 15, color: '#fff' },

  header: {
    flexDirection: 'row', alignItems: 'center', gap: 12,
    paddingTop: 56, paddingHorizontal: 20, paddingBottom: 12,
  },
  backBtnNav: {
    width: 36, height: 36, borderRadius: 18,
    backgroundColor: '#E8D5DB', alignItems: 'center', justifyContent: 'center',
  },
  backBtnNavText: { fontFamily: Fonts.bodyBold, fontSize: 16, color: '#8B0030' },
  headerTitle: { fontFamily: Fonts.display, fontSize: 24, color: COLORS.text },
  headerSub: { fontFamily: Fonts.body, fontSize: 13, color: COLORS.muted },
  selectedCount: { fontFamily: Fonts.bodyBold, fontSize: 14 },

  quickActions: {
    flexDirection: 'row', gap: 8, paddingHorizontal: 20, marginBottom: 8,
  },
  quickBtn: {
    borderRadius: 20, paddingHorizontal: 14, paddingVertical: 6,
    backgroundColor: COLORS.white, borderWidth: 1, borderColor: COLORS.border,
  },
  quickBtnText: { fontFamily: Fonts.bodySemi, fontSize: 12, color: COLORS.muted },

  scroll: { flex: 1 },
  scrollContent: { paddingHorizontal: 20, paddingTop: 4 },

  moduleSection: { marginBottom: 20 },
  moduleHeader: {
    flexDirection: 'row', alignItems: 'center', gap: 10,
    marginBottom: 8, paddingVertical: 4,
  },
  moduleEmoji: { fontSize: 20 },
  moduleTitle: { fontFamily: Fonts.bodyBold, fontSize: 15, color: COLORS.text, flex: 1 },
  moduleCheckbox: {
    width: 22, height: 22, borderRadius: 11, borderWidth: 2,
    borderColor: COLORS.border, alignItems: 'center', justifyContent: 'center',
  },
  moduleCheckboxTick: { fontFamily: Fonts.bodyBold, fontSize: 12, color: '#fff' },

  activityRow: {
    flexDirection: 'row', alignItems: 'center', gap: 12,
    backgroundColor: COLORS.white, borderRadius: 12,
    borderWidth: 1.5, borderColor: COLORS.border,
    padding: 12, marginBottom: 6,
  },
  typeBadge: { width: 38, height: 38, borderRadius: 10, alignItems: 'center', justifyContent: 'center' },
  typeBadgeEmoji: { fontSize: 18 },
  activityType: { fontFamily: Fonts.bodySemi, fontSize: 11, color: COLORS.muted, textTransform: 'uppercase', letterSpacing: 0.5 },
  activityTitle: { fontFamily: Fonts.body, fontSize: 13, color: COLORS.text, marginTop: 2, lineHeight: 18 },
  checkbox: {
    width: 24, height: 24, borderRadius: 12, borderWidth: 2,
    borderColor: COLORS.border, alignItems: 'center', justifyContent: 'center',
  },
  checkboxTick: { fontFamily: Fonts.bodyBold, fontSize: 13, color: '#fff' },

  footer: {
    position: 'absolute', bottom: 0, left: 0, right: 0,
    backgroundColor: COLORS.bg, paddingHorizontal: 20,
    paddingTop: 12, paddingBottom: 36,
    borderTopWidth: 1, borderTopColor: COLORS.border,
  },
  startBtn: { borderRadius: 14, paddingVertical: 16, alignItems: 'center' },
  startBtnDisabled: { opacity: 0.4 },
  startBtnText: { fontFamily: Fonts.bodyBold, fontSize: 16, color: '#fff' },

  // Done screen
  doneContainer: {
    flex: 1, backgroundColor: COLORS.bg,
    alignItems: 'center', justifyContent: 'center',
    paddingHorizontal: 28, gap: 12,
  },
  doneEmoji: { fontSize: 64 },
  doneTitle: { fontFamily: Fonts.display, fontSize: 32, color: COLORS.text },
  doneSub: { fontFamily: Fonts.body, fontSize: 15, color: COLORS.muted },
  doneButtons: { width: '100%', gap: 10, marginTop: 16 },
  doneBtn: { borderRadius: 14, paddingVertical: 16, alignItems: 'center' },
  doneBtnText: { fontFamily: Fonts.bodyBold, fontSize: 16, color: '#fff' },
  doneBtnSecondary: {
    borderRadius: 14, paddingVertical: 14, alignItems: 'center',
    backgroundColor: COLORS.white, borderWidth: 1.5, borderColor: COLORS.border,
  },
  doneBtnSecondaryText: { fontFamily: Fonts.bodyBold, fontSize: 15 },
});
