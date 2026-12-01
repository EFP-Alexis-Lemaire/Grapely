import { useEffect, useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import * as WebBrowser from 'expo-web-browser';
import * as AppleAuthentication from 'expo-apple-authentication';
import { makeRedirectUri } from 'expo-auth-session';
import { supabase } from '@/lib/supabase';
import Mascot from '@/components/Mascot';
import GoogleLogo from '@/components/icons/GoogleLogo';
import { Fonts } from '@/constants/fonts';

WebBrowser.maybeCompleteAuthSession();

type AuthMode = 'welcome' | 'login' | 'signup' | 'check_email' | 'reset' | 'reset_sent';

export default function AuthScreen() {
  const [mode, setMode] = useState<AuthMode>('welcome');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [appleAvailable, setAppleAvailable] = useState(false);

  // ── La redirection post-login est gérée par le guard de _layout.tsx ──────────
  // (birthdate → username → chat/pick-lesson → tabs selon le profil).
  // Ne pas forcer de route ici : ça écraserait sa décision pour les
  // utilisateurs existants (retour systématique à l'onboarding).

  useEffect(() => {
    if (Platform.OS !== 'ios') return;
    AppleAuthentication.isAvailableAsync().then(setAppleAvailable).catch(() => setAppleAvailable(false));
  }, []);

  async function handleEmailAuth() {
    const cleanEmail = email.trim().toLowerCase();
    if (!cleanEmail || !password) {
      Alert.alert('Champs manquants', "Merci de remplir l'email et le mot de passe.");
      return;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleanEmail)) {
      Alert.alert('Email invalide', "Vérifie ton adresse email.");
      return;
    }
    setEmail(cleanEmail);
    setLoading(true);
    try {
      if (mode === 'signup') {
        const { error } = await supabase.auth.signUp({
          email: cleanEmail,
          password,
          options: {
            emailRedirectTo: makeRedirectUri({ scheme: 'rovinna', path: 'auth/callback' }),
          },
        });
        if (error) throw error;
        setMode('check_email');
      } else {
        const { error } = await supabase.auth.signInWithPassword({ email: cleanEmail, password });
        if (error) throw error;
      }
    } catch (err: any) {
      const msg = err.message ?? 'Une erreur est survenue.';
      // Compte déjà existant → on guide vers la connexion
      if (/already|registered|existe|exist/i.test(msg)) {
        Alert.alert(
          'Compte existant',
          'Cette adresse a déjà un compte. Connecte-toi directement.',
          [{ text: 'Se connecter', onPress: () => setMode('login') }, { text: 'OK' }]
        );
      } else {
        Alert.alert('Erreur', msg);
      }
    } finally {
      setLoading(false);
    }
  }

  async function handlePasswordReset() {
    const cleanEmail = email.trim().toLowerCase();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleanEmail)) {
      Alert.alert('Email invalide', "Vérifie ton adresse email.");
      return;
    }
    setEmail(cleanEmail);
    setLoading(true);
    try {
      const { error } = await supabase.auth.resetPasswordForEmail(cleanEmail, {
        redirectTo: makeRedirectUri({ scheme: 'rovinna', path: 'auth/reset' }),
      });
      if (error) throw error;
      setMode('reset_sent');
    } catch (err: any) {
      Alert.alert('Erreur', err?.message ?? 'Envoi impossible pour le moment.');
    } finally {
      setLoading(false);
    }
  }

  async function handleGoogle() {
    setLoading(true);
    try {
      const redirectTo = makeRedirectUri({ scheme: 'rovinna', path: 'auth/callback' });
      const { data, error } = await supabase.auth.signInWithOAuth({
        provider: 'google',
        options: { redirectTo, skipBrowserRedirect: true },
      });
      if (error) throw error;
      if (!data.url) throw new Error('URL manquante');

      const result = await WebBrowser.openAuthSessionAsync(data.url, redirectTo);
      if (result.type === 'success' && result.url) {
        // Flow PKCE (supabase-js récent) : l'app reçoit ?code=... à échanger
        const codeMatch = result.url.match(/[?&]code=([^&#]+)/);
        if (codeMatch) {
          const { error } = await supabase.auth.exchangeCodeForSession(
            decodeURIComponent(codeMatch[1])
          );
          if (error) throw error;
          return;
        }
        // Fallback flow implicite : tokens dans le fragment (#access_token=...)
        const paramMatch = (name: string) => {
          const m = result.url!.match(new RegExp(`[#?&]${name}=([^&#]+)`));
          return m ? decodeURIComponent(m[1]) : null;
        };
        const access_token = paramMatch('access_token');
        const refresh_token = paramMatch('refresh_token');
        if (access_token && refresh_token) {
          const { error } = await supabase.auth.setSession({
            access_token,
            refresh_token,
          });
          if (error) throw error;
        }
      }
    } catch (err: any) {
      Alert.alert('Erreur Google', err.message ?? 'Une erreur est survenue.');
    } finally {
      setLoading(false);
    }
  }

  async function handleApple() {
    setLoading(true);
    try {
      const credential = await AppleAuthentication.signInAsync({
        requestedScopes: [
          AppleAuthentication.AppleAuthenticationScope.FULL_NAME,
          AppleAuthentication.AppleAuthenticationScope.EMAIL,
        ],
      });

      if (!credential.identityToken) {
        throw new Error('Jeton Apple manquant.');
      }

      const { error } = await supabase.auth.signInWithIdToken({
        provider: 'apple',
        token: credential.identityToken,
      });
      if (error) throw error;
    } catch (err: any) {
      if (err?.code !== 'ERR_REQUEST_CANCELED') {
        Alert.alert('Erreur Apple', err.message ?? 'Une erreur est survenue.');
      }
    } finally {
      setLoading(false);
    }
  }

  // ── Check email screen ───────────────────────────────────────────────────────
  if (mode === 'check_email') {
    return (
      <View style={styles.container}>
        <View style={styles.checkContent}>
          <Mascot size={110} mood="excited" />
          <Text style={styles.checkTitle}>Vérifie ta boîte mail</Text>
          <Text style={styles.checkText}>
            Un lien de confirmation t'a été envoyé à{'\n'}
            <Text style={styles.emailHighlight}>{email}</Text>
          </Text>
          <Text style={styles.checkSub}>
            Clique sur le lien pour activer ton compte, puis reviens ici.
          </Text>
          <View style={styles.checkButtons}>
            <Pressable style={styles.primaryButton} onPress={() => setMode('login')}>
              <Text style={styles.primaryButtonText}>J'ai confirmé, me connecter</Text>
            </Pressable>
            <Pressable onPress={() => setMode('welcome')}>
              <Text style={styles.linkText}>← Retour</Text>
            </Pressable>
          </View>
        </View>
      </View>
    );
  }

  // ── Welcome screen ───────────────────────────────────────────────────────────
  if (mode === 'welcome') {
    return (
      <View style={styles.container}>
        <View style={styles.topSection}>
          <Mascot size={140} mood="happy" />
          <Text style={styles.appName}>Rovinna</Text>
          <Text style={styles.tagline}>Découvre le vin, défie tes amis.</Text>
        </View>

        <View style={styles.buttonGroup}>
          {Platform.OS === 'ios' && appleAvailable && (
            <AppleAuthentication.AppleAuthenticationButton
              buttonType={AppleAuthentication.AppleAuthenticationButtonType.CONTINUE}
              buttonStyle={AppleAuthentication.AppleAuthenticationButtonStyle.BLACK}
              cornerRadius={14}
              style={styles.appleAuthButton}
              onPress={handleApple}
            />
          )}

          {/* Google */}
          <SocialButton
            label="Continuer avec Google"
            icon={<GoogleLogo size={20} />}
            onPress={handleGoogle}
            style={styles.socialButton}
            labelStyle={styles.socialLabel}
          />

          <View style={styles.dividerRow}>
            <View style={styles.divider} />
            <Text style={styles.dividerText}>ou</Text>
            <View style={styles.divider} />
          </View>

          <Pressable style={styles.emailButton} onPress={() => setMode('signup')}>
            <Text style={styles.emailButtonText}>S'inscrire avec un email</Text>
          </Pressable>

          <Pressable onPress={() => setMode('login')}>
            <Text style={styles.linkText}>
              Déjà un compte ?{' '}
              <Text style={styles.linkBold}>Se connecter</Text>
            </Text>
          </Pressable>
        </View>

        {loading && (
          <View style={styles.loadingOverlay}>
            <ActivityIndicator color={COLORS.wine} size="large" />
          </View>
        )}
      </View>
    );
  }

  // ── Mot de passe oublié ────────────────────────────────────────────────────
  if (mode === 'reset' || mode === 'reset_sent') {
    return (
      <KeyboardAvoidingView
        style={styles.container}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      >
        <ScrollView
          contentContainerStyle={styles.formScroll}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
        >
          <Pressable style={styles.backButton} onPress={() => setMode('login')}>
            <Text style={styles.backText}>← Retour</Text>
          </Pressable>

          <Mascot size={80} mood="thinking" />

          <Text style={styles.formTitle}>Mot de passe oublié</Text>

          {mode === 'reset_sent' ? (
            <>
              <Text style={[styles.linkText, { lineHeight: 22 }]}>
                Un email vient d'être envoyé à{'\n'}
                <Text style={styles.linkBold}>{email}</Text>
                {'\n'}Clique sur le lien pour choisir un nouveau mot de passe.
              </Text>
              <Pressable
                style={[styles.primaryButton, loading && styles.buttonDisabled]}
                onPress={() => setMode('login')}
                disabled={loading}
              >
                <Text style={styles.primaryButtonText}>Retour à la connexion</Text>
              </Pressable>
            </>
          ) : (
            <>
              <TextInput
                style={styles.input}
                placeholder="Email de ton compte"
                placeholderTextColor={COLORS.muted}
                keyboardType="email-address"
                autoCapitalize="none"
                autoComplete="email"
                value={email}
                onChangeText={setEmail}
              />
              <Pressable
                style={[styles.primaryButton, loading && styles.buttonDisabled]}
                onPress={handlePasswordReset}
                disabled={loading}
              >
                {loading
                  ? <ActivityIndicator color="#fff" />
                  : <Text style={styles.primaryButtonText}>Envoyer le lien</Text>
                }
              </Pressable>
            </>
          )}
        </ScrollView>
      </KeyboardAvoidingView>
    );
  }

  // ── Login / Signup form ──────────────────────────────────────────────────────
  return (
    <KeyboardAvoidingView
      style={styles.container}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
    >
      <ScrollView
        contentContainerStyle={styles.formScroll}
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
      >
        <Pressable style={styles.backButton} onPress={() => setMode('welcome')}>
          <Text style={styles.backText}>← Retour</Text>
        </Pressable>

        <Mascot size={80} mood="neutral" />

        <Text style={styles.formTitle}>
          {mode === 'signup' ? 'Créer un compte' : 'Bon retour 👋'}
        </Text>

        <TextInput
          style={styles.input}
          placeholder="Email"
          placeholderTextColor={COLORS.muted}
          keyboardType="email-address"
          autoCapitalize="none"
          autoComplete="email"
          value={email}
          onChangeText={setEmail}
        />
        <TextInput
          style={styles.input}
          placeholder="Mot de passe"
          placeholderTextColor={COLORS.muted}
          secureTextEntry
          autoComplete={mode === 'signup' ? 'new-password' : 'current-password'}
          value={password}
          onChangeText={setPassword}
        />

        <Pressable
          style={[styles.primaryButton, loading && styles.buttonDisabled]}
          onPress={handleEmailAuth}
          disabled={loading}
        >
          {loading
            ? <ActivityIndicator color="#fff" />
            : <Text style={styles.primaryButtonText}>
                {mode === 'signup' ? 'Créer mon compte' : 'Me connecter'}
              </Text>
          }
        </Pressable>

        <Pressable onPress={() => setMode(mode === 'signup' ? 'login' : 'signup')}>
          <Text style={styles.linkText}>
            {mode === 'signup' ? 'Déjà un compte ? ' : 'Pas encore de compte ? '}
            <Text style={styles.linkBold}>
              {mode === 'signup' ? 'Se connecter' : "S'inscrire"}
            </Text>
          </Text>
        </Pressable>

        {mode === 'login' && (
          <Pressable onPress={() => setMode('reset')}>
            <Text style={styles.linkText}>
              <Text style={styles.linkBold}>Mot de passe oublié ?</Text>
            </Text>
          </Pressable>
        )}
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

// ── Sub-components ─────────────────────────────────────────────────────────────

function SocialButton({
  label,
  icon,
  onPress,
  style,
  labelStyle,
}: {
  label: string;
  icon: React.ReactNode;
  onPress: () => void;
  style?: object;
  labelStyle?: object;
}) {
  return (
    <Pressable style={({ pressed }) => [style, pressed && { opacity: 0.82 }]} onPress={onPress}>
      <View style={styles.socialInner}>
        {icon}
        <Text style={labelStyle}>{label}</Text>
      </View>
    </Pressable>
  );
}

// ── Colors ─────────────────────────────────────────────────────────────────────

const COLORS = {
  bg: '#FBF7F4',
  wine: '#8B0030',
  text: '#1A0008',
  muted: '#9E8A8F',
  border: '#E8D5DB',
  white: '#FFFFFF',
  black: '#000000',
};

// ── Styles ─────────────────────────────────────────────────────────────────────

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.bg,
  },
  topSection: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingTop: 60,
    gap: 10,
  },
  appName: {
    fontFamily: Fonts.display,
    fontSize: 52,
    color: COLORS.wine,
    letterSpacing: 2,
  },
  tagline: {
    fontFamily: Fonts.body,
    fontSize: 15,
    color: COLORS.muted,
    textAlign: 'center',
    lineHeight: 22,
  },
  taglineSmall: {
    fontFamily: Fonts.body,
    fontSize: 13,
    color: COLORS.muted,
    textAlign: 'center',
    lineHeight: 20,
    marginTop: 6,
    paddingHorizontal: 24,
  },
  // Écran vérification email : tout centré dans un seul bloc
  checkContent: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 32,
    gap: 10,
  },
  checkTitle: {
    fontFamily: Fonts.display,
    fontSize: 30,
    color: COLORS.text,
    textAlign: 'center',
    lineHeight: 36,
  },
  checkText: {
    fontFamily: Fonts.body,
    fontSize: 15,
    color: COLORS.muted,
    textAlign: 'center',
    lineHeight: 22,
  },
  checkSub: {
    fontFamily: Fonts.body,
    fontSize: 13,
    color: COLORS.muted,
    textAlign: 'center',
    lineHeight: 20,
  },
  checkButtons: {
    alignSelf: 'stretch',
    gap: 14,
    marginTop: 14,
  },
  emailHighlight: {
    fontFamily: Fonts.bodySemi,
    color: COLORS.wine,
  },
  buttonGroup: {
    paddingHorizontal: 28,
    paddingBottom: 52,
    gap: 14,
  },
  appleAuthButton: {
    width: '100%',
    height: 52,
  },
  // Google button — blanc bordure
  socialButton: {
    backgroundColor: COLORS.white,
    borderWidth: 1.5,
    borderColor: COLORS.border,
    borderRadius: 14,
    paddingVertical: 16,
    paddingHorizontal: 20,
  },
  socialInner: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 12,
  },
  socialLabel: {
    fontFamily: Fonts.bodySemi,
    fontSize: 15,
    color: COLORS.text,
  },
  dividerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  divider: {
    flex: 1,
    height: 1,
    backgroundColor: COLORS.border,
  },
  dividerText: {
    fontFamily: Fonts.body,
    color: COLORS.muted,
    fontSize: 13,
  },
  emailButton: {
    backgroundColor: COLORS.wine,
    borderRadius: 14,
    paddingVertical: 16,
    paddingHorizontal: 20,
    alignItems: 'center',
  },
  emailButtonText: {
    fontFamily: Fonts.bodyBold,
    color: COLORS.white,
    fontSize: 15,
  },
  primaryButton: {
    backgroundColor: COLORS.wine,
    borderRadius: 14,
    paddingVertical: 16,
    paddingHorizontal: 20,
    alignItems: 'center',
    width: '100%',
    marginTop: 4,
  },
  buttonDisabled: {
    opacity: 0.5,
  },
  primaryButtonText: {
    fontFamily: Fonts.bodyBold,
    color: COLORS.white,
    fontSize: 15,
  },
  linkText: {
    fontFamily: Fonts.body,
    textAlign: 'center',
    color: COLORS.muted,
    fontSize: 14,
  },
  linkBold: {
    fontFamily: Fonts.bodyBold,
    color: COLORS.wine,
  },
  loadingOverlay: {
    position: 'absolute',
    inset: 0,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: 'rgba(251,247,244,0.7)',
  },
  // Form
  formScroll: {
    flexGrow: 1,
    paddingHorizontal: 28,
    paddingTop: 60,
    paddingBottom: 40,
    alignItems: 'center',
    gap: 14,
  },
  backButton: {
    alignSelf: 'flex-start',
    marginBottom: 4,
    paddingVertical: 4,
  },
  backText: {
    fontFamily: Fonts.bodySemi,
    color: COLORS.wine,
    fontSize: 15,
  },
  formTitle: {
    fontFamily: Fonts.display,
    fontSize: 34,
    color: COLORS.text,
    textAlign: 'center',
    marginVertical: 4,
  },
  input: {
    width: '100%',
    backgroundColor: COLORS.white,
    borderWidth: 1.5,
    borderColor: COLORS.border,
    borderRadius: 14,
    paddingVertical: 14,
    paddingHorizontal: 18,
    fontSize: 15,
    fontFamily: Fonts.body,
    color: COLORS.text,
  },
});
