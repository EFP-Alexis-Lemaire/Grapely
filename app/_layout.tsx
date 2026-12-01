import { useEffect, useRef, useState } from 'react';
import { ActivityIndicator, View } from 'react-native';
import { Slot, useRouter, useSegments } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import * as Linking from 'expo-linking';
import { supabase } from '@/lib/supabase';
import { useUserStore } from '@/store/useUserStore';
import { useAppFonts } from '@/hooks/useFonts';
import { checkDropsExpiry } from '@/lib/dropsService';
import { syncProviderAvatar } from '@/lib/avatarService';
import {
  hasPremiumEntitlement,
  initRevenueCat,
  loginRevenueCat,
  logoutRevenueCat,
} from '@/lib/revenuecat';
import { initNotificationHandler } from '@/lib/notifications';
import { addNotificationResponseListener } from '@/lib/notifications';
import DropRewardAnimation from '@/components/DropRewardAnimation';
import type { Session } from '@supabase/supabase-js';

export default function RootLayout() {
  const router = useRouter();
  const segments = useSegments();
  const { setAuthenticated, setProfile, logout } = useUserStore();
  const [session, setSession] = useState<Session | null | undefined>(undefined);
  const { loaded: fontsLoaded } = useAppFonts();
  const isNavigating = useRef(false);
  // Clé stable de la route courante : le guard se ré-exécute à chaque
  // navigation (sinon les étapes s'enchaînent sans être re-vérifiées)
  const segKey = segments.join('/');

  // ── Handle deep-link redirect after email confirmation ──────────────────────
  useEffect(() => {
    // Handle the URL when the app is opened from a deep link
    const handleUrl = async (url: string) => {
      if (!url) return;

      const getParam = (name: string) => {
        const m = url.match(new RegExp(`[#?&]${name}=([^&#]+)`));
        return m ? decodeURIComponent(m[1]) : null;
      };

      // Flow PKCE moderne (recovery, OAuth) : ?code=... à échanger
      const code = getParam('code');
      if (code) {
        try {
          await supabase.auth.exchangeCodeForSession(code);
        } catch (_) {}
        if (getParam('type') === 'recovery') {
          router.replace('/auth/reset' as any);
        }
        return;
      }

      // Flow implicite : tokens en query OU en fragment (#access_token=...)
      // (le lien /verify de Supabase renvoie vers redirect_to avec fragment)
      const accessToken = getParam('access_token');
      const refreshToken = getParam('refresh_token');

      if (accessToken && refreshToken) {
        try {
          await supabase.auth.setSession({
            access_token: accessToken,
            refresh_token: refreshToken,
          });
        } catch (_) {}
        if (getParam('type') === 'recovery') {
          router.replace('/auth/reset' as any);
        }
      }
    };

    // App opened from cold start via deep link
    Linking.getInitialURL().then((url) => {
      if (url) handleUrl(url);
    });

    // App already open, receives a deep link
    const sub = Linking.addEventListener('url', ({ url }) => handleUrl(url));
    return () => sub.remove();
  }, []);

  // ── Init RevenueCat (achats intégrés iOS) ───────────────────────────────────
  useEffect(() => {
    initRevenueCat().catch(() => {});
    initNotificationHandler();
  }, []);

  // ── Tap sur une notification → deep link vers le contenu ───────────────────
  useEffect(() => {
    const sub = addNotificationResponseListener((target) => {
      const store = useUserStore.getState();
      switch (target.kind) {
        case 'friend_post':
        case 'mention':
        case 'comment':
        case 'friend_milestone':
          if (target.postId) store.setHighlightPostId(target.postId);
          router.push('/feed' as any);
          break;
        case 'drops_reminder':
        case 'streak_danger':
        case 'event_new':
        case 'commercial':
        default:
          router.push('/(tabs)');
          break;
      }
    });
    return () => sub.remove();
  }, []);

  // ── Listen to Supabase auth changes ─────────────────────────────────────────
  useEffect(() => {
    supabase.auth.getSession().then(({ data: { session: s } }) => {
      setSession(s);
    });

    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, s) => {
      setSession(s);
    });

    return () => subscription.unsubscribe();
  }, []);

  // ── Fetch profile when session changes ──────────────────────────────────────
  useEffect(() => {
    if (session === undefined) return;

    if (!session) {
      logout();
      logoutRevenueCat().catch(() => {});
      return;
    }

    setAuthenticated(true);
    // Lier le user Supabase à RevenueCat (app_user_id) + sync entitlement App Store.
    // Upgrade uniquement : on ne dégrade jamais le flag DB ici (webhook = source
    // de révocation, achats Android = cross-platform légitime).
    loginRevenueCat(session.user.id).catch(() => {});
    hasPremiumEntitlement()
      .then((active) => {
        if (active) useUserStore.getState().updateProfile({ isPremium: true });
      })
      .catch(() => {});

    supabase
      .from('profiles')
      .select('*')
      .eq('id', session.user.id)
      .maybeSingle()
      .then(async ({ data }) => {
        if (data) {
          // Photo choisie par l'utilisateur > avatar du provider stocké dans
          // Supabase Auth (Google/Apple si disponible) > initiales en repli.
          const avatarUrl = await syncProviderAvatar(
            session.user.id,
            session.user,
            data.avatar_url,
          );

          setProfile({
            id: session.user.id,
            email: session.user.email,
            username: data.username ?? '',
            avatarUrl,
            wineLevel: data.wine_level ?? 'debutant',
            favoriteStyles: data.favorite_styles ?? [],
            favoriteRegions: data.favorite_regions ?? [],
            xp: data.xp ?? 0,
            streak: data.streak ?? 0,
            drops: data.drops ?? 0,
            lastActivityDate: data.last_activity_date ?? null,
            streakMilestones: data.streak_milestones ?? [],
            onboardingCompleted: data.onboarding_completed ?? false,
            notifOnboardingDone: data.notif_onboarding_done ?? false,
            currentLessonId: data.current_lesson_id ?? undefined,
            lessonsCompleted: data.lessons_completed ?? [],
            isPremium: data.is_premium ?? false,
            isAdmin: data.is_admin ?? false,
            restrictedUntil: data.restricted_until ?? null,
            lessonProgress: data.lesson_progress ?? {},
            examBadges: data.exam_badges ?? {},
          });

          // Enregistre la dernière connexion pour l'analytics admin (throttlé).
          try {
            const lastLogin = data.last_login_at ? new Date(data.last_login_at).getTime() : 0;
            if (Date.now() - lastLogin > 6 * 3600 * 1000) {
              void supabase
                .from('profiles')
                .update({ last_login_at: new Date().toISOString() })
                .eq('id', session.user.id);
            }
          } catch (_) {}

          // Vérifier expiration des gouttes (reset si absent depuis > 24h)
          try {
            const { drops, streak } = await checkDropsExpiry(session.user.id);
            if (drops !== (data.drops ?? 0) || streak !== (data.streak ?? 0)) {
              setProfile({
                id: session.user.id,
                email: session.user.email,
                username: data.username ?? '',
                avatarUrl,
                wineLevel: data.wine_level ?? 'debutant',
                favoriteStyles: data.favorite_styles ?? [],
                favoriteRegions: data.favorite_regions ?? [],
                xp: data.xp ?? 0,
                streak,
                drops,
                lastActivityDate: data.last_activity_date ?? null,
                streakMilestones: data.streak_milestones ?? [],
                onboardingCompleted: data.onboarding_completed ?? false,
                notifOnboardingDone: data.notif_onboarding_done ?? false,
                currentLessonId: data.current_lesson_id ?? undefined,
                lessonsCompleted: data.lessons_completed ?? [],
                isPremium: data.is_premium ?? false,
             isAdmin: data.is_admin ?? false,
             restrictedUntil: data.restricted_until ?? null,
                lessonProgress: data.lesson_progress ?? {},
                examBadges: data.exam_badges ?? {},
              });
            }
          } catch (_) {}
        }
      });
  }, [session]);

  // ── Guard navigation ─────────────────────────────────────────────────────────
  useEffect(() => {
    if (session === undefined || !fontsLoaded) return;
    if (isNavigating.current) return;

    const inAuth = segments[0] === '(auth)';
    const inOnboarding = segments[0] === '(onboarding)';

    if (!session) {
      if (!inAuth) {
        isNavigating.current = true;
        router.replace('/(auth)');
        setTimeout(() => { isNavigating.current = false; }, 500);
      }
      return;
    }

    // Écran reset password : session de recovery, on ne touche à rien
    if (segments.includes('reset')) {
      isNavigating.current = false;
      return;
    }

    // Déjà dans la bonne zone — ne pas re-naviguer
    if (!inAuth && !inOnboarding) return;

    Promise.all([
      supabase
        .from('profiles')
        .select('username, onboarding_completed, current_lesson_id, notif_onboarding_done')
        .eq('id', session.user.id)
        .maybeSingle(),
      supabase
        .from('private_profiles')
        .select('age_verified')
        .eq('id', session.user.id)
        .maybeSingle(),
    ]).then(([{ data }, { data: priv }]) => {
        if (isNavigating.current) return;
        isNavigating.current = true;

        const navigate = (path: string) => {
          router.replace(path as any);
          setTimeout(() => { isNavigating.current = false; }, 500);
        };

        // Majorité : demandée une seule fois, en premier dans l'onboarding
        const onBirthdate = segments.includes('birthdate');
        if (!priv?.age_verified) {
          if (!onBirthdate) navigate('/(onboarding)/birthdate');
          else isNavigating.current = false;
          return;
        }
        if (onBirthdate) {
          navigate('/(onboarding)/username');
          return;
        }

        if (!data?.username) {
          if (segments[0] !== '(onboarding)') navigate('/(onboarding)/username');
          else isNavigating.current = false;
        } else if (!data?.notif_onboarding_done) {
          // Étape notifications / newsletter (une seule fois à l'inscription)
          const onNotifs = segments.includes('notifs');
          if (!onNotifs) navigate('/(onboarding)/notifs');
          else isNavigating.current = false;
        } else if (!data?.onboarding_completed) {
          if (!inOnboarding) {
            navigate(!data?.current_lesson_id ? '/(onboarding)/chat' : '/(onboarding)/pick-lesson');
          } else isNavigating.current = false;
        } else {
          if (inAuth || inOnboarding) navigate('/(tabs)');
          else isNavigating.current = false;
        }
      });
  }, [session, fontsLoaded, segKey]);

  // ── Loading splash ────────────────────────────────────────────────────────────
  if (session === undefined || !fontsLoaded) {
    return (
      <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center', backgroundColor: '#FBF7F4' }}>
        <ActivityIndicator color="#8B0030" size="large" />
        <StatusBar style="dark" />
      </View>
    );
  }

  return (
    <>
      <Slot />
      <StatusBar style="dark" />
      <GlobalDropAnimation />
    </>
  );
}

// ── Animation gouttes globale ─────────────────────────────────────────────────
// Montée ici pour survivre aux navigations entre écrans

function GlobalDropAnimation() {
  const visible = useUserStore((s) => s.dropAnimVisible);
  const total = useUserStore((s) => s.dropAnimTotal);
  const hideDropAnim = useUserStore((s) => s.hideDropAnim);

  return (
    <DropRewardAnimation
      visible={visible}
      drops={total}
      onHide={hideDropAnim}
    />
  );
}
