import { useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { useRouter } from 'expo-router';
import { supabase } from '@/lib/supabase';
import { useUserStore } from '@/store/useUserStore';
import { isUsernameAllowed } from '@/lib/moderation';
import Mascot from '@/components/Mascot';

const USERNAME_REGEX = /^[a-zA-Z0-9_]{3,20}$/;

export default function UsernameScreen() {
  const router = useRouter();
  const { updateProfile, setOnboardingStep } = useUserStore();
  const [username, setUsername] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  function validate(value: string): string {
    if (value.length < 3) return 'Au moins 3 caractères.';
    if (value.length > 20) return '20 caractères max.';
    if (!USERNAME_REGEX.test(value)) return 'Lettres, chiffres et _ uniquement.';
    if (!isUsernameAllowed(value)) return 'Ce pseudo n\u2019est pas autorisé, choisis-en un autre.';
    return '';
  }

  function handleChange(value: string) {
    setUsername(value);
    setError(validate(value));
  }

  async function handleConfirm() {
    const validationError = validate(username);
    if (validationError) {
      setError(validationError);
      return;
    }

    setLoading(true);
    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) throw new Error('Session expirée, reconnecte-toi.');

      // Check uniqueness
      const { data: existing } = await supabase
        .from('profiles')
        .select('id')
        .eq('username', username.toLowerCase())
        .maybeSingle();

      if (existing) {
        setError('Ce pseudo est déjà pris 😕');
        return;
      }

      // Upsert profile
      const { error: upsertError } = await supabase
        .from('profiles')
        .upsert({ id: user.id, username: username.toLowerCase() });

      if (upsertError) throw upsertError;

      updateProfile({ username: username.toLowerCase() });
      setOnboardingStep(3);
      router.replace('/(onboarding)/notifs');
    } catch (err: any) {
      Alert.alert('Erreur', err.message ?? 'Une erreur est survenue.');
    } finally {
      setLoading(false);
    }
  }

  const isValid = username.length >= 3 && !error;

  return (
    <KeyboardAvoidingView
      style={styles.container}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
    >
      <View style={styles.inner}>
        <Mascot size={100} mood="excited" />

        <Text style={styles.title}>Choisis ton pseudo</Text>
        <Text style={styles.subtitle}>
          C'est comme ça que tes amis te verront dans les classements.
        </Text>

        <View style={styles.inputWrapper}>
          <Text style={styles.atSign}>@</Text>
          <TextInput
            style={styles.input}
            placeholder="ton_pseudo"
            placeholderTextColor={COLORS.muted}
            autoCapitalize="none"
            autoCorrect={false}
            maxLength={20}
            value={username}
            onChangeText={handleChange}
          />
        </View>

        {error ? (
          <Text style={styles.errorText}>{error}</Text>
        ) : username.length > 0 ? (
          <Text style={styles.successText}>✓ Super pseudo !</Text>
        ) : null}

        <Text style={styles.hint}>3–20 caractères · lettres, chiffres, _</Text>

        <Pressable
          style={[styles.button, (!isValid || loading) && styles.buttonDisabled]}
          onPress={handleConfirm}
          disabled={!isValid || loading}
        >
          {loading
            ? <ActivityIndicator color="#fff" />
            : <Text style={styles.buttonText}>C'est parti ! 🍷</Text>
          }
        </Pressable>
      </View>
    </KeyboardAvoidingView>
  );
}

const COLORS = {
  bg: '#FBF7F4',
  wine: '#8B0030',
  text: '#1A0008',
  muted: '#9E8A8F',
  border: '#E8D5DB',
  white: '#FFFFFF',
  success: '#2E7D32',
  error: '#C62828',
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.bg,
  },
  inner: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 28,
    gap: 12,
  },
  title: {
    fontSize: 28,
    fontWeight: '800',
    color: COLORS.text,
    textAlign: 'center',
    marginTop: 8,
  },
  subtitle: {
    fontSize: 15,
    color: COLORS.muted,
    textAlign: 'center',
    lineHeight: 22,
    marginBottom: 8,
  },
  inputWrapper: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.white,
    borderWidth: 1.5,
    borderColor: COLORS.border,
    borderRadius: 14,
    paddingHorizontal: 16,
    width: '100%',
  },
  atSign: {
    fontSize: 18,
    color: COLORS.muted,
    marginRight: 4,
  },
  input: {
    flex: 1,
    fontSize: 18,
    fontWeight: '600',
    color: COLORS.text,
    paddingVertical: 14,
  },
  errorText: {
    color: COLORS.error,
    fontSize: 13,
    alignSelf: 'flex-start',
  },
  successText: {
    color: COLORS.success,
    fontSize: 13,
    alignSelf: 'flex-start',
  },
  hint: {
    fontSize: 12,
    color: COLORS.muted,
    alignSelf: 'flex-start',
    marginTop: -4,
    marginBottom: 8,
  },
  button: {
    backgroundColor: COLORS.wine,
    borderRadius: 14,
    paddingVertical: 16,
    paddingHorizontal: 32,
    alignItems: 'center',
    width: '100%',
    marginTop: 8,
  },
  buttonDisabled: {
    opacity: 0.45,
  },
  buttonText: {
    color: COLORS.white,
    fontSize: 16,
    fontWeight: '700',
  },
});
