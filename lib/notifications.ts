import { Platform } from 'react-native';
import * as Device from 'expo-device';
import Constants from 'expo-constants';
import { supabase } from '@/lib/supabase';

// expo-notifications n'existe pas dans Expo Go (push distant retiré SDK 53)
// → chargement paresseux : l'app démarre partout, le push ne s'active
// qu'en dev build / production.

type NotificationsApi = typeof import('expo-notifications');

let _notif: NotificationsApi | null | undefined;
function getNotifications(): NotificationsApi | null {
  // Expo Go : module absent par design → ne même pas tenter le require
  if (Constants.appOwnership === 'expo') return null;
  if (_notif !== undefined) return _notif;
  try {
    // eslint-disable-next-line @typescript-eslint/no-require-imports
    _notif = require('expo-notifications') as NotificationsApi;
  } catch (_) {
    _notif = null;
  }
  return _notif;
}

export function isPushSupported(): boolean {
  return getNotifications() !== null;
}

// ── Tap sur une notification → navigation (deep link) ───────────────────────
// Le listener appelle le callback avec les data du push, y compris au
// démarrage à froid (tap qui ouvre l'app).

export interface NotifTarget {
  kind: string;
  postId?: string;
  authorId?: string;
}

export function addNotificationResponseListener(
  cb: (target: NotifTarget) => void
): { remove: () => void } {
  const N = getNotifications();
  if (!N) return { remove: () => {} };
  const sub = N.addNotificationResponseReceivedListener((response) => {
    const data = (response.notification.request.content.data ?? {}) as Record<string, unknown>;
    cb({
      kind: String(data.kind ?? ''),
      postId: typeof data.post_id === 'string' ? data.post_id : undefined,
      authorId: typeof data.author_id === 'string' ? data.author_id : undefined,
    });
  });
  return { remove: () => sub.remove() };
}

// ── Notifications : token push, préférences, rappels locaux ─────────────────
// Push distant (amis, mentions, commercial) : via edge functions.
// Rappels temporels (gouttes -3h, série en danger) : notifs locales
// planifiées quand l'app est ouverte (aucun serveur requis).

export type NotifKey =
  | 'commercial'
  | 'drops_reminder'
  | 'friend_post'
  | 'mention'
  | 'comment'
  | 'event_new'
  | 'friend_milestone'
  | 'streak_danger';

export const NOTIF_META: { key: NotifKey; label: string; desc: string }[] = [
  { key: 'friend_post', label: 'Posts de mes amis', desc: 'Quand un ami partage sur son mur' },
  { key: 'mention', label: 'Mentions @', desc: 'Quand on me mentionne' },
  { key: 'comment', label: 'Réponses à mes posts', desc: 'Quand on commente mes publications' },
  { key: 'drops_reminder', label: 'Gouttes en danger', desc: 'Rappel 3h avant expiration' },
  { key: 'streak_danger', label: 'Série en danger', desc: 'Rappel du soir si pas d\u2019activité' },
  { key: 'friend_milestone', label: 'Exploits des amis', desc: 'Paliers de série de mes amis' },
  { key: 'event_new', label: 'Événements', desc: 'Nouvelle leçon éphémère disponible' },
  { key: 'commercial', label: 'Offres Grapely', desc: 'Annonces et promotions' },
];

export type NotifPrefs = Record<NotifKey, boolean>;

export const DEFAULT_PREFS: NotifPrefs = {
  commercial: true,
  drops_reminder: true,
  friend_post: true,
  mention: true,
  comment: true,
  event_new: true,
  friend_milestone: true,
  streak_danger: true,
};

export function mergePrefs(raw: any): NotifPrefs {
  return { ...DEFAULT_PREFS, ...(typeof raw === 'object' && raw !== null ? raw : {}) };
}

// ── Handler global (bannières même app ouverte) ─────────────────────────────

export function initNotificationHandler() {
  const N = getNotifications();
  if (!N) return;
  N.setNotificationHandler({
    handleNotification: async () => ({
      shouldPlaySound: true,
      shouldSetBadge: false,
      shouldShowBanner: true,
      shouldShowList: true,
    }),
  });
}

// ── Enregistrement push distant ─────────────────────────────────────────────

export async function registerForPushAsync(userId: string): Promise<string | null> {
  const N = getNotifications();
  if (!N || !Device.isDevice) return null;
  if (Platform.OS === 'android') {
    await N.setNotificationChannelAsync('default', {
      name: 'Grapely',
      importance: N.AndroidImportance.DEFAULT,
    });
  }
  const { status: existing } = await N.getPermissionsAsync();
  let finalStatus = existing;
  if (existing !== 'granted') {
    const { status } = await N.requestPermissionsAsync();
    finalStatus = status;
  }
  if (finalStatus !== 'granted') return null;

  const projectId =
    Constants?.expoConfig?.extra?.eas?.projectId ?? '8f40573b-2d55-4177-8687-a969b0f6bd4d';
  const token = (await N.getExpoPushTokenAsync({ projectId })).data;
  await supabase.from('profiles').update({ push_token: token }).eq('id', userId);
  return token;
}

// ── Préférences ─────────────────────────────────────────────────────────────

export async function saveNotifPrefs(userId: string, prefs: NotifPrefs): Promise<void> {
  const { error } = await supabase
    .from('profiles')
    .update({ notif_prefs: prefs })
    .eq('id', userId);
  if (error) throw error;
}

// ── Rappels locaux ──────────────────────────────────────────────────────────

const DROPS_REMINDER_ID = 'drops-reminder';
const STREAK_DANGER_ID = 'streak-danger';

/** Planifie le rappel 3h avant l'expiration des gouttes (annule le précédent). */
export async function scheduleDropsReminder(expiry: Date): Promise<void> {
  const N = getNotifications();
  if (!N) return;
  try {
    await N.cancelScheduledNotificationAsync(DROPS_REMINDER_ID);
    const fireAt = expiry.getTime() - 3 * 3600 * 1000;
    if (fireAt <= Date.now() + 60000) return; // trop tard, inutile
    await N.scheduleNotificationAsync({
      identifier: DROPS_REMINDER_ID,
      content: {
        title: 'Tes gouttes expirent !',
        body: 'Plus que 3h avant de perdre tes gouttes. Fais une petite leçon !',
        data: { kind: 'drops_reminder' },
      },
      trigger: { type: N.SchedulableTriggerInputTypes.DATE, date: new Date(fireAt) },
    });
  } catch (_) {}
}

/** Rappel du soir (20h) si aucune activité aujourd'hui et série en cours. */
export async function scheduleStreakDanger(hasActivityToday: boolean, streak: number): Promise<void> {
  const N = getNotifications();
  if (!N) return;
  try {
    await N.cancelScheduledNotificationAsync(STREAK_DANGER_ID);
    if (hasActivityToday || streak <= 0) return;
    const evening = new Date();
    evening.setHours(20, 0, 0, 0);
    if (evening.getTime() <= Date.now() + 60000) return;
    await N.scheduleNotificationAsync({
      identifier: STREAK_DANGER_ID,
      content: {
        title: `Ta série de ${streak} jour${streak > 1 ? 's' : ''} est en danger !`,
        body: 'Une petite dégustation ou une leçon pour la garder ?',
        data: { kind: 'streak_danger' },
      },
      trigger: { type: N.SchedulableTriggerInputTypes.DATE, date: evening },
    });
  } catch (_) {}
}
