import { useState } from 'react';
import {
  ActivityIndicator, Alert, Image, Pressable, StyleSheet,
  Text, TextInput, View,
} from 'react-native';
import * as ImagePicker from 'expo-image-picker';
import { Fonts } from '@/constants/fonts';
import type { BottleAnalysis } from '@/lib/tastingService';

interface Props {
  position: number;
  courseId: string;
  analysis: BottleAnalysis | null;
  photoUri: string | null;
  onPhotoAnalyzed: (base64: string, uri: string, analysis: BottleAnalysis) => void;
  onNameSubmitted: (name: string, analysis: BottleAnalysis) => void;
  onRetake: () => void;
  color: string;
}

export default function BottlePhoto({
  position, courseId, analysis, photoUri,
  onPhotoAnalyzed, onNameSubmitted, onRetake, color,
}: Props) {
  const [loading, setLoading] = useState(false);
  const [mode, setMode] = useState<'choice' | 'name'>('choice');
  const [wineName, setWineName] = useState('');

  async function analyzeWithService(base64: string, uri: string) {
    setLoading(true);
    try {
      const { analyzeBottlePhoto } = await import('@/lib/tastingService');
      const a = await analyzeBottlePhoto(base64, courseId);
      onPhotoAnalyzed(base64, uri, a);
    } catch (err: any) {
      console.error('analyzeBottlePhoto error:', err);
      Alert.alert('Erreur', err?.message ?? 'Analyse impossible.');
    } finally {
      setLoading(false);
    }
  }

  async function analyzeByName() {
    if (!wineName.trim()) return;
    setLoading(true);
    try {
      const { analyzeBottleByName } = await import('@/lib/tastingService');
      const a = await analyzeBottleByName(wineName.trim(), courseId);
      onNameSubmitted(wineName.trim(), a);
    } catch (err: any) {
      Alert.alert('Erreur', err?.message ?? 'Analyse impossible.');
    } finally {
      setLoading(false);
    }
  }

  async function pickPhoto() {
    const { status } = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (status !== 'granted') {
      Alert.alert('Permission requise', "Autorise l'accès à ta galerie.");
      return;
    }
    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ['images'], allowsEditing: true, quality: 0.7, base64: true,
    });
    if (result.canceled || !result.assets[0]?.base64) return;
    await analyzeWithService(result.assets[0].base64, result.assets[0].uri);
  }

  async function takePhoto() {
    const { status } = await ImagePicker.requestCameraPermissionsAsync();
    if (status !== 'granted') {
      Alert.alert('Permission requise', "Autorise l'accès à la caméra.");
      return;
    }
    const result = await ImagePicker.launchCameraAsync({
      allowsEditing: true, quality: 0.7, base64: true,
    });
    if (result.canceled || !result.assets[0]?.base64) return;
    await analyzeWithService(result.assets[0].base64, result.assets[0].uri);
  }

  // ── Analyse en cours ──────────────────────────────────────────────────────
  if (loading) {
    return (
      <View style={styles.loadingBox}>
        <ActivityIndicator color={color} size="large" />
        <Text style={[styles.loadingText, { color }]}>
          Goutte analyse ta bouteille...
        </Text>
      </View>
    );
  }

  // ── Résultat affiché ──────────────────────────────────────────────────────
  if (analysis) {
    return (
      <AnalysisResult
        analysis={analysis}
        photoUri={photoUri}
        color={color}
        onRetake={onRetake}
      />
    );
  }

  // ── Saisie du nom ─────────────────────────────────────────────────────────
  if (mode === 'name') {
    return (
      <View style={styles.nameContainer}>
        <Text style={styles.nameTitle}>Quel vin as-tu choisi ?</Text>
        <Text style={styles.nameSub}>
          Tape le nom de ta bouteille — Goutte l'identifie et prépare ta dégustation.
        </Text>
        <TextInput
          style={styles.nameInput}
          placeholder="Ex: Chablis Drouhin-Vaudon 2022"
          placeholderTextColor="#C8B4BB"
          value={wineName}
          onChangeText={setWineName}
          autoFocus
          returnKeyType="done"
          onSubmitEditing={analyzeByName}
        />
        <View style={styles.nameActions}>
          <Pressable style={styles.nameBackBtn} onPress={() => setMode('choice')}>
            <Text style={styles.nameBackText}>← Retour</Text>
          </Pressable>
          <Pressable
            style={[styles.nameConfirmBtn, { backgroundColor: color }, !wineName.trim() && { opacity: 0.4 }]}
            onPress={analyzeByName}
            disabled={!wineName.trim()}
          >
            <Text style={styles.nameConfirmText}>Analyser →</Text>
          </Pressable>
        </View>
      </View>
    );
  }

  // ── Choix initial ─────────────────────────────────────────────────────────
  return (
    <View style={styles.choiceContainer}>
      <Text style={styles.choiceHint}>
        📸 Prends en photo l'étiquette ou saisis le nom pour que Goutte identifie ton vin.
      </Text>

      {/* Photo */}
      {photoUri && (
        <Image source={{ uri: photoUri }} style={styles.previewPhoto} />
      )}

      <View style={styles.actions}>
        <Pressable style={[styles.btn, { backgroundColor: color }]} onPress={takePhoto}>
          <Text style={styles.btnText}>📷 Photo de l'étiquette</Text>
        </Pressable>
        <Pressable style={styles.btnSecondary} onPress={pickPhoto}>
          <Text style={styles.btnSecondaryText}>🖼️ Depuis la galerie</Text>
        </Pressable>
        <View style={styles.orRow}>
          <View style={styles.orLine} /><Text style={styles.orText}>ou</Text><View style={styles.orLine} />
        </View>
        <Pressable style={styles.btnSecondary} onPress={() => setMode('name')}>
          <Text style={styles.btnSecondaryText}>✏️ Saisir le nom du vin</Text>
        </Pressable>
      </View>
    </View>
  );
}

// ── Résultat de l'analyse ─────────────────────────────────────────────────────
// On cache le nom complet, les arômes et les accords — révélés après dégustation

function AnalysisResult({
  analysis, photoUri, color, onRetake,
}: {
  analysis: BottleAnalysis; photoUri: string | null; color: string; onRetake: () => void;
}) {
  const borderColor = !analysis.is_valid ? '#C62828'
    : !analysis.is_region_match ? '#E65100' : '#2E7D32';
  const bgColor = !analysis.is_valid ? '#FFEBEE'
    : !analysis.is_region_match ? '#FFF3E0' : '#F1F8E9';

  return (
    <View style={[styles.resultCard, { borderColor, backgroundColor: bgColor }]}>
      <View style={styles.resultTop}>
        {photoUri && (
          <Image source={{ uri: photoUri }} style={styles.resultThumb} />
        )}
        <View style={{ flex: 1 }}>
          {!analysis.is_valid ? (
            <>
              <Text style={styles.resultEmoji}>❌</Text>
              <Text style={styles.resultTitle}>Pas une bouteille de vin</Text>
            </>
          ) : !analysis.is_region_match ? (
            <>
              <Text style={styles.resultEmoji}>⚠️</Text>
              <Text style={[styles.resultTitle, { color: '#E65100' }]}>
                {analysis.detected_region ?? 'Autre région'}
              </Text>
              <Text style={styles.resultSub}>Pas la région de cette leçon</Text>
            </>
          ) : (
            <>
              <Text style={styles.resultEmoji}>✅</Text>
              {/* Température visible — aide pratique */}
              <Text style={[styles.resultTitle, { color: '#1B5E20' }]}>
                Vin identifié ✓
              </Text>
              {analysis.detected_vintage && (
                <Text style={styles.resultSub}>Millésime : {analysis.detected_vintage}</Text>
              )}
            </>
          )}
        </View>
      </View>

      {/* Recommandation */}
      <Text style={styles.resultReco}>{analysis.recommendation}</Text>

      {/* Température de service — visible avant dégustation */}
      {analysis.is_valid && (
        <View style={styles.tempRow}>
          <Text style={styles.tempText}>🌡️ Servir à : {analysis.serving_temp}</Text>
        </View>
      )}

      {/* Les arômes et accords sont CACHÉS — révélés après la dégustation dans TastingSheet */}
      {analysis.is_valid && (
        <View style={styles.hiddenHint}>
          <Text style={styles.hiddenHintText}>
            🙈 Arômes attendus & accords cachés — révélés après ta dégustation !
          </Text>
        </View>
      )}

      <Pressable style={styles.retakeBtn} onPress={onRetake}>
        <Text style={styles.retakeBtnText}>↺ Changer de bouteille</Text>
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  // Loading
  loadingBox: {
    borderRadius: 14, borderWidth: 1.5, borderColor: '#E8D5DB',
    padding: 28, alignItems: 'center', gap: 12, backgroundColor: '#fff',
  },
  loadingText: { fontFamily: Fonts.bodySemi, fontSize: 14 },

  // Choice
  choiceContainer: { gap: 12 },
  choiceHint: { fontFamily: Fonts.body, fontSize: 13, color: '#9E8A8F', lineHeight: 19 },
  previewPhoto: { width: '100%', height: 160, borderRadius: 12 },
  actions: { gap: 8 },
  btn: { borderRadius: 12, paddingVertical: 14, alignItems: 'center' },
  btnText: { fontFamily: Fonts.bodyBold, fontSize: 14, color: '#fff' },
  btnSecondary: {
    borderRadius: 12, paddingVertical: 12, alignItems: 'center',
    backgroundColor: '#fff', borderWidth: 1.5, borderColor: '#E8D5DB',
  },
  btnSecondaryText: { fontFamily: Fonts.bodySemi, fontSize: 14, color: '#1A0008' },
  orRow: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  orLine: { flex: 1, height: 1, backgroundColor: '#E8D5DB' },
  orText: { fontFamily: Fonts.body, fontSize: 12, color: '#9E8A8F' },

  // Name input
  nameContainer: { gap: 12 },
  nameTitle: { fontFamily: Fonts.display, fontSize: 20, color: '#1A0008' },
  nameSub: { fontFamily: Fonts.body, fontSize: 13, color: '#9E8A8F', lineHeight: 19 },
  nameInput: {
    backgroundColor: '#fff', borderRadius: 12, borderWidth: 1.5, borderColor: '#E8D5DB',
    paddingHorizontal: 16, paddingVertical: 14,
    fontFamily: Fonts.body, fontSize: 15, color: '#1A0008',
  },
  nameActions: { flexDirection: 'row', gap: 10 },
  nameBackBtn: {
    flex: 1, borderRadius: 12, paddingVertical: 12, alignItems: 'center',
    backgroundColor: '#fff', borderWidth: 1.5, borderColor: '#E8D5DB',
  },
  nameBackText: { fontFamily: Fonts.bodySemi, fontSize: 14, color: '#9E8A8F' },
  nameConfirmBtn: { flex: 2, borderRadius: 12, paddingVertical: 12, alignItems: 'center' },
  nameConfirmText: { fontFamily: Fonts.bodyBold, fontSize: 14, color: '#fff' },

  // Result
  resultCard: { borderRadius: 14, borderWidth: 1.5, padding: 14, gap: 10 },
  resultTop: { flexDirection: 'row', gap: 10, alignItems: 'flex-start' },
  resultThumb: { width: 56, height: 72, borderRadius: 8 },
  resultEmoji: { fontSize: 20 },
  resultTitle: { fontFamily: Fonts.bodyBold, fontSize: 15, color: '#1A0008' },
  resultSub: { fontFamily: Fonts.body, fontSize: 12, color: '#9E8A8F' },
  resultReco: { fontFamily: Fonts.body, fontSize: 13, color: '#1A0008', lineHeight: 19 },
  tempRow: { flexDirection: 'row', alignItems: 'center' },
  tempText: { fontFamily: Fonts.bodySemi, fontSize: 13, color: '#1A0008' },
  hiddenHint: {
    backgroundColor: 'rgba(139,0,48,0.06)', borderRadius: 8,
    padding: 10, alignItems: 'center',
  },
  hiddenHintText: { fontFamily: Fonts.body, fontSize: 12, color: '#8B0030', textAlign: 'center' },
  retakeBtn: { paddingVertical: 6, alignItems: 'center' },
  retakeBtnText: { fontFamily: Fonts.bodySemi, fontSize: 12, color: '#9E8A8F' },
});
