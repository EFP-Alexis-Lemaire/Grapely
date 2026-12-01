import { Platform } from 'react-native';
import Purchases, {
  LOG_LEVEL,
  type PurchasesOffering,
  type PurchasesPackage,
} from 'react-native-purchases';

// ── Identifiant de l'entitlement à créer dans le dashboard RevenueCat ─────────
// CE MÊME identifiant devra être utilisé pour l'entitlement "premium" relié
// aux produits App Store (mensuel + annuel) dans RevenueCat + App Store Connect.
export const PREMIUM_ENTITLEMENT_ID = 'premium';

const IOS_API_KEY = process.env.EXPO_PUBLIC_REVENUECAT_IOS_KEY ?? '';
const ANDROID_API_KEY = process.env.EXPO_PUBLIC_REVENUECAT_ANDROID_KEY ?? '';

let configured = false;

function platformKey(): string {
  if (Platform.OS === 'ios') return IOS_API_KEY;
  if (Platform.OS === 'android') return ANDROID_API_KEY;
  return '';
}

// Disponible sur iOS et Android quand la clé publique de la plateforme est fournie.
// - Les clés Test Store (`test_...`) ne fonctionnent qu'en debug/simulateur :
//   expédiées dans un build release, elles font crasher le SDK natif au
//   démarrage (cf. doc RevenueCat : jamais de Test Store key en release).
// - En Expo Go, le SDK bascule en Preview API Mode (mocks) — aucun crash.
export function isRevenueCatAvailable(): boolean {
  if (Platform.OS !== 'ios' && Platform.OS !== 'android') return false;
  const key = platformKey();
  if (key.length === 0) return false;
  if (key.startsWith('test_') && !__DEV__) return false;
  return true;
}

export async function initRevenueCat(): Promise<void> {
  if (!isRevenueCatAvailable() || configured) return;
  if (__DEV__) Purchases.setLogLevel(LOG_LEVEL.DEBUG);
  await Purchases.configure({ apiKey: platformKey() });
  configured = true;
}

// Lier l'utilisateur Supabase à RevenueCat pour que le webhook serveur
// puisse rattacher chaque achat au bon profil (app_user_id = supabase user id).
export async function loginRevenueCat(appUserId: string): Promise<void> {
  if (!isRevenueCatAvailable()) return;
  await initRevenueCat();
  try {
    await Purchases.logIn(appUserId);
  } catch (e) {
    console.warn('[RC] logIn:', e);
  }
}

export async function logoutRevenueCat(): Promise<void> {
  if (!isRevenueCatAvailable()) return;
  try {
    await Purchases.logOut();
  } catch (e) {
    console.warn('[RC] logOut:', e);
  }
}

// Source de vérité côté client sur iOS : l'entitlement vérifié par Apple/RC.
// Non falsifiable, contrairement à l'ancien flag DB modifiable côté client.
export async function hasPremiumEntitlement(): Promise<boolean> {
  if (!isRevenueCatAvailable()) return false;
  try {
    const info = await Purchases.getCustomerInfo();
    return typeof info.entitlements.active[PREMIUM_ENTITLEMENT_ID] !== 'undefined';
  } catch (e) {
    console.warn('[RC] getCustomerInfo:', e);
    return false;
  }
}

export async function getDefaultOffering(): Promise<PurchasesOffering | null> {
  if (!isRevenueCatAvailable()) return null;
  try {
    const offerings = await Purchases.getOfferings();
    return offerings.current;
  } catch (e) {
    console.warn('[RC] getOfferings:', e);
    return null;
  }
}

export function findPackage(
  offering: PurchasesOffering,
  plan: 'monthly' | 'yearly'
): PurchasesPackage | undefined {
  const want = plan === 'monthly' ? 'MONTHLY' : 'ANNUAL';
  return (
    offering.availablePackages.find((p) => p.packageType === want) ??
    offering.availablePackages.find((p) =>
      plan === 'monthly' ? /month/i.test(p.identifier) : /annual|year/i.test(p.identifier)
    )
  );
}

// Retourne true si l'entitlement premium est actif après l'achat.
// Lève USER_CANCELLED côté UI si l'utilisateur annule (à ignorer silencieusement).
export async function purchasePackage(pkg: PurchasesPackage): Promise<boolean> {
  const { customerInfo } = await Purchases.purchasePackage(pkg);
  return typeof customerInfo.entitlements.active[PREMIUM_ENTITLEMENT_ID] !== 'undefined';
}

// Exigé par Apple pour toute app avec achats intégrés (Guideline 3.1.1).
export async function restorePurchases(): Promise<boolean> {
  const info = await Purchases.restorePurchases();
  return typeof info.entitlements.active[PREMIUM_ENTITLEMENT_ID] !== 'undefined';
}

// Saisie d'un code promo Apple (offer codes) depuis l'app — iOS uniquement.
// Ouvre la feuille système iOS 14+ ; retourne true si premium actif après.
export async function presentCodeRedemption(): Promise<boolean> {
  if (Platform.OS !== 'ios' || !isRevenueCatAvailable()) return false;
  try {
    await (Purchases as any).presentCodeRedemptionSheet?.();
  } catch (e) {
    // Annulation utilisateur : silencieuse (vérifiée juste après)
  }
  return hasPremiumEntitlement();
}

// ── Fin d'abonnement : date d'expiration + détection annuel ─────────────────
// Sert à prévenir avant la fin (notif locale, sans serveur).

export interface PremiumExpiry {
  expires: Date;
  isAnnual: boolean;
}

export async function getPremiumExpiry(): Promise<PremiumExpiry | null> {
  if (!isRevenueCatAvailable()) return null;
  try {
    const info = await Purchases.getCustomerInfo();
    const ent = info.entitlements.active[PREMIUM_ENTITLEMENT_ID] as
      | { expirationDate?: string | null; productIdentifier?: string }
      | undefined;
    if (!ent?.expirationDate) return null;
    const expires = new Date(ent.expirationDate);
    if (Number.isNaN(expires.getTime())) return null;
    return {
      expires,
      isAnnual: /annual|year/i.test(ent.productIdentifier ?? ''),
    };
  } catch (e) {
    console.warn('[RC] getPremiumExpiry:', e);
    return null;
  }
}
