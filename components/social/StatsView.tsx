import { useEffect, useState } from 'react';
import {
  ActivityIndicator, StyleSheet, Text, View,
} from 'react-native';
import { supabase } from '@/lib/supabase';
import { Fonts } from '@/constants/fonts';
import Mascot from '@/components/Mascot';
import { ChartIcon, GlassIcon } from '@/components/UiIcons';

// ── Page statistiques dégustateur ───────────────────────────────────────────
// Tout est calculé depuis tasting_bottles + profiles (aucune table en plus).
// Arômes détectés par lexique français sur les notes de dégustation.

// ── Lexique d'arômes (sans accents, comparé après normalisation) ────────────

const AROMA_FAMILIES: { label: string; keywords: string[] }[] = [
  { label: 'Fruits rouges', keywords: ['fraise', 'framboise', 'cerise', 'cassis', 'mure', 'mur', 'groseille', 'prune', 'fruits rouges'] },
  { label: 'Fruits noirs', keywords: ['cassis', 'mure', 'myrtille', 'fruits noirs'] },
  { label: 'Agrumes & fruits frais', keywords: ['citron', 'pamplemousse', 'agrum', 'pomme', 'poire', 'peche', 'abricot'] },
  { label: 'Fruits exotiques', keywords: ['ananas', 'mangue', 'passion', 'litchi', 'exotique'] },
  { label: 'Fleurs', keywords: ['rose', 'violette', 'fleur', 'floral', 'jasmin', 'tilleul', 'aubepine'] },
  { label: 'Épices', keywords: ['poivre', 'cannelle', 'girofle', 'vanille', 'reglisse', 'epic'] },
  { label: 'Boisé & torréfaction', keywords: ['bois', 'chene', 'toast', 'fume', 'cafe', 'chocolat', 'cuir', 'tabac'] },
  { label: 'Minéral', keywords: ['mineral', 'pierre', 'silex', 'craie', 'salin', 'iode'] },
  { label: 'Végétal', keywords: ['herb', 'vegetal', 'poivron', 'eucalyptus', 'menthe', 'foin'] },
];

const COLOR_META: Record<string, { label: string; color: string }> = {
  rouge: { label: 'Rouge', color: '#8B0030' },
  blanc: { label: 'Blanc', color: '#C0A060' },
  'rosé': { label: 'Rosé', color: '#E8A0A0' },
  rose: { label: 'Rosé', color: '#E8A0A0' },
  bulles: { label: 'Bulles', color: '#7FA8C9' },
  autre: { label: 'Autre', color: '#9E8A8F' },
};

function normalize(s: string): string {
  return s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');
}

interface BottleRow {
  wine_color: string | null;
  wine_region: string | null;
  stars: number | null;
  quantity: number | null;
  wine_name: string | null;
  eye_notes: string | null;
  nose_notes: string | null;
  mouth_notes: string | null;
  overall_notes: string | null;
  ai_feedback: string | null;
  tasting_sessions: { course_id: string; status: string } | null;
}

interface Props {
  userId: string;
  username: string;
  levelLabel: string;
  xp: number;
  lessonsCount: number;
  examsPassed: number;
}

export default function StatsView({ userId, username, levelLabel, xp, lessonsCount, examsPassed }: Props) {
  const [loading, setLoading] = useState(true);
  const [rows, setRows] = useState<BottleRow[]>([]);

  useEffect(() => {
    (async () => {
      try {
        const { data } = await supabase
          .from('tasting_bottles')
          .select('wine_color, wine_region, stars, quantity, wine_name, eye_notes, nose_notes, mouth_notes, overall_notes, ai_feedback, tasting_sessions!inner(course_id, status, user_id)')
          .eq('tasting_sessions.user_id', userId);
        setRows(((data ?? []) as any[]) as BottleRow[]);
      } catch (e) {
        console.error('loadStats:', e);
      } finally {
        setLoading(false);
      }
    })();
  }, [userId]);

  if (loading) {
    return (
      <View style={S.center}>
        <ActivityIndicator color="#8B0030" />
      </View>
    );
  }

  const cave = rows.filter((r) => r.tasting_sessions?.course_id === 'manual');
  const tasted = rows.filter((r) => r.tasting_sessions?.course_id !== 'manual');

  const stock = cave.reduce((s, r) => s + (r.quantity ?? 1), 0);
  const tastingsCount = tasted.length;
  const rated = tasted.filter((r) => r.stars != null);
  const avgStars = rated.length > 0
    ? rated.reduce((s, r) => s + (r.stars ?? 0), 0) / rated.length
    : 0;

  // Couleurs (dégustés)
  const colorCounts = new Map<string, number>();
  tasted.forEach((r) => {
    const key = (r.wine_color ?? 'autre').toLowerCase();
    colorCounts.set(key, (colorCounts.get(key) ?? 0) + 1);
  });
  const colorEntries = [...colorCounts.entries()].sort((a, b) => b[1] - a[1]);
  const topColor = colorEntries[0]?.[0] ?? null;

  // Régions (dégustés)
  const regionCounts = new Map<string, number>();
  tasted.forEach((r) => {
    const region = (r.wine_region ?? '').trim();
    if (region) regionCounts.set(region, (regionCounts.get(region) ?? 0) + 1);
  });
  const topRegions = [...regionCounts.entries()].sort((a, b) => b[1] - a[1]).slice(0, 5);
  const topRegion = topRegions[0]?.[0] ?? null;

  // Arômes (notes + feedback IA)
  const aromaCounts = new Map<string, number>();
  tasted.forEach((r) => {
    const text = normalize(
      [r.eye_notes, r.nose_notes, r.mouth_notes, r.overall_notes, r.ai_feedback]
        .filter(Boolean).join('\n')
    );
    if (!text.trim()) return;
    AROMA_FAMILIES.forEach((fam) => {
      const hits = fam.keywords.reduce((s, kw) => s + (text.includes(kw) ? 1 : 0), 0);
      if (hits > 0) aromaCounts.set(fam.label, (aromaCounts.get(fam.label) ?? 0) + hits);
    });
  });
  const topAromas = [...aromaCounts.entries()].sort((a, b) => b[1] - a[1]).slice(0, 6);

  // Titre dégustateur
  const colorTitle =
    topColor === 'rouge' ? 'Âme rouge' :
    topColor === 'blanc' ? 'Esprit blanc' :
    topColor === 'rosé' || topColor === 'rose' ? 'Cœur rosé' :
    topColor === 'bulles' ? 'Esprit festif' : null;

  const hasData = rows.length > 0;

  if (!hasData) {
    return (
      <View style={S.emptyState}>
        <Mascot size={72} mood="thinking" />
        <Text style={S.emptyTitle}>Pas encore de stats</Text>
        <Text style={S.emptyText}>
          Déguste des vins et remplis ta cave : tes couleurs, régions et arômes apparaîtront ici. 🍷
        </Text>
      </View>
    );
  }

  return (
    <View style={S.container}>
      {/* ── Carte dégustateur ── */}
      <View style={S.idCard}>
        <View style={S.idHeader}>
          <GlassIcon size={30} color="#C0A060" />
          <View style={{ flex: 1 }}>
            <Text style={S.idUsername}>@{username}</Text>
            <Text style={S.idLevel}>{levelLabel} · {xp} XP</Text>
          </View>
          <ChartIcon size={22} color="#C0A060" />
        </View>
        {(colorTitle || topRegion) && (
          <Text style={S.idTitle}>
            {[colorTitle, topRegion ? `cœur ${topRegion}` : null].filter(Boolean).join(' · ')}
          </Text>
        )}
        <View style={S.idStats}>
          <View style={S.idStat}>
            <Text style={S.idStatVal}>{stock}</Text>
            <Text style={S.idStatLabel}>en cave</Text>
          </View>
          <View style={S.idStat}>
            <Text style={S.idStatVal}>{tastingsCount}</Text>
            <Text style={S.idStatLabel}>dégustations</Text>
          </View>
          <View style={S.idStat}>
            <Text style={S.idStatVal}>{rated.length > 0 ? avgStars.toFixed(1) : '–'}</Text>
            <Text style={S.idStatLabel}>note moy.</Text>
          </View>
          <View style={S.idStat}>
            <Text style={S.idStatVal}>{regionCounts.size}</Text>
            <Text style={S.idStatLabel}>régions</Text>
          </View>
        </View>
      </View>

      {/* ── Couleurs ── */}
      {colorEntries.length > 0 && (
        <View style={S.card}>
          <Text style={S.cardTitle}>Tes couleurs</Text>
          {colorEntries.map(([key, count]) => {
            const meta = COLOR_META[key] ?? COLOR_META.autre;
            const pct = Math.round((count / Math.max(tastingsCount, 1)) * 100);
            return (
              <View key={key} style={S.barRow}>
                <Text style={S.barLabel}>{meta.label}</Text>
                <View style={S.barTrack}>
                  <View style={[S.barFill, { width: `${pct}%`, backgroundColor: meta.color }]} />
                </View>
                <Text style={S.barPct}>{pct}%</Text>
              </View>
            );
          })}
        </View>
      )}

      {/* ── Régions ── */}
      {topRegions.length > 0 && (
        <View style={S.card}>
          <Text style={S.cardTitle}>Régions de cœur</Text>
          {topRegions.map(([region, count]) => {
            const pct = Math.round((count / Math.max(tastingsCount, 1)) * 100);
            return (
              <View key={region} style={S.barRow}>
                <Text style={[S.barLabel, { flex: 1.4 }]} numberOfLines={1}>{region}</Text>
                <View style={S.barTrack}>
                  <View style={[S.barFill, { width: `${Math.max(pct, 6)}%`, backgroundColor: '#8B0030' }]} />
                </View>
                <Text style={S.barPct}>{count}</Text>
              </View>
            );
          })}
        </View>
      )}

      {/* ── Arômes ── */}
      {topAromas.length > 0 && (
        <View style={S.card}>
          <Text style={S.cardTitle}>Arômes signatures</Text>
          <Text style={S.cardSub}>Détectés dans tes notes de dégustation</Text>
          <View style={S.chips}>
            {topAromas.map(([label, count], i) => (
              <View key={label} style={[S.chip, i === 0 && S.chipTop]}>
                <Text style={[S.chipText, i === 0 && S.chipTextTop]}>
                  {label} · {count}
                </Text>
              </View>
            ))}
          </View>
        </View>
      )}

      {/* ── Parcours ── */}
      <View style={S.card}>
        <Text style={S.cardTitle}>Parcours</Text>
        <View style={S.journeyRow}>
          <View style={S.journeyItem}>
            <Text style={S.journeyVal}>{lessonsCount}</Text>
            <Text style={S.journeyLabel}>Leçons</Text>
          </View>
          <View style={S.journeyItem}>
            <Text style={S.journeyVal}>{examsPassed}</Text>
            <Text style={S.journeyLabel}>Examens</Text>
          </View>
          <View style={S.journeyItem}>
            <Text style={S.journeyVal}>{xp}</Text>
            <Text style={S.journeyLabel}>XP</Text>
          </View>
        </View>
      </View>

    </View>
  );
}

const S = StyleSheet.create({
  container: { gap: 12 },
  center: { padding: 32, alignItems: 'center' },
  emptyState: {
    backgroundColor: '#fff', borderRadius: 16, borderWidth: 1,
    borderColor: '#E8D5DB', padding: 24, alignItems: 'center', gap: 8,
  },
  emptyTitle: { fontFamily: Fonts.display, fontSize: 20, color: '#1A0008' },
  emptyText: { fontFamily: Fonts.body, fontSize: 13, color: '#9E8A8F', textAlign: 'center', lineHeight: 20 },

  // Carte dégustateur (sombre, sobre)
  idCard: {
    backgroundColor: '#1A0008', borderRadius: 18, padding: 18, gap: 12,
    shadowColor: '#000', shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.2, shadowRadius: 8, elevation: 4,
  },
  idHeader: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  idUsername: { fontFamily: Fonts.display, fontSize: 20, color: '#F5E6C8' },
  idLevel: { fontFamily: Fonts.bodySemi, fontSize: 12, color: '#A89070', marginTop: 2 },
  idTitle: { fontFamily: Fonts.bodyBold, fontSize: 14, color: '#C0A060' },
  idStats: { flexDirection: 'row', borderTopWidth: 1, borderTopColor: 'rgba(192,160,96,0.3)', paddingTop: 12 },
  idStat: { flex: 1, alignItems: 'center', gap: 2 },
  idStatVal: { fontFamily: Fonts.bodyBold, fontSize: 20, color: '#F5E6C8' },
  idStatLabel: { fontFamily: Fonts.body, fontSize: 10, color: '#A89070' },

  card: {
    backgroundColor: '#fff', borderRadius: 16, borderWidth: 1,
    borderColor: '#E8D5DB', padding: 16, gap: 10,
  },
  cardTitle: { fontFamily: Fonts.bodyBold, fontSize: 15, color: '#1A0008' },
  cardSub: { fontFamily: Fonts.body, fontSize: 11, color: '#9E8A8F', marginTop: -6 },
  barRow: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  barLabel: { fontFamily: Fonts.bodySemi, fontSize: 12, color: '#1A0008', flex: 1 },
  barTrack: { flex: 2, height: 8, backgroundColor: '#F0E4E8', borderRadius: 4, overflow: 'hidden' },
  barFill: { height: '100%', borderRadius: 4 },
  barPct: { fontFamily: Fonts.bodyBold, fontSize: 12, color: '#8B0030', width: 44, textAlign: 'right' },

  chips: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  chip: {
    borderWidth: 1, borderColor: '#E8D5DB', backgroundColor: '#FBF7F4',
    borderRadius: 20, paddingHorizontal: 12, paddingVertical: 7,
  },
  chipTop: { backgroundColor: '#8B0030', borderColor: '#8B0030' },
  chipText: { fontFamily: Fonts.bodySemi, fontSize: 12, color: '#1A0008' },
  chipTextTop: { color: '#fff' },

  journeyRow: { flexDirection: 'row' },
  journeyItem: { flex: 1, alignItems: 'center', gap: 2 },
  journeyVal: { fontFamily: Fonts.bodyBold, fontSize: 20, color: '#8B0030' },
  journeyLabel: { fontFamily: Fonts.body, fontSize: 11, color: '#9E8A8F' },

  shareBtn: {
    backgroundColor: '#8B0030', borderRadius: 14, paddingVertical: 15, alignItems: 'center',
  },
  shareBtnText: { fontFamily: Fonts.bodyBold, fontSize: 15, color: '#fff' },
  shareHint: { fontFamily: Fonts.body, fontSize: 11, color: '#9E8A8F', textAlign: 'center', marginTop: -4 },
});
