import { useState } from 'react';
import {
  ActivityIndicator, Pressable, StyleSheet, Text, View,
} from 'react-native';
import { useRouter } from 'expo-router';
import { supabase } from '@/lib/supabase';
import Mascot from '@/components/Mascot';
import { Fonts } from '@/constants/fonts';
import { registerForPushAsync } from '@/lib/notifications';

// ── Étape inscription : notifications + newsletter ──────────────────────────
// Le client choisit à la création du compte. La newsletter n'est qu'un
// opt-in stocké (exploitation ultérieure).

export default function NotifsScreen() {
  const router = useRouter();
  const [wantNotifs, setWantNotifs] = useState(true);
  const [wantNewsletter, setWantNewsletter] = useState(false);
  const [loading, setLoading] = useState(false);

  async function handleContinue() {
    setLoading(true);
    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) throw new Error('Session expirée, reconnecte-toi.');

      if (wantNotifs) {
        // Demande la permission système + enregistre le token push
        await registerForPushAsync(user.id).catch(() => null);
      }
      const { error } = await supabase
        .from('profiles')
        .update({
          newsletter_optin: wantNewsletter,
          notif_onboarding_done: true,
        })
        .eq('id', user.id);
      if (error) throw error;

      // La suite (chat / pick-lesson) est décidée par le guard de _layout
      router.replace('/(onboarding)/chat');
    } catch (err: any) {
      // Ne jamais bloquer l'inscription : on avance quand même
      try {
        const { data: { user } } = await supabase.auth.getUser();
        if (user) {
          await supabase
            .from('profiles')
            .update({ newsletter_optin: wantNewsletter, notif_onboarding_done: true })
            .eq('id', user.id);
        }
      } catch (_) {}
      router.replace('/(onboarding)/chat');
    } finally {
      setLoading(false);
    }
  }

  return (
    <View style={S.container}>
      <View style={S.inner}>
        <Mascot size={100} mood="happy" />

        <Text style={S.title}>Reste dans la boucle</Text>
        <Text style={S.subtitle}>
          Goutte te préviens quand tes gouttes expirent, quand tes amis partagent, ou quand on te mentionne.
        </Text>

        <Pressable style={S.toggleCard} onPress={() => setWantNotifs((v) => !v)}>
          <View style={[S.switch, wantNotifs && S.switchOn]}>
            {wantNotifs && <Text style={S.switchTick}>✓</Text>}
          </View>
          <View style={{ flex: 1 }}>
            <Text style={S.toggleLabel}>Notifications</Text>
            <Text style={S.toggleSub}>Gouttes, amis, mentions, événements</Text>
          </View>
        </Pressable>

        <Pressable style={S.toggleCard} onPress={() => setWantNewsletter((v) => !v)}>
          <View style={[S.switch, wantNewsletter && S.switchOn]}>
            {wantNewsletter && <Text style={S.switchTick}>✓</Text>}
          </View>
          <View style={{ flex: 1 }}>
            <Text style={S.toggleLabel}>Newsletter</Text>
            <Text style={S.toggleSub}>Nos actualités vin, de temps en temps</Text>
          </View>
        </Pressable>

        <Pressable
          style={[S.button, loading && S.buttonDisabled]}
          onPress={handleContinue}
          disabled={loading}
        >
          {loading
            ? <ActivityIndicator color="#fff" />
            : <Text style={S.buttonText}>Continuer 🍷</Text>}
        </Pressable>
        <Text style={S.hint}>Modifiable à tout moment dans Paramètres</Text>
      </View>
    </View>
  );
}

const S = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#FBF7F4' },
  inner: {
    flex: 1, alignItems: 'center', justifyContent: 'center',
    paddingHorizontal: 28, gap: 12,
  },
  title: {
    fontFamily: Fonts.display, fontSize: 28, color: '#1A0008',
    textAlign: 'center', marginTop: 8,
  },
  subtitle: {
    fontFamily: Fonts.body, fontSize: 14, color: '#9E8A8F',
    textAlign: 'center', lineHeight: 21, marginBottom: 6,
  },
  toggleCard: {
    flexDirection: 'row', alignItems: 'center', gap: 12,
    backgroundColor: '#fff', borderWidth: 1.5, borderColor: '#E8D5DB',
    borderRadius: 14, padding: 14, width: '100%',
  },
  switch: {
    width: 28, height: 28, borderRadius: 14, backgroundColor: '#E8D5DB',
    alignItems: 'center', justifyContent: 'center',
  },
  switchOn: { backgroundColor: '#8B0030' },
  switchTick: { color: '#fff', fontSize: 14, fontWeight: '700' },
  toggleLabel: { fontFamily: Fonts.bodyBold, fontSize: 15, color: '#1A0008' },
  toggleSub: { fontFamily: Fonts.body, fontSize: 12, color: '#9E8A8F', marginTop: 2 },
  button: {
    backgroundColor: '#8B0030', borderRadius: 14,
    paddingVertical: 16, alignItems: 'center', width: '100%', marginTop: 8,
  },
  buttonDisabled: { opacity: 0.5 },
  buttonText: { fontFamily: Fonts.bodyBold, fontSize: 16, color: '#fff' },
  hint: { fontFamily: Fonts.body, fontSize: 12, color: '#9E8A8F' },
});
