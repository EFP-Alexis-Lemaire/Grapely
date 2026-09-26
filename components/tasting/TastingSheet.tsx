import { useState } from 'react';
import {
  ActivityIndicator, Pressable, ScrollView, StyleSheet, Text,
  TextInput, View,
} from 'react-native';
import { Fonts } from '@/constants/fonts';
import type { TastingBottle } from '@/lib/tastingService';
import Mascot from '@/components/Mascot';

interface Props {
  bottle: TastingBottle;
  courseId: string;
  onUpdate: (updates: Partial<TastingBottle>) => void;
  onGetFeedback: () => Promise<void>;
  loadingFeedback: boolean;
  color: string;
}

export default function TastingSheet({
  bottle, courseId, onUpdate, onGetFeedback, loadingFeedback, color,
}: Props) {
  const [activeSection, setActiveSection] = useState<'eye' | 'nose' | 'mouth' | 'overall'>('eye');
  const [showReveal, setShowReveal] = useState(false);

  const analysis = bottle.aiAnalysis;
  const hasDegusted = !!(bottle.eyeNotes || bottle.noseNotes || bottle.mouthNotes);

  const sections = [
    { key: 'eye',     emoji: '👁️', label: 'Œil',    field: 'eyeNotes',     placeholder: 'Couleur, intensité, reflets, larmes...\nEx : rouge rubis, brillant, larmes épaisses' },
    { key: 'nose',    emoji: '👃', label: 'Nez',    field: 'noseNotes',    placeholder: 'Premiers arômes, après agitation...\nEx : cerise noire, sous-bois, légère vanille' },
    { key: 'mouth',   emoji: '👄', label: 'Bouche', field: 'mouthNotes',   placeholder: 'Acidité, tanins, corps, finale...\nEx : tanins fins, belle acidité, longue finale fruitée' },
    { key: 'overall', emoji: '💬', label: 'Global', field: 'overallNotes', placeholder: 'Ton impression générale...' },
  ] as const;

  return (
    <View style={styles.container}>
      {/* Guide dégustation */}
      <View style={styles.guideBox}>
        <Text style={styles.guideTitle}>🙈 Dégustation à l'aveugle</Text>
        <Text style={styles.guideText}>
          Note tes impressions honnêtement. L'IA comparera ensuite avec les arômes réels du vin.
        </Text>
      </View>

      {/* Onglets */}
      <View style={styles.tabs}>
        {sections.map((s) => (
          <Pressable
            key={s.key}
            style={[styles.tab, activeSection === s.key && { borderBottomColor: color, borderBottomWidth: 2 }]}
            onPress={() => setActiveSection(s.key)}
          >
            <Text style={styles.tabEmoji}>{s.emoji}</Text>
            <Text style={[styles.tabLabel, activeSection === s.key && { color }]}>{s.label}</Text>
            {(bottle as any)[s.field] && <View style={[styles.tabDot, { backgroundColor: color }]} />}
          </Pressable>
        ))}
      </View>

      {/* Zone de saisie */}
      {sections.map((s) => s.key === activeSection && (
        <TextInput
          key={s.key}
          style={styles.input}
          placeholder={s.placeholder}
          placeholderTextColor="#C8B4BB"
          multiline
          numberOfLines={4}
          value={(bottle as any)[s.field] ?? ''}
          onChangeText={(v) => onUpdate({ [s.field]: v })}
          textAlignVertical="top"
        />
      ))}

      {/* Bouton analyse IA */}
      {!bottle.aiFeedback ? (
        <Pressable
          style={[
            styles.getFeedbackBtn,
            { backgroundColor: hasDegusted ? color : '#E8D5DB' },
          ]}
          onPress={onGetFeedback}
          disabled={loadingFeedback || !hasDegusted}
        >
          {loadingFeedback ? (
            <ActivityIndicator color="#fff" />
          ) : (
            <>
              <Mascot size={26} mood="thinking" />
              <Text style={[styles.getFeedbackText, { color: hasDegusted ? '#fff' : '#9E8A8F' }]}>
                {hasDegusted ? 'Analyser avec Goutte 🍷' : 'Note d\'abord tes impressions'}
              </Text>
            </>
          )}
        </Pressable>
      ) : (
        <View style={styles.feedbackCard}>
          <View style={styles.feedbackHeader}>
            <Mascot size={36} mood="happy" />
            <Text style={styles.feedbackTitle}>Goutte a analysé ta dégustation</Text>
          </View>
          <Text style={styles.feedbackText}>{bottle.aiFeedback}</Text>

          {/* Révélation des arômes réels */}
          {analysis && analysis.expected_aromas.length > 0 && (
            <View style={styles.revealSection}>
              {!showReveal ? (
                <Pressable
                  style={[styles.revealBtn, { borderColor: color }]}
                  onPress={() => setShowReveal(true)}
                >
                  <Text style={[styles.revealBtnText, { color }]}>
                    🎭 Révéler les arômes réels du vin
                  </Text>
                </Pressable>
              ) : (
                <View style={styles.revealContent}>
                  <Text style={styles.revealTitle}>🍷 Les arômes réels</Text>
                  <Text style={styles.revealSubtitle}>{analysis.wine_name}</Text>
                  <View style={styles.aromasRow}>
                    {analysis.expected_aromas.map((a, i) => (
                      <View key={i} style={[styles.aromaTag, { backgroundColor: color + '15', borderColor: color + '40' }]}>
                        <Text style={[styles.aromaTagText, { color }]}>{a}</Text>
                      </View>
                    ))}
                  </View>
                </View>
              )}
            </View>
          )}

          {/* Accords mets-vins */}
          {analysis?.food_pairings && analysis.food_pairings.length > 0 && (
            <View style={styles.pairingsSection}>
              <Text style={styles.pairingsTitle}>🍽️ Accords mets-vins</Text>
              <View style={styles.pairingsRow}>
                {analysis.food_pairings.map((p, i) => (
                  <View key={i} style={styles.pairingTag}>
                    <Text style={styles.pairingTagText}>{p}</Text>
                  </View>
                ))}
              </View>
            </View>
          )}

          <Pressable
            style={[styles.refreshBtn, { borderColor: color }]}
            onPress={onGetFeedback}
            disabled={loadingFeedback}
          >
            {loadingFeedback
              ? <ActivityIndicator color={color} size="small" />
              : <Text style={[styles.refreshBtnText, { color }]}>🔄 Nouvelle analyse</Text>
            }
          </Pressable>
        </View>
      )}

      {/* Note étoiles */}
      <View style={styles.starsSection}>
        <Text style={styles.starsTitle}>Ton avis</Text>
        <View style={styles.starsRow}>
          {[1, 2, 3, 4, 5].map((s) => (
            <Pressable key={s} onPress={() => onUpdate({ stars: s })} hitSlop={8}>
              <Text style={[styles.star, (bottle.stars ?? 0) >= s && { opacity: 1 }]}>
                {(bottle.stars ?? 0) >= s ? '⭐' : '☆'}
              </Text>
            </Pressable>
          ))}
        </View>

        <Pressable
          style={[
            styles.buyAgainBtn,
            bottle.buyAgain === true  && styles.buyAgainYes,
            bottle.buyAgain === false && styles.buyAgainNo,
          ]}
          onPress={() => onUpdate({ buyAgain: bottle.buyAgain === undefined ? true : bottle.buyAgain ? false : undefined })}
        >
          <Text style={[
            styles.buyAgainText,
            bottle.buyAgain === true  && { color: '#1B5E20' },
            bottle.buyAgain === false && { color: '#B71C1C' },
          ]}>
            {bottle.buyAgain === true ? '✓ Je le rachèterais !'
              : bottle.buyAgain === false ? '✗ Pas convaincu'
              : '🛒 Le rachèterais-tu ?'}
          </Text>
        </Pressable>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { gap: 14 },

  guideBox: {
    backgroundColor: '#FFF8E1', borderRadius: 10, padding: 10,
    borderWidth: 1, borderColor: '#FFD180', gap: 4,
  },
  guideTitle: { fontFamily: Fonts.bodyBold, fontSize: 13, color: '#7A6000' },
  guideText: { fontFamily: Fonts.body, fontSize: 12, color: '#7A6000', lineHeight: 17 },

  tabs: { flexDirection: 'row', borderBottomWidth: 1, borderBottomColor: '#E8D5DB' },
  tab: {
    flex: 1, alignItems: 'center', paddingVertical: 10, gap: 2,
    borderBottomWidth: 2, borderBottomColor: 'transparent', position: 'relative',
  },
  tabEmoji: { fontSize: 16 },
  tabLabel: { fontFamily: Fonts.body, fontSize: 11, color: '#9E8A8F' },
  tabDot: { width: 6, height: 6, borderRadius: 3, position: 'absolute', top: 6, right: 6 },

  input: {
    backgroundColor: '#fff', borderRadius: 12, borderWidth: 1.5, borderColor: '#E8D5DB',
    padding: 14, fontFamily: Fonts.body, fontSize: 14, color: '#1A0008',
    minHeight: 100, lineHeight: 21,
  },

  getFeedbackBtn: {
    borderRadius: 14, paddingVertical: 14, alignItems: 'center',
    flexDirection: 'row', justifyContent: 'center', gap: 8,
  },
  getFeedbackText: { fontFamily: Fonts.bodyBold, fontSize: 15 },

  feedbackCard: {
    backgroundColor: '#FBF0F3', borderRadius: 14, borderWidth: 1,
    borderColor: '#E8D5DB', padding: 14, gap: 12,
  },
  feedbackHeader: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  feedbackTitle: { fontFamily: Fonts.bodyBold, fontSize: 14, color: '#8B0030', flex: 1 },
  feedbackText: { fontFamily: Fonts.body, fontSize: 14, color: '#1A0008', lineHeight: 21 },

  revealSection: {},
  revealBtn: {
    borderRadius: 10, paddingVertical: 10, alignItems: 'center',
    borderWidth: 1.5, backgroundColor: 'transparent',
  },
  revealBtnText: { fontFamily: Fonts.bodyBold, fontSize: 14 },
  revealContent: { gap: 8 },
  revealTitle: { fontFamily: Fonts.bodyBold, fontSize: 13, color: '#1A0008' },
  revealSubtitle: { fontFamily: Fonts.body, fontSize: 12, color: '#9E8A8F' },
  aromasRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 6 },
  aromaTag: {
    borderRadius: 20, borderWidth: 1, paddingHorizontal: 10, paddingVertical: 4,
  },
  aromaTagText: { fontFamily: Fonts.bodySemi, fontSize: 12 },

  pairingsSection: { gap: 8 },
  pairingsTitle: { fontFamily: Fonts.bodyBold, fontSize: 13, color: '#1A0008' },
  pairingsRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 6 },
  pairingTag: {
    backgroundColor: '#F0EDE8', borderRadius: 20, paddingHorizontal: 10, paddingVertical: 4,
  },
  pairingTagText: { fontFamily: Fonts.bodySemi, fontSize: 12, color: '#1A0008' },

  refreshBtn: {
    borderRadius: 10, paddingVertical: 8, alignItems: 'center', borderWidth: 1.5,
  },
  refreshBtnText: { fontFamily: Fonts.bodySemi, fontSize: 13 },

  starsSection: { gap: 8 },
  starsTitle: { fontFamily: Fonts.bodySemi, fontSize: 14, color: '#1A0008' },
  starsRow: { flexDirection: 'row', gap: 6 },
  star: { fontSize: 28, opacity: 0.25 },

  buyAgainBtn: {
    borderRadius: 12, paddingVertical: 12, alignItems: 'center',
    backgroundColor: '#fff', borderWidth: 1.5, borderColor: '#E8D5DB',
  },
  buyAgainYes: { backgroundColor: '#F1F8E9', borderColor: '#2E7D32' },
  buyAgainNo:  { backgroundColor: '#FFEBEE', borderColor: '#C62828' },
  buyAgainText: { fontFamily: Fonts.bodySemi, fontSize: 14, color: '#9E8A8F' },
});
