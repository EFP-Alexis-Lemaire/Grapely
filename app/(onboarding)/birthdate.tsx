import { useEffect, useRef, useState } from 'react';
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
import Mascot from '@/components/Mascot';

// Demandée UNE SEULE FOIS à la création du compte, stockée dans
// `private_profiles` (RLS owner-only, jamais lisible publiquement).

function validateDate(day: string, month: string, year: string): string {
  if (day.length !== 2 || month.length !== 2 || year.length !== 4) {
    return 'Complète ta date de naissance (JJ/MM/AAAA).';
  }
  const d = Number(day);
  const m = Number(month);
  const y = Number(year);
  if (!Number.isInteger(d) || !Number.isInteger(m) || !Number.isInteger(y)) {
    return 'Chiffres uniquement.';
  }
  const now = new Date();
  if (y < 1900 || y > now.getFullYear()) return 'Année invalide.';
  if (m < 1 || m > 12) return 'Mois invalide.';
  const daysInMonth = new Date(y, m, 0).getDate();
  if (d < 1 || d > daysInMonth) return 'Jour invalide pour ce mois.';
  const birth = new Date(y, m - 1, d);
  if (birth > now) return 'Cette date est dans le futur.';
  const eighteenYearsAgo = new Date(
    now.getFullYear() - 18,
    now.getMonth(),
    now.getDate()
  );
  if (birth > eighteenYearsAgo) return 'MINOR';
  return '';
}

export default function BirthdateScreen() {
  const router = useRouter();
  const logout = useUserStore((s) => s.logout);
  const [day, setDay] = useState('');
  const [month, setMonth] = useState('');
  const [year, setYear] = useState('');
  const [loading, setLoading] = useState(false);
  const [checking, setChecking] = useState(true);
  const monthRef = useRef<TextInput>(null);
  const yearRef = useRef<TextInput>(null);

  // Déjà vérifié (ex. retour arrière impossible mais session restaurée) → suite
  useEffect(() => {
    (async () => {
      try {
        const { data: { user } } = await supabase.auth.getUser();
        if (!user) return;
        const { data } = await supabase
          .from('private_profiles')
          .select('age_verified')
          .eq('id', user.id)
          .maybeSingle();
        if (data?.age_verified) router.replace('/(onboarding)/username');
      } finally {
        setChecking(false);
      }
    })();
  }, []);

  const error = validateDate(day, month, year);
  const isMinor = error === 'MINOR';
  const isValid = error === '';

  function handleDay(value: string) {
    const v = value.replace(/\D/g, '').slice(0, 2);
    setDay(v);
    if (v.length === 2) monthRef.current?.focus();
  }

  function handleMonth(value: string) {
    const v = value.replace(/\D/g, '').slice(0, 2);
    setMonth(v);
    if (v.length === 2) yearRef.current?.focus();
  }

  async function handleConfirm() {
    if (!isValid) return;
    setLoading(true);
    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) throw new Error('Session expirée, reconnecte-toi.');

      const birthdate = `${year}-${month}-${day}`;
      const { error: upsertError } = await supabase
        .from('private_profiles')
        .upsert({
          id: user.id,
          birthdate,
          age_verified: true,
          age_verified_at: new Date().toISOString(),
        });

      if (upsertError) throw upsertError;
      router.replace('/(onboarding)/username');
    } catch (err: any) {
      Alert.alert('Erreur', err.message ?? 'Une erreur est survenue.');
    } finally {
      setLoading(false);
    }
  }

  async function handleLogout() {
    await supabase.auth.signOut();
    logout();
  }

  if (checking) {
    return (
      <View style={[styles.container, styles.center]}>
        <ActivityIndicator color={COLORS.wine} size="large" />
      </View>
    );
  }

  return (
    <KeyboardAvoidingView
      style={styles.container}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
    >
      <View style={styles.inner}>
        <Mascot size={100} mood="neutral" />

        <Text style={styles.title}>Quel âge as-tu ?</Text>
        <Text style={styles.subtitle}>
          Grapely parle de vin : l'app est réservée aux personnes majeures. Ta date
          de naissance reste privée et n'est demandée qu'une seule fois.
        </Text>

        <View style={styles.dateRow}>
          <View style={styles.dateField}>
            <Text style={styles.dateLabel}>Jour</Text>
            <TextInput
              style={styles.dateInput}
              placeholder="JJ"
              placeholderTextColor={COLORS.muted}
              keyboardType="number-pad"
              maxLength={2}
              value={day}
              onChangeText={handleDay}
              returnKeyType="next"
            />
          </View>
          <Text style={styles.dateSep}>/</Text>
          <View style={styles.dateField}>
            <Text style={styles.dateLabel}>Mois</Text>
            <TextInput
              ref={monthRef}
              style={styles.dateInput}
              placeholder="MM"
              placeholderTextColor={COLORS.muted}
              keyboardType="number-pad"
              maxLength={2}
              value={month}
              onChangeText={handleMonth}
              returnKeyType="next"
            />
          </View>
          <Text style={styles.dateSep}>/</Text>
          <View style={[styles.dateField, styles.yearField]}>
            <Text style={styles.dateLabel}>Année</Text>
            <TextInput
              ref={yearRef}
              style={styles.dateInput}
              placeholder="AAAA"
              placeholderTextColor={COLORS.muted}
              keyboardType="number-pad"
              maxLength={4}
              value={year}
              onChangeText={(v) => setYear(v.replace(/\D/g, '').slice(0, 4))}
              returnKeyType="done"
            />
          </View>
        </View>

        {isMinor ? (
          <View style={styles.minorBox}>
            <Text style={styles.minorTitle}>Accès réservé aux majeurs 🔞</Text>
            <Text style={styles.minorText}>
              Grapely est réservée aux personnes majeures autorisées à consulter du
              contenu lié à l'alcool dans leur pays. Reviens nous voir plus tard !
            </Text>
            <Pressable style={styles.logoutBtn} onPress={handleLogout}>
              <Text style={styles.logoutBtnText}>Se déconnecter</Text>
            </Pressable>
          </View>
        ) : (
          <>
            {error ? <Text style={styles.errorText}>{error}</Text> : null}
            <Pressable
              style={[styles.button, (!isValid || loading) && styles.buttonDisabled]}
              onPress={handleConfirm}
              disabled={!isValid || loading}
            >
              {loading
                ? <ActivityIndicator color="#fff" />
                : <Text style={styles.buttonText}>Continuer 🍷</Text>
              }
            </Pressable>
          </>
        )}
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
  error: '#C62828',
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.bg,
  },
  center: {
    alignItems: 'center',
    justifyContent: 'center',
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
  dateRow: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    justifyContent: 'center',
    gap: 8,
    width: '100%',
    marginVertical: 8,
  },
  dateField: {
    flex: 1,
    gap: 6,
  },
  yearField: {
    flex: 1.4,
  },
  dateLabel: {
    fontSize: 12,
    fontWeight: '700',
    color: COLORS.muted,
    textTransform: 'uppercase',
    letterSpacing: 1,
  },
  dateInput: {
    backgroundColor: COLORS.white,
    borderWidth: 1.5,
    borderColor: COLORS.border,
    borderRadius: 14,
    paddingVertical: 14,
    fontSize: 20,
    fontWeight: '700',
    color: COLORS.text,
    textAlign: 'center',
  },
  dateSep: {
    fontSize: 24,
    fontWeight: '700',
    color: COLORS.muted,
    paddingBottom: 12,
  },
  errorText: {
    color: COLORS.error,
    fontSize: 13,
    alignSelf: 'flex-start',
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
  minorBox: {
    backgroundColor: COLORS.white,
    borderWidth: 1.5,
    borderColor: COLORS.border,
    borderRadius: 14,
    padding: 16,
    gap: 8,
    width: '100%',
    marginTop: 8,
  },
  minorTitle: {
    fontSize: 16,
    fontWeight: '800',
    color: COLORS.text,
    textAlign: 'center',
  },
  minorText: {
    fontSize: 13,
    color: COLORS.muted,
    textAlign: 'center',
    lineHeight: 19,
  },
  logoutBtn: {
    backgroundColor: COLORS.text,
    borderRadius: 12,
    paddingVertical: 12,
    alignItems: 'center',
    marginTop: 4,
  },
  logoutBtnText: {
    color: COLORS.white,
    fontSize: 14,
    fontWeight: '700',
  },
});
