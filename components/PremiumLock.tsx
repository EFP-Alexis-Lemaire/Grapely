import { Pressable, StyleSheet, Text, View } from 'react-native';
import { useRouter } from 'expo-router';
import { Fonts } from '@/constants/fonts';
import Mascot from '@/components/Mascot';
import { CrownIcon } from '@/components/UiIcons';

// ── Écran verrou Premium ────────────────────────────────────────────────────
// Affiché quand un compte gratuit tente d'ouvrir un contenu payant
// (leçon, examen, révision) en direct, hors listes verrouillées.

export default function PremiumLock({ title = 'Contenu Premium' }: { title?: string }) {
  const router = useRouter();
  return (
    <View style={S.container}>
      <Mascot size={88} mood="thinking" />
      <View style={S.crownRow}>
        <CrownIcon size={22} color="#C0A060" />
        <Text style={S.title}>{title}</Text>
      </View>
      <Text style={S.sub}>
        Cette leçon est réservée aux membres Premium.{'\n'}
        Toutes les régions, le sommelier IA et les dégustations illimitées.
      </Text>
      <Pressable style={S.premiumBtn} onPress={() => router.push('/premium' as any)}>
        <Text style={S.premiumBtnText}>Voir Premium</Text>
      </Pressable>
      <Pressable style={S.backBtn} onPress={() => router.back()}>
        <Text style={S.backBtnText}>← Retour</Text>
      </Pressable>
    </View>
  );
}

const S = StyleSheet.create({
  container: {
    flex: 1, backgroundColor: '#FBF7F4', alignItems: 'center',
    justifyContent: 'center', paddingHorizontal: 32, gap: 12,
  },
  crownRow: { flexDirection: 'row', alignItems: 'center', gap: 8, marginTop: 4 },
  title: { fontFamily: Fonts.display, fontSize: 26, color: '#1A0008' },
  sub: { fontFamily: Fonts.body, fontSize: 14, color: '#9E8A8F', textAlign: 'center', lineHeight: 21 },
  premiumBtn: {
    backgroundColor: '#1A0008', borderRadius: 14, paddingVertical: 15,
    paddingHorizontal: 40, marginTop: 6,
  },
  premiumBtnText: { fontFamily: Fonts.bodyBold, fontSize: 15, color: '#F5E6C8' },
  backBtn: { paddingVertical: 8 },
  backBtnText: { fontFamily: Fonts.bodySemi, fontSize: 14, color: '#8B0030' },
});
