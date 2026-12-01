import { useEffect, useState } from 'react';
import {
  ActivityIndicator, Alert, KeyboardAvoidingView, Platform,
  Pressable, StyleSheet, Text, TextInput, View,
} from 'react-native';
import { useRouter } from 'expo-router';
import { supabase } from '@/lib/supabase';
import Mascot from '@/components/Mascot';
import { Fonts } from '@/constants/fonts';

/**
 * Nouveau mot de passe après clic sur le lien de recovery.
 * La session est établie par _layout (échange du ?code=).
 */
export default function ResetPasswordScreen() {
  const router = useRouter();
  const [password, setPassword] = useState('');
  const [confirm, setConfirm] = useState('');
  const [loading, setLoading] = useState(false);
  const [checking, setChecking] = useState(true);
  const [hasSession, setHasSession] = useState(false);

  useEffect(() => {
    // Laisse le temps à l'échange du code (handler _layout)
    const t = setTimeout(async () => {
      const { data: { session } } = await supabase.auth.getSession();
      setHasSession(!!session);
      setChecking(false);
    }, 1500);
    return () => clearTimeout(t);
  }, []);

  async function handleSave() {
    if (password.length < 6) {
      Alert.alert('Trop court', '6 caractères minimum.');
      return;
    }
    if (password !== confirm) {
      Alert.alert('Différents', 'Les deux mots de passe ne correspondent pas.');
      return;
    }
    setLoading(true);
    try {
      const { error } = await supabase.auth.updateUser({ password });
      if (error) throw error;
      Alert.alert('C\u2019est fait !', 'Ton mot de passe a été mis à jour. Connecte-toi.',
        [{ text: 'Me connecter', onPress: () => router.replace('/(auth)') }]);
    } catch (err: any) {
      Alert.alert('Erreur', err?.message ?? 'Lien expiré ? Redemande un email.');
    } finally {
      setLoading(false);
    }
  }

  if (checking) {
    return (
      <View style={[S.container, S.center]}>
        <ActivityIndicator color="#8B0030" size="large" />
        <Text style={S.hint}>Vérification du lien...</Text>
      </View>
    );
  }

  if (!hasSession) {
    return (
      <View style={[S.container, S.center]}>
        <Mascot size={80} mood="thinking" />
        <Text style={S.title}>Lien invalide</Text>
        <Text style={S.hint}>Ce lien a expiré ou a déjà servi. Redemande un email depuis la connexion.</Text>
        <Pressable style={S.primaryBtn} onPress={() => router.replace('/(auth)')}>
          <Text style={S.primaryBtnText}>Retour</Text>
        </Pressable>
      </View>
    );
  }

  return (
    <KeyboardAvoidingView
      style={S.container}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
    >
      <View style={[S.container, S.center]}>
        <Mascot size={80} mood="happy" />
        <Text style={S.title}>Nouveau mot de passe</Text>
        <TextInput
          style={S.input}
          placeholder="Nouveau mot de passe"
          placeholderTextColor="#9E8A8F"
          secureTextEntry
          autoComplete="new-password"
          value={password}
          onChangeText={setPassword}
        />
        <TextInput
          style={S.input}
          placeholder="Confirme-le"
          placeholderTextColor="#9E8A8F"
          secureTextEntry
          autoComplete="new-password"
          value={confirm}
          onChangeText={setConfirm}
        />
        <Pressable
          style={[S.primaryBtn, loading && { opacity: 0.5 }]}
          onPress={handleSave}
          disabled={loading}
        >
          {loading
            ? <ActivityIndicator color="#fff" />
            : <Text style={S.primaryBtnText}>Enregistrer</Text>}
        </Pressable>
      </View>
    </KeyboardAvoidingView>
  );
}

const S = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#FBF7F4' },
  center: { alignItems: 'center', justifyContent: 'center', paddingHorizontal: 32, gap: 12 },
  title: { fontFamily: Fonts.display, fontSize: 28, color: '#1A0008', textAlign: 'center' },
  hint: { fontFamily: Fonts.body, fontSize: 14, color: '#9E8A8F', textAlign: 'center', lineHeight: 21 },
  input: {
    width: '100%', backgroundColor: '#fff', borderWidth: 1.5, borderColor: '#E8D5DB',
    borderRadius: 14, paddingVertical: 14, paddingHorizontal: 18,
    fontSize: 15, fontFamily: Fonts.body, color: '#1A0008',
  },
  primaryBtn: {
    backgroundColor: '#8B0030', borderRadius: 14, paddingVertical: 16,
    paddingHorizontal: 20, alignItems: 'center', width: '100%',
  },
  primaryBtnText: { fontFamily: Fonts.bodyBold, color: '#fff', fontSize: 15 },
});
