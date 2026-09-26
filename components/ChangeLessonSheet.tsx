import { useEffect, useRef, useState } from 'react';
import {
  ActivityIndicator, Animated, Modal, Pressable,
  ScrollView, StyleSheet, Text, View,
} from 'react-native';
import { supabase } from '@/lib/supabase';
import { useUserStore } from '@/store/useUserStore';
import { useRouter } from 'expo-router';
import {
  getLessonsByCountry, DIFFICULTY_LABELS, isLessonFree,
  type LessonCountry,
} from '@/data/lessons';
import { courseActivityCount } from '@/data/courses';
import { Fonts } from '@/constants/fonts';

const COUNTRY_FLAGS: Record<LessonCountry, string> = {
  fondation: '🎓', france: '🇫🇷', italie: '🇮🇹',
  espagne: '🇪🇸', portugal: '🇵🇹', allemagne: '🇩🇪',
  usa: '🇺🇸', nouveau_monde: '🌎',
};

const C = { bg: '#FBF7F4', text: '#1A0008', muted: '#9E8A8F', border: '#E8D5DB', white: '#fff', wine: '#8B0030' };

interface Props { visible: boolean; onClose: () => void; }

export default function ChangeLessonSheet({ visible, onClose }: Props) {
  const router = useRouter();
  const { profile, updateProfile } = useUserStore();
  const isPremium = profile?.isPremium ?? false;
  const [selected, setSelected] = useState<string | null>(profile?.currentLessonId ?? null);
  const [saving, setSaving] = useState(false);
  const [openCountries, setOpenCountries] = useState<Set<LessonCountry>>(new Set(['fondation', 'france']));

  const slideAnim = useRef(new Animated.Value(600)).current;
  const backdropAnim = useRef(new Animated.Value(0)).current;

  const grouped = getLessonsByCountry();
  const currentProgress = profile?.lessonProgress ?? {};

  useEffect(() => {
    if (visible) {
      setSelected(profile?.currentLessonId ?? null);
      // Ouvrir le pays de la leçon active
      const activeLessonCountry = getLessonsByCountry()
        .flatMap(g => g.lessons)
        .find(l => l.id === profile?.currentLessonId)?.country;
      if (activeLessonCountry) setOpenCountries(prev => new Set([...prev, activeLessonCountry]));

      Animated.parallel([
        Animated.spring(slideAnim, { toValue: 0, useNativeDriver: true, tension: 65, friction: 11 }),
        Animated.timing(backdropAnim, { toValue: 1, duration: 250, useNativeDriver: true }),
      ]).start();
    } else {
      Animated.parallel([
        Animated.timing(slideAnim, { toValue: 600, duration: 220, useNativeDriver: true }),
        Animated.timing(backdropAnim, { toValue: 0, duration: 220, useNativeDriver: true }),
      ]).start();
    }
  }, [visible]);

  function toggleCountry(country: LessonCountry) {
    setOpenCountries(prev => {
      const next = new Set(prev);
      next.has(country) ? next.delete(country) : next.add(country);
      return next;
    });
  }

  async function handleSave() {
    if (!selected) return;
    setSaving(true);
    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (user) await supabase.from('profiles').update({ current_lesson_id: selected }).eq('id', user.id);
      updateProfile({ currentLessonId: selected });
      onClose();
    } catch (err) { console.error(err); }
    finally { setSaving(false); }
  }

  return (
    <Modal visible={visible} transparent animationType="none" onRequestClose={onClose}>
      <Animated.View style={[S.backdrop, { opacity: backdropAnim }]} pointerEvents={visible ? 'auto' : 'none'}>
        <Pressable style={StyleSheet.absoluteFill} onPress={onClose} />
      </Animated.View>

      <Animated.View style={[S.sheet, { transform: [{ translateY: slideAnim }] }]}>
        <View style={S.handle} />
        <Text style={S.title}>Changer de leçon</Text>
        <Text style={S.sub}>Ta progression est sauvegardée pour chaque leçon.</Text>

        <ScrollView style={S.scroll} contentContainerStyle={S.scrollContent} showsVerticalScrollIndicator={false}>
          {grouped.map(({ country, label, lessons }) => {
            const isOpen = openCountries.has(country);
            const hasActive = lessons.some(l => l.id === profile?.currentLessonId);
            const hasSelected = lessons.some(l => l.id === selected);

            return (
              <View key={country} style={S.countryGroup}>
                {/* Header pays */}
                <Pressable
                  style={[S.countryHeader, (hasSelected || hasActive) && S.countryHeaderHighlight]}
                  onPress={() => toggleCountry(country)}
                >
                  <Text style={S.countryFlag}>{COUNTRY_FLAGS[country]}</Text>
                  <Text style={S.countryLabel}>{label}</Text>
                  <View style={S.countryRight}>
                    <Text style={S.countryCount}>{lessons.filter(l => l.available).length}</Text>
                    <Text style={S.chevron}>{isOpen ? '▲' : '▼'}</Text>
                  </View>
                </Pressable>

                {/* Leçons */}
                {isOpen && lessons.map(lesson => {
                  const isActive   = lesson.id === profile?.currentLessonId;
                  const isSel      = lesson.id === selected;
                  const isDone     = profile?.lessonsCompleted?.includes(lesson.id);
                  const examBadge  = profile?.examBadges?.[lesson.id] as any;
                  const progress   = currentProgress[lesson.id];
                  const pct        = isDone ? 100 : progress ? Math.min(100, Math.round((progress.step / courseActivityCount(lesson.id)) * 100)) : 0;
                  // Verrou Premium : les gratuits ne sélectionnent que les leçons gratuites
                  const locked = lesson.available && !isPremium && !isLessonFree(lesson.id);

                  return (
                    <Pressable
                      key={lesson.id}
                      onPress={
                        !lesson.available
                          ? undefined
                          : locked
                            ? () => { onClose(); router.push('/premium' as any); }
                            : () => setSelected(lesson.id)
                      }
                      style={({ pressed }) => [
                        S.row,
                        isSel && { borderColor: lesson.color, backgroundColor: lesson.colorLight, borderWidth: 2 },
                        !lesson.available && S.rowLocked,
                        pressed && lesson.available && { opacity: 0.82 },
                      ]}
                    >
                      <Text style={S.rowEmoji}>{!lesson.available ? '🔒' : lesson.emoji}</Text>
                      <View style={{ flex: 1 }}>
                        <View style={S.rowTitleRow}>
                          <Text style={[S.rowTitle, !lesson.available && S.rowTitleMuted]} numberOfLines={1}>
                            {lesson.title}
                          </Text>
                          {locked && (
                            <View style={[S.pill, { backgroundColor: '#C0A060' }]}>
                              <Text style={S.pillText}>Premium</Text>
                            </View>
                          )}
                          {isActive && (
                            <View style={[S.pill, { backgroundColor: lesson.color }]}>
                              <Text style={S.pillText}>En cours</Text>
                            </View>
                          )}
                        </View>
                        <Text style={S.rowSub}>
                          {!lesson.available
                            ? 'Bientôt disponible'
                            : locked
                              ? 'Réservé Premium →'
                              : examBadge
                                ? `${'★'.repeat(examBadge.stars)}${'☆'.repeat(5 - examBadge.stars)}`
                                : isDone ? 'Leçon terminée'
                                : DIFFICULTY_LABELS[lesson.difficulty]}
                        </Text>
                        {lesson.available && pct > 0 && (
                          <View style={S.progressBar}>
                            <View style={[S.progressFill, { width: `${pct}%`, backgroundColor: lesson.color }]} />
                          </View>
                        )}
                      </View>
                      {isSel && (
                        <View style={[S.check, { backgroundColor: lesson.color }]}>
                          <Text style={S.checkText}>✓</Text>
                        </View>
                      )}
                    </Pressable>
                  );
                })}
              </View>
            );
          })}
          <View style={{ height: 20 }} />
        </ScrollView>

        {/* Footer */}
        <View style={S.footer}>
          <Pressable style={S.cancelBtn} onPress={onClose}>
            <Text style={S.cancelText}>Annuler</Text>
          </Pressable>
          <Pressable
            style={[S.saveBtn, (!selected || saving || selected === profile?.currentLessonId) && S.saveBtnOff]}
            onPress={handleSave}
            disabled={!selected || saving || selected === profile?.currentLessonId}
          >
            {saving ? <ActivityIndicator color="#fff" size="small" /> : <Text style={S.saveBtnText}>Changer →</Text>}
          </Pressable>
        </View>
      </Animated.View>
    </Modal>
  );
}

const S = StyleSheet.create({
  backdrop: { ...StyleSheet.absoluteFill, backgroundColor: 'rgba(0,0,0,0.45)' },
  sheet: {
    position: 'absolute', bottom: 0, left: 0, right: 0,
    backgroundColor: C.bg, borderTopLeftRadius: 24, borderTopRightRadius: 24,
    maxHeight: '88%', paddingTop: 12,
  },
  handle: { width: 40, height: 4, backgroundColor: C.border, borderRadius: 2, alignSelf: 'center', marginBottom: 12 },
  title: { fontFamily: Fonts.display, fontSize: 22, color: C.text, paddingHorizontal: 20 },
  sub: { fontFamily: Fonts.body, fontSize: 13, color: C.muted, paddingHorizontal: 20, marginTop: 4, marginBottom: 12 },
  scroll: { flex: 1 },
  scrollContent: { paddingHorizontal: 16, gap: 6 },

  // Country
  countryGroup: { gap: 4 },
  countryHeader: {
    flexDirection: 'row', alignItems: 'center', gap: 10,
    backgroundColor: C.white, borderRadius: 12, padding: 12,
    borderWidth: 1, borderColor: C.border,
  },
  countryHeaderHighlight: { borderColor: C.wine },
  countryFlag: { fontSize: 20 },
  countryLabel: { fontFamily: Fonts.bodyBold, fontSize: 14, color: C.text, flex: 1 },
  countryRight: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  countryCount: { fontFamily: Fonts.body, fontSize: 12, color: C.muted },
  chevron: { fontSize: 10, color: C.muted },

  // Lesson row
  row: {
    flexDirection: 'row', alignItems: 'center', gap: 10,
    backgroundColor: C.white, borderRadius: 12, borderWidth: 1.5, borderColor: C.border,
    padding: 10, marginLeft: 8,
  },
  rowLocked: { opacity: 0.45 },
  rowEmoji: { fontSize: 22 },
  rowTitleRow: { flexDirection: 'row', alignItems: 'center', gap: 6, flex: 1 },
  rowTitle: { fontFamily: Fonts.bodySemi, fontSize: 13, color: C.text, flex: 1 },
  rowTitleMuted: { color: C.muted },
  rowSub: { fontFamily: Fonts.body, fontSize: 11, color: C.muted, marginTop: 1 },
  pill: { borderRadius: 8, paddingHorizontal: 6, paddingVertical: 2 },
  pillText: { fontFamily: Fonts.bodyBold, fontSize: 10, color: '#fff' },
  progressBar: { height: 3, backgroundColor: C.border, borderRadius: 2, overflow: 'hidden', marginTop: 4 },
  progressFill: { height: '100%', borderRadius: 2 },
  check: { width: 24, height: 24, borderRadius: 12, alignItems: 'center', justifyContent: 'center' },
  checkText: { color: '#fff', fontSize: 12, fontWeight: '700' },

  // Footer
  footer: { flexDirection: 'row', gap: 10, padding: 16, paddingBottom: 36, borderTopWidth: 1, borderTopColor: C.border },
  cancelBtn: { flex: 1, backgroundColor: C.white, borderWidth: 1.5, borderColor: C.border, borderRadius: 14, paddingVertical: 13, alignItems: 'center' },
  cancelText: { fontFamily: Fonts.bodySemi, fontSize: 14, color: C.muted },
  saveBtn: { flex: 2, backgroundColor: C.wine, borderRadius: 14, paddingVertical: 13, alignItems: 'center' },
  saveBtnOff: { opacity: 0.4 },
  saveBtnText: { fontFamily: Fonts.bodyBold, fontSize: 14, color: '#fff' },
});
