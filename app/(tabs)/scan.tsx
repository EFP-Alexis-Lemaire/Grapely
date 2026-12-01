import { useCallback, useState } from 'react';
import {
  ActivityIndicator, Alert, Pressable, StyleSheet, Text, View,
} from 'react-native';
import { useFocusEffect, useRouter } from 'expo-router';
import * as ImagePicker from 'expo-image-picker';
import { getChatText } from '@/lib/aiService';
import { useUserStore } from '@/store/useUserStore';
import { consumeDailyQuota, hasUsedDailyQuota } from '@/lib/dailyQuotaService';
import { setPendingLabelImage, setScanPhoto } from '@/lib/wineService';
import { Fonts } from '@/constants/fonts';
import Mascot from '@/components/Mascot';
import { CameraIcon, CrownIcon, ImageIcon } from '@/components/UiIcons';

// ── Scan central : photo → fiche vin → discussion sommelier ─────────────────
// L'analyse OCR donne un nom, puis on bascule sur /search?q= (fiche IA,
// favoris). Le scan a son propre quota quotidien ; la fiche liée au scan
// ne consomme pas le quota de recherche manuelle.

export default function ScanScreen() {
  const router = useRouter();
  const userId = useUserStore((s) => s.profile?.id ?? null);
  const isPremium = useUserStore((s) => s.profile?.isPremium ?? false);
  const [loading, setLoading] = useState(false);
  const [quotaUsed, setQuotaUsed] = useState(false);
  const quotaBlocked = !isPremium && quotaUsed;

  // Rafraîchi à chaque retour sur l'onglet (minuit, achat Premium, …).
  useFocusEffect(
    useCallback(() => {
      if (isPremium || !userId) {
        setQuotaUsed(false);
        return;
      }
      hasUsedDailyQuota(userId, 'scan')
        .then(setQuotaUsed)
        .catch(() => setQuotaUsed(false));
    }, [isPremium, userId])
  );

  function showQuotaAlert() {
    Alert.alert(
      'Scan du jour épuisé',
      'Tu as utilisé ton scan gratuit du jour. Passe à Premium pour scanner et rechercher sans limite.',
      [
        { text: 'Plus tard', style: 'cancel' },
        { text: 'Voir Premium', onPress: () => router.push('/premium' as any) },
      ]
    );
  }

  /** À appeler après la capture, avant l'analyse IA. */
  async function ensureScanQuota(): Promise<boolean> {
    if (isPremium) return true;
    if (!userId) return true;
    try {
      const { allowed } = await consumeDailyQuota(userId, 'scan');
      if (!allowed) setQuotaUsed(true);
      if (!allowed) showQuotaAlert();
      return allowed;
    } catch {
      showQuotaAlert();
      return false;
    }
  }

  async function analyze(asset: { uri: string; base64?: string | null }) {
    if (!asset.base64) {
      Alert.alert('Erreur', "Impossible de lire la photo.");
      return;
    }
    setLoading(true);
    try {
      const text = await getChatText({
        messages: [{
          role: 'user',
          content: [
                { type: 'text', text: 'Lis cette étiquette de bouteille de vin avec une attention MAXIMALE a la precision. Donne UNIQUEMENT une ligne au format : NOM DU VIN | MILLESIME | APPELLATION | COULEUR PROBABLE.\n\nExemples :\n- "Chablis Reserve de Vaudon | 2022 | Chablis AOC | blanc"\n- "Chateau Margaux | 2015 | Margaux AOC | rouge"\n- "Domaine Leflaive Puligny-Montrachet | 2020 | Puligny-Montrachet AOC | blanc"\n\nRegles de lecture :\n- NOM DU VIN = le nom du domaine/proprietaire tel qu il apparait sur l etiquette (ex: "Chateau Margaux", "Domaine Leflaive"). Ne confonds pas avec l appellation seule.\n- MILLESIME = l annee imprimee sur l etiquette. Si non visible, mets "sans millesime".\n- APPELLATION = l appellation d origine (AOC/AOP/IGP) telle qu ecrite. Si non visible, mets "inconnue".\n- COULEUR PROBABLE = deduis la couleur du cepage ou de l appellation connue (ex: Chablis/Chardonnay = blanc, Margaux/Cabernet = rouge, Cahors/Malbec = rouge). Si vraiment incertain, mets "inconnue".\n- Ne confonds JAMAIS un blanc et un rouge : verifie le cepage ou l appellation.\n- Ne confonds JAMAIS les regions : Cahors != Bordeaux, Beaujolais != Bourgogne, etc.\nSi l etiquette est totalement illisible, reponds "inconnu".' },
            { type: 'image_url', image_url: { url: `data:image/jpeg;base64,${asset.base64}`, detail: 'high' } },
          ],
        }],
        max_tokens: 80,
      });
      const clean = (text ?? '').trim();
      if (!clean || clean.toLowerCase() === 'inconnu') {
        Alert.alert(
          'Étiquette illisible',
          'Essaie avec plus de lumière, étiquette bien à plat, ou tape le nom dans la recherche.',
          [
            { text: 'OK' },
            {
              text: 'Taper le nom',
              onPress: () => router.push('/search' as any),
            },
          ]
        );
        return;
      }
      const parts = clean.split('|').map((p) => p.trim());
      const name = parts[0] || clean;
      const vintage = parts[1] || '';
      const appellation = parts[2] || '';
      const colorHint = parts[3] || '';
 
      // Enrichir le nom avec millésime + appellation pour une fiche plus précise
      const enrichedName = [name, vintage !== 'sans millésime' ? vintage : '', appellation !== 'inconnue' ? appellation : '']
        .filter(Boolean).join(' ').trim() || name;
 
      // Mémoriser la photo scannée pour la proposer à la publication dans la recherche
      if (asset.base64) setPendingLabelImage(asset.base64);
      // Mémoriser aussi pour la génération de la fiche IA (vision)
      if (asset.base64) setScanPhoto(asset.base64);
 
      router.push({
        pathname: '/search',
        params: { q: enrichedName, free: '1', colorHint },
      } as any);
    } catch {
      Alert.alert('Erreur', "Analyse impossible pour le moment. Réessaie ou tape le nom dans la recherche.");
    } finally {
      setLoading(false);
    }
  }

  async function handleCamera() {
    const { status } = await ImagePicker.requestCameraPermissionsAsync();
    if (status !== 'granted') {
      Alert.alert('Permission requise', "Autorise l'accès à ton appareil photo.");
      return;
    }
    const result = await ImagePicker.launchCameraAsync({
      allowsEditing: true, quality: 0.5, base64: true,
    });
    if (result.canceled || !result.assets[0]) return;
    if (!(await ensureScanQuota())) return;
    await analyze(result.assets[0]);
  }

  async function handleLibrary() {
    const { status } = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (status !== 'granted') {
      Alert.alert('Permission requise', "Autorise l'accès à ta galerie.");
      return;
    }
    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ['images'], allowsEditing: true, quality: 0.5, base64: true,
    });
    if (result.canceled || !result.assets[0]) return;
    if (!(await ensureScanQuota())) return;
    await analyze(result.assets[0]);
  }

  return (
    <View style={S.container}>
      <Mascot size={96} mood="excited" />
      <Text style={S.title}>Scanner une bouteille</Text>
      <Text style={S.sub}>
        Photographie l'étiquette : Goutte l'identifie et t'ouvre sa fiche complète — à retrouver aussi dans la recherche.
      </Text>

      {quotaBlocked ? (
        <View style={S.exhaustedCard}>
          <View style={S.exhaustedIcon}>
            <CrownIcon size={22} color="#C0A060" />
          </View>
          <Text style={S.exhaustedTitle}>Scan du jour épuisé</Text>
          <Text style={S.exhaustedText}>
            Ton scan gratuit est utilisé. Reviens demain ou débloque les scans illimités.
          </Text>
          <Pressable style={S.unlockBtn} onPress={() => router.push('/premium' as any)}>
            <CrownIcon size={17} color="#C0A060" />
            <Text style={S.unlockBtnText}>Débloquer avec Premium</Text>
          </Pressable>
        </View>
      ) : (
        !isPremium && (
          <View style={S.quotaHint}>
            <Text style={S.quotaHintText}>1 scan gratuit restant aujourd’hui</Text>
            <Pressable onPress={() => router.push('/premium' as any)}>
              <Text style={S.quotaHintLink}>Illimité avec Premium →</Text>
            </Pressable>
          </View>
        )
      )}

      {loading ? (
        <View style={S.loading}>
          <ActivityIndicator color="#8B0030" size="large" />
          <Text style={S.loadingText}>Lecture de l'étiquette...</Text>
        </View>
      ) : (
        <View style={S.buttons}>
          <Pressable
            style={[S.bigBtn, quotaBlocked && S.btnDisabled]}
            onPress={handleCamera}
            disabled={quotaBlocked}
          >
            <CameraIcon size={30} color="#fff" />
            <Text style={S.bigBtnText}>Prendre une photo</Text>
          </Pressable>
          <Pressable
            style={[S.ghostBtn, quotaBlocked && S.ghostBtnDisabled]}
            onPress={handleLibrary}
            disabled={quotaBlocked}
          >
            <ImageIcon size={22} />
            <Text style={S.ghostBtnText}>Choisir dans la galerie</Text>
          </Pressable>
        </View>
      )}
    </View>
  );
}

const S = StyleSheet.create({
  container: {
    flex: 1, backgroundColor: '#FBF7F4', alignItems: 'center',
    justifyContent: 'center', paddingHorizontal: 32, gap: 12,
  },
  title: { fontFamily: Fonts.display, fontSize: 30, color: '#1A0008', textAlign: 'center', marginTop: 8 },
  sub: { fontFamily: Fonts.body, fontSize: 14, color: '#9E8A8F', textAlign: 'center', lineHeight: 21, marginBottom: 12 },
  // Quota épuisé : carte d'upsell bien visible.
  exhaustedCard: {
    width: '100%', backgroundColor: '#fff', borderRadius: 18,
    borderWidth: 1, borderColor: '#E8D5DB', padding: 16,
    alignItems: 'center', gap: 8, marginBottom: 4,
  },
  exhaustedIcon: {
    width: 44, height: 44, borderRadius: 22,
    backgroundColor: '#FBE9ED', alignItems: 'center', justifyContent: 'center',
  },
  exhaustedTitle: { fontFamily: Fonts.bodyBold, fontSize: 16, color: '#1A0008' },
  exhaustedText: {
    fontFamily: Fonts.body, fontSize: 13, color: '#9E8A8F',
    textAlign: 'center', lineHeight: 19,
  },
  unlockBtn: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'center',
    gap: 8, backgroundColor: '#1A0008', borderRadius: 12,
    paddingVertical: 12, paddingHorizontal: 16, marginTop: 4, alignSelf: 'stretch',
  },
  unlockBtnText: { fontFamily: Fonts.bodyBold, fontSize: 13, color: '#F5E6C8' },

  // Encore 1 scan : simple ligne, sans alourdir l'écran.
  quotaHint: { alignItems: 'center', gap: 2, marginBottom: 4 },
  quotaHintText: { fontFamily: Fonts.bodySemi, fontSize: 12, color: '#8B0030' },
  quotaHintLink: { fontFamily: Fonts.bodyBold, fontSize: 11, color: '#9E8A8F' },

  btnDisabled: { opacity: 0.35, shadowOpacity: 0 },
  ghostBtnDisabled: { opacity: 0.4 },
  loading: { alignItems: 'center', gap: 12, paddingVertical: 24 },
  loadingText: { fontFamily: Fonts.body, fontSize: 13, color: '#9E8A8F' },
  buttons: { width: '100%', gap: 10 },
  bigBtn: {
    backgroundColor: '#8B0030', borderRadius: 18, paddingVertical: 20,
    flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 10,
    shadowColor: '#8B0030', shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3, shadowRadius: 10, elevation: 6,
  },
  bigBtnText: { fontFamily: Fonts.bodyBold, fontSize: 17, color: '#fff' },
  ghostBtn: {
    backgroundColor: '#fff', borderRadius: 18, paddingVertical: 15,
    flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8,
    borderWidth: 1.5, borderColor: '#E8D5DB',
  },
  ghostBtnText: { fontFamily: Fonts.bodyBold, fontSize: 15, color: '#1A0008' },
});
