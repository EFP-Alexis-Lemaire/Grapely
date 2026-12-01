import { useEffect, useRef, useState } from 'react';
import {
  ActivityIndicator, Animated, Pressable,
  ScrollView, StyleSheet, Text, View,
} from 'react-native';
import { useRouter } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { supabase } from '@/lib/supabase';
import { useUserStore, type WineLevel } from '@/store/useUserStore';
import {
  getLessonsByCountry, getRecommendedLesson, DIFFICULTY_LABELS,
  type Lesson, type LessonCountry,
} from '@/data/lessons';
import Mascot from '@/components/Mascot';
import { Fonts } from '@/constants/fonts';

const COUNTRY_FLAGS: Record<LessonCountry, string> = {
  fondation: '🎓',
  france:    '🇫🇷',
  italie:    '🇮🇹',
  espagne:   '🇪🇸',
  portugal:  '🇵🇹',
  allemagne: '🇩🇪',
  usa:       '🇺🇸',
  argentine: '🇦🇷',
  australie: '🇦🇺',
  hongrie: '🇭🇺',
  grece: '🇬🇷',
  georgie: '🇬🇪',
};

const START_HINTS: Record<WineLevel, string> = {
  debutant: 'On commence par les bases du vin, puis on explore le monde du vin !',
  amateur: 'Tu connais déjà quelques vins : on affine ta dégustation avant les régions.',
  passionne: 'Tu connais déjà quelques vins : on affine ta dégustation avant les régions.',
  expert: 'Niveau expert : on attaque directement les accords mets & vins.',
};

export default function PickLessonScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { profile, updateProfile, completeOnboarding } = useUserStore();
  const [selected, setSelected] = useState<Lesson | null>(null);
  const [loading, setLoading] = useState(false);
  const [openCountries, setOpenCountries] = useState<Set<LessonCountry>>(new Set(['fondation', 'france']));

  const level = profile?.wineLevel ?? 'debutant';
  const recommended = getRecommendedLesson(level);
  const grouped = getLessonsByCountry();

  // Toutes les leçons sont ouvertes à tous. Seul le drapeau `available`
  // (contenu en test ou à venir) peut encore verrouiller une leçon.
  function isLocked(_lesson: Lesson): boolean {
    return false;
  }
  const fadeAnim = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    setSelected(recommended);
    // Ouvrir le pays de la leçon recommandée
    setOpenCountries(prev => new Set([...prev, recommended.country]));
    Animated.timing(fadeAnim, { toValue: 1, duration: 400, useNativeDriver: true }).start();
  }, []);

  function toggleCountry(country: LessonCountry) {
    setOpenCountries(prev => {
      const next = new Set(prev);
      next.has(country) ? next.delete(country) : next.add(country);
      return next;
    });
  }

  async function handleStart() {
    if (!selected) return;
    setLoading(true);
    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (user) {
        await supabase.from('profiles')
          .update({ current_lesson_id: selected.id, onboarding_completed: true })
          .eq('id', user.id);
      }
      updateProfile({ currentLessonId: selected.id });
      completeOnboarding();
      router.replace('/(tabs)');
    } catch {
      router.replace('/(tabs)');
    } finally { setLoading(false); }
  }

  return (
    <View style={S.container}>
      {/* Header */}
      <Animated.View style={[S.header, { paddingTop: insets.top + 12, opacity: fadeAnim }]}>
        <Mascot size={60} mood="excited" />
        <View style={{ flex: 1 }}>
          <Text style={S.title}>Choisis ta leçon</Text>
          <Text style={S.subtitle}>{START_HINTS[level]}</Text>
        </View>
      </Animated.View>

      {/* Liste groupée par pays */}
      <ScrollView
        style={S.scroll}
        contentContainerStyle={S.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        {/* Recommandé en tête */}
        <View style={S.recommendedSection}>
          <Text style={S.sectionLabel}>✦ Recommandé pour toi</Text>
          <LessonCard
            lesson={recommended}
            isSelected={selected?.id === recommended.id}
            isRecommended
            onPress={() => setSelected(recommended)}
          />
        </View>

        {/* Groupes par pays */}
        {grouped.map(({ country, label, lessons }) => (
          <CountryGroup
            key={country}
            country={country}
            label={label}
            flag={COUNTRY_FLAGS[country]}
            lessons={lessons}
            isOpen={openCountries.has(country)}
            selected={selected}
            recommendedId={recommended.id}
            isLocked={isLocked}
            onToggle={() => toggleCountry(country)}
            onSelect={(l) => { if (!isLocked(l)) setSelected(l); }}
          />
        ))}

        <View style={{ height: 120 }} />
      </ScrollView>

      {/* Footer CTA */}
      <View style={[S.footer, { paddingBottom: insets.bottom + 16 }]}>
        {selected && (
          <View style={S.selectedInfo}>
            <Text style={S.selectedEmoji}>{selected.emoji}</Text>
            <View style={{ flex: 1 }}>
              <Text style={S.selectedTitle}>{selected.title}</Text>
              <Text style={S.selectedSub}>{selected.subtitle}</Text>
            </View>
          </View>
        )}
        <Pressable
          style={[S.startBtn, (!selected || loading) && S.startBtnDisabled]}
          onPress={handleStart}
          disabled={!selected || loading}
        >
          {loading
            ? <ActivityIndicator color="#fff" />
            : <Text style={S.startBtnText}>
                {selected ? 'Commencer →' : 'Sélectionne une leçon'}
              </Text>
          }
        </Pressable>
      </View>
    </View>
  );
}

// ── CountryGroup ──────────────────────────────────────────────────────────────

function CountryGroup({ country, label, flag, lessons, isOpen, selected, recommendedId, isLocked, onToggle, onSelect }: {
  country: LessonCountry;
  label: string;
  flag: string;
  lessons: Lesson[];
  isOpen: boolean;
  selected: Lesson | null;
  recommendedId: string;
  isLocked: (l: Lesson) => boolean;
  onToggle: () => void;
  onSelect: (l: Lesson) => void;
}) {
  const available = lessons.filter(l => l.available);
  const upcoming  = lessons.filter(l => !l.available);
  const hasSelected = lessons.some(l => l.id === selected?.id);

  return (
    <View style={S.countryGroup}>
      {/* Header pays */}
      <Pressable style={[S.countryHeader, hasSelected && S.countryHeaderSelected]} onPress={onToggle}>
        <Text style={S.countryFlag}>{flag}</Text>
        <Text style={S.countryLabel}>{label}</Text>
        <View style={S.countryMeta}>
          <Text style={S.countryCount}>
            {available.length > 0 ? `${available.length} leçon${available.length > 1 ? 's' : ''}` : ''}
          </Text>
          <Text style={S.countryChevron}>{isOpen ? '▲' : '▼'}</Text>
        </View>
      </Pressable>

      {/* Leçons */}
      {isOpen && (
        <View style={S.countryContent}>
          {available.map(lesson => (
            <LessonCard
              key={lesson.id}
              lesson={lesson}
              isSelected={selected?.id === lesson.id}
              isRecommended={lesson.id === recommendedId}
              isLocked={isLocked(lesson)}
              compact
              onPress={() => onSelect(lesson)}
            />
          ))}
          {upcoming.map(lesson => (
            <LessonCard key={lesson.id} lesson={lesson} isLocked compact />
          ))}
        </View>
      )}
    </View>
  );
}

// ── LessonCard ─────────────────────────────────────────────────────────────────

function LessonCard({ lesson, isSelected = false, isRecommended = false, isLocked = false, compact = false, onPress }: {
  lesson: Lesson;
  isSelected?: boolean;
  isRecommended?: boolean;
  isLocked?: boolean;
  compact?: boolean;
  onPress?: () => void;
}) {
  const locked = isLocked || !lesson.available;
  return (
    <Pressable
      onPress={locked ? undefined : onPress}
      style={({ pressed }) => [
        S.card,
        compact && S.cardCompact,
        isSelected && { borderColor: lesson.color, borderWidth: 2, backgroundColor: lesson.colorLight },
        locked && S.cardLocked,
        pressed && !locked && { opacity: 0.85 },
      ]}
    >
      {isRecommended && !compact && (
        <View style={[S.recoBadge, { backgroundColor: lesson.color }]}>
          <Text style={S.recoBadgeText}>Recommandé</Text>
        </View>
      )}

      <View style={S.cardRow}>
        <Text style={[S.cardEmoji, compact && { fontSize: 22 }]}>
          {locked ? '🔒' : lesson.emoji}
        </Text>
        <View style={{ flex: 1 }}>
          <View style={S.cardTitleRow}>
            <Text style={[S.cardTitle, locked && S.cardTitleMuted, compact && { fontSize: 14 }]} numberOfLines={1}>
              {lesson.title}
            </Text>
            {!locked && (
              <View style={[S.diffBadge, { backgroundColor: lesson.colorLight }]}>
                <Text style={[S.diffText, { color: lesson.color }]}>{DIFFICULTY_LABELS[lesson.difficulty]}</Text>
              </View>
            )}
            {locked && isLocked && (
              <View style={S.premiumPill}>
                <Text style={S.premiumPillText}>Bientôt</Text>
              </View>
            )}
          </View>
          <Text style={S.cardSubtitle} numberOfLines={1}>{lesson.subtitle}</Text>
          {!locked && !compact && (
            <View style={S.keyPoints}>
              {lesson.keyPoints.map((p, i) => (
                <Text key={i} style={S.keyPoint}>· {p}</Text>
              ))}
            </View>
          )}
          {!locked && (
            <View style={S.cardMeta}>
              <Text style={S.metaText}>~{lesson.durationMin} min</Text>
              {lesson.bottleCount > 0 && <Text style={S.metaText}>· {lesson.bottleCount} bouteilles</Text>}
            </View>
          )}
        </View>
        {isSelected && <Text style={[S.checkIcon, { color: lesson.color }]}>✓</Text>}
      </View>
    </Pressable>
  );
}

// ── Styles ─────────────────────────────────────────────────────────────────────
const C = { bg: '#FBF7F4', wine: '#8B0030', text: '#1A0008', muted: '#9E8A8F', border: '#E8D5DB', white: '#fff' };

const S = StyleSheet.create({
  container: { flex: 1, backgroundColor: C.bg },

  header: { flexDirection: 'row', alignItems: 'center', gap: 12, paddingHorizontal: 20, paddingBottom: 12 },
  title: { fontFamily: Fonts.display, fontSize: 26, color: C.text, lineHeight: 32 },
  subtitle: { fontFamily: Fonts.body, fontSize: 13, color: C.muted, marginTop: 4, lineHeight: 18 },

  scroll: { flex: 1 },
  scrollContent: { paddingHorizontal: 16, paddingTop: 4 },

  sectionLabel: { fontFamily: Fonts.bodySemi, fontSize: 11, color: C.muted, textTransform: 'uppercase', letterSpacing: 1, marginBottom: 8 },
  recommendedSection: { marginBottom: 16 },

  // Country group
  countryGroup: { marginBottom: 8 },
  countryHeader: {
    flexDirection: 'row', alignItems: 'center', gap: 10,
    backgroundColor: C.white, borderRadius: 14, padding: 14,
    borderWidth: 1, borderColor: C.border,
  },
  countryHeaderSelected: { borderColor: C.wine, borderWidth: 1.5 },
  countryFlag: { fontSize: 22 },
  countryLabel: { fontFamily: Fonts.bodyBold, fontSize: 15, color: C.text, flex: 1 },
  countryMeta: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  countryCount: { fontFamily: Fonts.body, fontSize: 12, color: C.muted },
  countryChevron: { fontSize: 11, color: C.muted },
  countryContent: { paddingLeft: 8, paddingTop: 4, gap: 6 },

  // Card
  card: {
    backgroundColor: C.white, borderRadius: 14, borderWidth: 1.5,
    borderColor: C.border, padding: 14, gap: 8,
  },
  cardCompact: { padding: 10, borderRadius: 12 },
  cardLocked: { opacity: 0.45 },
  cardRow: { flexDirection: 'row', alignItems: 'flex-start', gap: 10 },
  cardEmoji: { fontSize: 26, marginTop: 1 },
  cardTitleRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 6 },
  cardTitle: { fontFamily: Fonts.bodyBold, fontSize: 15, color: C.text, flex: 1 },
  cardTitleMuted: { color: C.muted },
  cardSubtitle: { fontFamily: Fonts.body, fontSize: 12, color: C.muted, marginTop: 1 },
  diffBadge: { borderRadius: 20, paddingHorizontal: 8, paddingVertical: 3 },
  diffText: { fontFamily: Fonts.bodySemi, fontSize: 10 },
  keyPoints: { marginTop: 4, gap: 2 },
  keyPoint: { fontFamily: Fonts.body, fontSize: 12, color: C.muted, lineHeight: 18 },
  cardMeta: { flexDirection: 'row', gap: 6, marginTop: 6, paddingTop: 6, borderTopWidth: 1, borderTopColor: C.border },
  metaText: { fontFamily: Fonts.body, fontSize: 11, color: C.muted },
  checkIcon: { fontFamily: Fonts.bodyBold, fontSize: 18, marginTop: 2 },
  premiumPill: { backgroundColor: '#C0A060', borderRadius: 8, paddingHorizontal: 6, paddingVertical: 2 },
  premiumPillText: { fontFamily: Fonts.bodyBold, fontSize: 9, color: '#fff' },

  recoBadge: { alignSelf: 'flex-start', paddingHorizontal: 10, paddingVertical: 3, borderRadius: 20, marginBottom: 4 },
  recoBadgeText: { fontFamily: Fonts.bodyBold, fontSize: 11, color: '#fff' },

  // Footer
  footer: {
    position: 'absolute', bottom: 0, left: 0, right: 0,
    backgroundColor: C.bg, paddingHorizontal: 16, paddingTop: 10,
    borderTopWidth: 1, borderTopColor: C.border, gap: 8,
  },
  selectedInfo: { flexDirection: 'row', alignItems: 'center', gap: 10, paddingHorizontal: 4 },
  selectedEmoji: { fontSize: 24 },
  selectedTitle: { fontFamily: Fonts.bodyBold, fontSize: 14, color: C.text },
  selectedSub: { fontFamily: Fonts.body, fontSize: 12, color: C.muted },
  startBtn: { backgroundColor: C.wine, borderRadius: 14, paddingVertical: 15, alignItems: 'center' },
  startBtnDisabled: { opacity: 0.45 },
  startBtnText: { fontFamily: Fonts.bodyBold, fontSize: 16, color: '#fff' },
});
