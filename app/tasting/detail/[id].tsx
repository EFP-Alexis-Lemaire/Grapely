import { useEffect, useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { Image } from 'expo-image';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Fonts } from '@/constants/fonts';
import { LESSONS } from '@/data/lessons';
import MarkdownText from '@/components/MarkdownText';
import {
  averageStars,
  deleteTastingSession,
  fetchTastingSession,
  tastingTitle,
  type TastingBottleRecord,
  type TastingSessionRecord,
} from '@/lib/tastingHistoryService';

const C = {
  bg: '#FBF7F4',
  card: '#FFFFFF',
  wine: '#8B0030',
  text: '#1A0008',
  muted: '#9E8A8F',
  border: '#E8D5DB',
  gold: '#C0A060',
  soft: '#FBF0F3',
  danger: '#C62828',
};

const COURSE_LABELS: Record<string, string> = {
  libre: 'Dégustation libre',
  manual: 'Ajout manuel',
};

function asText(value: unknown): string {
  return typeof value === 'string' ? value.trim() : '';
}

function asList(value: unknown): string[] {
  if (!Array.isArray(value)) return [];
  return value.map((v) => (typeof v === 'string' ? v.trim() : '')).filter(Boolean);
}

function formatDate(iso: string): string {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return '';
  const day = date.toLocaleDateString('fr-FR', {
    weekday: 'long', day: 'numeric', month: 'long', year: 'numeric',
  });
  const time = date.toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' });
  return `${day} · ${time}`;
}

function courseLabel(courseId: string): string {
  if (courseId === 'libre') return 'Dégustation libre';
  const lesson = LESSONS.find((l) => l.id === courseId);
  return lesson ? `Leçon · ${lesson.title}` : (COURSE_LABELS[courseId] ?? courseId);
}

function Stars({ value, size = 18 }: { value: number; size?: number }) {
  return (
    <Text style={{ fontSize: size, letterSpacing: 2, color: C.gold }}>
      {'★'.repeat(value)}
      <Text style={{ color: C.border }}>{'☆'.repeat(Math.max(0, 5 - value))}</Text>
    </Text>
  );
}

function Section({
  title,
  subtitle,
  children,
}: {
  title: string;
  subtitle?: string;
  children: React.ReactNode;
}) {
  return (
    <View style={S.section}>
      <View style={S.sectionHead}>
        <Text style={S.sectionTitle}>{title}</Text>
        {!!subtitle && <Text style={S.sectionSub}>{subtitle}</Text>}
      </View>
      {children}
    </View>
  );
}

function InfoRow({ label, value }: { label: string; value: string }) {
  if (!value) return null;
  return (
    <View style={S.infoRow}>
      <Text style={S.infoLabel}>{label}</Text>
      <Text style={S.infoValue}>{value}</Text>
    </View>
  );
}

function Chips({ label, items }: { label: string; items: string[] }) {
  if (items.length === 0) return null;
  return (
    <View style={S.chipsBlock}>
      <Text style={S.infoLabel}>{label}</Text>
      <View style={S.chipsRow}>
        {items.map((item) => (
          <View key={item} style={S.chip}>
            <Text style={S.chipText}>{item}</Text>
          </View>
        ))}
      </View>
    </View>
  );
}

function NoteBlock({ label, text }: { label: string; text: string }) {
  if (!text) return null;
  return (
    <View style={S.noteBlock}>
      <Text style={S.noteLabel}>{label}</Text>
      <Text style={S.paragraph}>{text}</Text>
    </View>
  );
}

function BottleDetail({ bottle, courseId }: { bottle: TastingBottleRecord; courseId: string }) {
  const analysis = bottle.ai_analysis ?? {};
  const aromas = asList(analysis.expected_aromas);
  const pairings = asList(analysis.food_pairings);
  const transcript = bottle.chat_transcript;
  const hasAnalysis = [
    analysis.detected_region,
    analysis.detected_appellation,
    analysis.detected_vintage,
    analysis.price_range,
    analysis.serving_temp,
    analysis.recommendation,
  ].some((v) => asText(v).length > 0) || aromas.length > 0 || pairings.length > 0;
  const hasStructuredNotes = [
    bottle.eye_notes, bottle.nose_notes, bottle.mouth_notes, bottle.overall_notes,
  ].some((v) => asText(v).length > 0);

  return (
    <View style={S.bottleDetail}>
      {/* ── Identité du vin ── */}
      <View style={S.hero}>
        {!!bottle.photo_url && (
          <Image source={{ uri: bottle.photo_url }} style={S.heroPhoto} contentFit="cover" />
        )}
        <View style={S.heroBody}>
          <Text style={S.courseLabel}>{courseLabel(courseId)}</Text>
          <Text style={S.wineName}>{bottle.wine_name ?? 'Vin sans nom'}</Text>
          <View style={S.ratingRow}>
            <Stars value={bottle.stars ?? 0} />
            <Text style={S.ratingValue}>
              {bottle.stars ? `${bottle.stars}/5` : 'Non noté'}
            </Text>
          </View>
          <Text style={S.date}>{formatDate(bottle.created_at)}</Text>
        </View>
      </View>

      {/* ── Commentaire complet ── */}
      <Section title="Ton commentaire">
        {asText(bottle.comment) ? (
          <Text style={S.comment}>{bottle.comment}</Text>
        ) : (
          <Text style={S.emptyText}>Aucun commentaire n'a été ajouté à cette dégustation.</Text>
        )}
      </Section>

      {/* ── Fiche du vin ── */}
      {hasAnalysis && (
        <Section title="La fiche du vin">
          <InfoRow label="Région" value={asText(analysis.detected_region)} />
          <InfoRow label="Appellation" value={asText(analysis.detected_appellation)} />
          <InfoRow label="Millésime" value={asText(analysis.detected_vintage)} />
          <InfoRow label="Gamme de prix" value={asText(analysis.price_range)} />
          <InfoRow label="Température" value={asText(analysis.serving_temp)} />
          <Chips label="Arômes attendus" items={aromas} />
          <Chips label="Accords mets & vins" items={pairings} />
          {!!asText(analysis.recommendation) && (
            <Text style={S.recommendation}>{analysis.recommendation}</Text>
          )}
        </Section>
      )}

      {/* ── Notes structurées ── */}
      {hasStructuredNotes && (
        <Section title="Tes notes de dégustation">
          <NoteBlock label="👁️ Œil" text={asText(bottle.eye_notes)} />
          <NoteBlock label="👃 Nez" text={asText(bottle.nose_notes)} />
          <NoteBlock label="👄 Bouche & finale" text={asText(bottle.mouth_notes)} />
          <NoteBlock label="📝 Notes générales" text={asText(bottle.overall_notes)} />
        </Section>
      )}

      {/* ── Conversation complète ── */}
      <Section
        title="La conversation avec Goutte"
        subtitle={transcript ? `${transcript.length} messages` : 'Version antérieure'}
      >
        {transcript ? (
          <View style={S.transcript}>
            {transcript.map((message, index) => (
              <View
                key={`${index}-${message.role}`}
                style={[S.bubbleRow, message.role === 'user' && S.bubbleRowUser]}
              >
                {message.role === 'goutte' && (
                  <View style={S.goutteAvatar}>
                    <Text style={S.goutteAvatarText}>G</Text>
                  </View>
                )}
                <View style={[S.bubble, message.role === 'user' ? S.bubbleUser : S.bubbleGoutte]}>
                  {message.role === 'goutte' ? (
                    <MarkdownText>{message.text}</MarkdownText>
                  ) : (
                    <Text style={S.bubbleUserText}>{message.text}</Text>
                  )}
                </View>
              </View>
            ))}
          </View>
        ) : (
          <View style={S.fallback}>
            <Text style={S.fallbackText}>
              La conversation complète n'a pas été enregistrée pour cette ancienne dégustation.
              Voici les éléments encore disponibles.
            </Text>
            {asText(bottle.overall_notes) && (
              <View style={S.noteBlock}>
                <Text style={S.noteLabel}>Tes notes</Text>
                <Text style={S.paragraph}>{bottle.overall_notes}</Text>
              </View>
            )}
            {asText(bottle.ai_feedback) && (
              <View style={S.noteBlock}>
                <Text style={S.noteLabel}>Dernière réponse de Goutte</Text>
                <MarkdownText>{bottle.ai_feedback ?? ''}</MarkdownText>
              </View>
            )}
            {!asText(bottle.overall_notes) && !asText(bottle.ai_feedback) && (
              <Text style={S.emptyText}>
                Seule la note et le commentaire ont été conservés.
              </Text>
            )}
          </View>
        )}
      </Section>
    </View>
  );
}

export default function TastingDetailScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const [session, setSession] = useState<TastingSessionRecord | null>(null);
  const [loading, setLoading] = useState(true);
  const [deleting, setDeleting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      if (!id) {
        setError('Dégustation introuvable.');
        setLoading(false);
        return;
      }
      try {
        const data = await fetchTastingSession(String(id));
        if (cancelled) return;
        if (data) setSession(data);
        else setError('Dégustation introuvable.');
      } catch (e: any) {
        if (!cancelled) setError(e?.message ?? 'Impossible de charger la dégustation.');
      } finally {
        if (!cancelled) setLoading(false);
      }
    })();
    return () => { cancelled = true; };
  }, [id]);

  const goBack = () => {
    if (router.canGoBack()) router.back();
    else router.replace('/(tabs)/profile?view=degustations' as any);
  };

  function confirmDelete() {
    if (deleting || !session) return;
    Alert.alert(
      'Supprimer cette dégustation ?',
      'Le commentaire, les notes et la conversation avec Goutte seront définitivement effacés. Le post partagé dans le feed sera aussi retiré.',
      [
        { text: 'Annuler', style: 'cancel' },
        {
          text: 'Supprimer',
          style: 'destructive',
          onPress: async () => {
            setDeleting(true);
            try {
              await deleteTastingSession(session.id);
              if (router.canGoBack()) router.back();
              else router.replace('/(tabs)/profile?view=degustations' as any);
            } catch (e: any) {
              Alert.alert('Erreur', e?.message ?? 'Impossible de supprimer cette dégustation.');
            } finally {
              setDeleting(false);
            }
          },
        },
      ]
    );
  }

  if (loading) {
    return (
      <View style={[S.center, { paddingTop: insets.top }]}>
        <ActivityIndicator color={C.wine} size="large" />
        <Text style={S.loadingText}>Chargement de ta dégustation…</Text>
      </View>
    );
  }

  if (error || !session) {
    return (
      <View style={[S.center, { paddingTop: insets.top }]}>
        <Text style={S.errorTitle}>Dégustation introuvable</Text>
        <Text style={S.emptyText}>{error ?? 'Cette dégustation n’existe plus.'}</Text>
        <Pressable style={S.backHomeBtn} onPress={goBack}>
          <Text style={S.backHomeBtnText}>Retour à l’historique</Text>
        </Pressable>
      </View>
    );
  }

  const title = tastingTitle(session);
  const avg = averageStars(session);
  const retasteWine = session.bottles.find((b) => !!b.wine_name)?.wine_name;

  return (
    <View style={S.container}>
      <ScrollView
        contentContainerStyle={[S.content, { paddingTop: insets.top + 12, paddingBottom: insets.bottom + 40 }]}
        showsVerticalScrollIndicator={false}
      >
        {/* ── Header ── */}
        <View style={S.header}>
          <Pressable style={S.backBtn} onPress={goBack} hitSlop={8}>
            <Text style={S.backBtnText}>←</Text>
          </Pressable>
          <View style={{ flex: 1 }}>
            <Text style={S.headerTitle} numberOfLines={1}>{title}</Text>
            <Text style={S.headerSub} numberOfLines={1}>
              {courseLabel(session.course_id)} · {formatDate(session.created_at)}
            </Text>
          </View>
          {avg > 0 && (
            <View style={S.headerRating}>
              <Stars value={avg} size={13} />
              <Text style={S.headerRatingText}>{avg}/5</Text>
            </View>
          )}
        </View>

        {session.bottles.length === 0 && (
          <View style={S.section}>
            <Text style={S.emptyText}>Aucune bouteille n’a été enregistrée pour cette dégustation.</Text>
          </View>
        )}

        {session.bottles.map((bottle, index) => (
          <View key={bottle.id}>
            {index > 0 && <View style={S.bottleSeparator} />}
            <BottleDetail bottle={bottle} courseId={session.course_id} />
          </View>
        ))}

        {!!retasteWine && (
          <Pressable
            style={S.retasteBtn}
            onPress={() => router.push(`/tasting/libre?wine=${encodeURIComponent(retasteWine)}` as any)}
          >
            <Text style={S.retasteText}>Déguster à nouveau ce vin</Text>
            <Text style={S.retasteArrow}>→</Text>
          </Pressable>
        )}

        <Pressable
          style={[S.deleteBtn, deleting && { opacity: 0.6 }]}
          onPress={confirmDelete}
          disabled={deleting}
        >
          {deleting
            ? <ActivityIndicator color={C.danger} size="small" />
            : <Text style={S.deleteBtnText}>Supprimer cette dégustation</Text>}
        </Pressable>
      </ScrollView>
    </View>
  );
}

const S = StyleSheet.create({
  container: { flex: 1, backgroundColor: C.bg },
  content: { paddingHorizontal: 20, gap: 14 },
  center: {
    flex: 1, backgroundColor: C.bg, alignItems: 'center', justifyContent: 'center',
    gap: 12, padding: 28,
  },
  loadingText: { fontFamily: Fonts.body, fontSize: 13, color: C.muted },
  errorTitle: { fontFamily: Fonts.display, fontSize: 24, color: C.text, textAlign: 'center' },
  backHomeBtn: {
    marginTop: 6, backgroundColor: C.wine, borderRadius: 14,
    paddingHorizontal: 20, paddingVertical: 12,
  },
  backHomeBtnText: { fontFamily: Fonts.bodyBold, fontSize: 14, color: '#fff' },

  header: { flexDirection: 'row', alignItems: 'center', gap: 10, marginBottom: 4 },
  backBtn: {
    width: 38, height: 38, borderRadius: 19, backgroundColor: '#fff',
    borderWidth: 1.5, borderColor: C.border, alignItems: 'center', justifyContent: 'center',
  },
  backBtnText: { fontFamily: Fonts.bodyBold, fontSize: 18, color: C.wine },
  headerTitle: { fontFamily: Fonts.display, fontSize: 22, color: C.text },
  headerSub: { fontFamily: Fonts.body, fontSize: 12, color: C.muted, marginTop: 1 },
  headerRating: { alignItems: 'flex-end', gap: 2 },
  headerRatingText: { fontFamily: Fonts.bodyBold, fontSize: 11, color: C.gold },

  hero: {
    backgroundColor: C.card, borderRadius: 18, borderWidth: 1.5, borderColor: C.border,
    overflow: 'hidden',
  },
  heroPhoto: { width: '100%', height: 190, backgroundColor: '#F0E4E8' },
  heroBody: { padding: 16, gap: 6 },
  courseLabel: {
    fontFamily: Fonts.bodyBold, fontSize: 11, color: C.wine,
    textTransform: 'uppercase', letterSpacing: 0.6,
  },
  wineName: { fontFamily: Fonts.display, fontSize: 24, color: C.text, lineHeight: 30 },
  ratingRow: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  ratingValue: { fontFamily: Fonts.bodyBold, fontSize: 12, color: C.gold },
  date: { fontFamily: Fonts.body, fontSize: 12, color: C.muted },

  bottleDetail: { gap: 12 },
  bottleSeparator: { height: 1, backgroundColor: C.border, marginVertical: 10 },

  section: {
    backgroundColor: C.card, borderRadius: 18, borderWidth: 1.5, borderColor: C.border,
    padding: 16, gap: 10,
  },
  sectionHead: { gap: 2 },
  sectionTitle: { fontFamily: Fonts.bodyBold, fontSize: 16, color: C.text },
  sectionSub: { fontFamily: Fonts.body, fontSize: 11, color: C.muted },

  comment: {
    fontFamily: Fonts.body, fontSize: 15, lineHeight: 23, color: C.text,
    backgroundColor: C.soft, borderRadius: 12, padding: 12,
  },
  paragraph: { fontFamily: Fonts.body, fontSize: 14, lineHeight: 21, color: C.text },
  emptyText: { fontFamily: Fonts.body, fontSize: 13, color: C.muted, lineHeight: 20, textAlign: 'center' },

  infoRow: {
    flexDirection: 'row', justifyContent: 'space-between', gap: 12,
    borderBottomWidth: 1, borderBottomColor: '#F4E9ED', paddingBottom: 8,
  },
  infoLabel: { fontFamily: Fonts.bodySemi, fontSize: 12, color: C.muted },
  infoValue: { fontFamily: Fonts.bodySemi, fontSize: 13, color: C.text, flexShrink: 1, textAlign: 'right' },
  chipsBlock: { gap: 6 },
  chipsRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 6 },
  chip: {
    backgroundColor: C.soft, borderRadius: 20, paddingHorizontal: 10, paddingVertical: 6,
    borderWidth: 1, borderColor: C.border,
  },
  chipText: { fontFamily: Fonts.bodySemi, fontSize: 12, color: C.text },
  recommendation: {
    fontFamily: Fonts.body, fontSize: 13, fontStyle: 'italic', color: C.wine,
    lineHeight: 20, marginTop: 2,
  },

  noteBlock: { gap: 3 },
  noteLabel: { fontFamily: Fonts.bodyBold, fontSize: 12, color: C.wine },

  transcript: { gap: 10, marginTop: 2 },
  bubbleRow: { flexDirection: 'row', alignItems: 'flex-start', gap: 8 },
  bubbleRowUser: { justifyContent: 'flex-end' },
  goutteAvatar: {
    width: 28, height: 28, borderRadius: 14, backgroundColor: C.wine,
    alignItems: 'center', justifyContent: 'center', marginTop: 2,
  },
  goutteAvatarText: { fontFamily: Fonts.bodyBold, fontSize: 12, color: '#fff' },
  bubble: { maxWidth: '84%', borderRadius: 16, paddingHorizontal: 12, paddingVertical: 9 },
  bubbleGoutte: {
    backgroundColor: C.soft, borderTopLeftRadius: 4,
    borderWidth: 1, borderColor: C.border,
  },
  bubbleUser: { backgroundColor: C.wine, borderTopRightRadius: 4 },
  bubbleUserText: { fontFamily: Fonts.body, fontSize: 14, lineHeight: 20, color: '#fff' },

  fallback: { gap: 10 },
  fallbackText: {
    fontFamily: Fonts.body, fontSize: 12, color: C.muted, lineHeight: 18,
    backgroundColor: '#FBF7F4', borderRadius: 10, padding: 10,
  },

  retasteBtn: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8,
    backgroundColor: C.text, borderRadius: 16, paddingVertical: 15, marginTop: 4,
  },
  retasteText: { fontFamily: Fonts.bodyBold, fontSize: 14, color: '#fff' },
  retasteArrow: { fontFamily: Fonts.bodyBold, fontSize: 15, color: '#fff' },

  deleteBtn: {
    borderRadius: 14, paddingVertical: 13, alignItems: 'center',
    backgroundColor: '#FFF5F5', borderWidth: 1.5, borderColor: '#F3C9C9',
  },
  deleteBtnText: { fontFamily: Fonts.bodyBold, fontSize: 13, color: C.danger },
});
