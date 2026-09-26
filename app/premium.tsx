import { useEffect, useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  Pressable,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { useRouter } from 'expo-router';
import * as WebBrowser from 'expo-web-browser';
import * as Linking from 'expo-linking';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useUserStore } from '@/store/useUserStore';
import { supabase } from '@/lib/supabase';
import {
  findPackage,
  getDefaultOffering,
  isRevenueCatAvailable,
  purchasePackage,
  restorePurchases,
} from '@/lib/revenuecat';
import type { PurchasesOffering } from 'react-native-purchases';
import Mascot from '@/components/Mascot';
import { Fonts } from '@/constants/fonts';

const SUPABASE_URL = process.env.EXPO_PUBLIC_SUPABASE_URL!;
const SUPABASE_ANON = process.env.EXPO_PUBLIC_SUPABASE_ANON_KEY!;
const PRICE_MONTHLY = process.env.EXPO_PUBLIC_STRIPE_PRICE_MONTHLY!;
const PRICE_YEARLY  = process.env.EXPO_PUBLIC_STRIPE_PRICE_YEARLY!;

type Plan = 'monthly' | 'yearly';

const FEATURES = [
  { icon: '📚', title: 'Toutes les leçons',         desc: 'Bourgogne, Bordeaux, Champagne, Alsace et toutes les futures régions' },
  { icon: '🍷', title: 'Dégustations illimitées',    desc: 'Guidées par Goutte IA — analysez autant de bouteilles que vous voulez' },
  { icon: '🤖', title: 'Sommelier IA privé',         desc: 'Conseils personnalisés, photos de bouteilles, accords mets-vins illimités' },
  { icon: '🎓', title: 'Examens & badges',           desc: 'Validez votre niveau sur chaque région et partagez vos badges' },
  { icon: '📊', title: 'Statistiques avancées',      desc: 'Suivez votre progression et vos dégustations dans votre cave' },
  { icon: '🔁', title: 'Mémos illimités',            desc: 'Répétition espacée sur toutes les régions apprises' },
];

export default function PremiumScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { profile, updateProfile } = useUserStore();
  const [selectedPlan, setSelectedPlan] = useState<Plan>('yearly');
  const [loading, setLoading] = useState(false);
  const [offering, setOffering] = useState<PurchasesOffering | null>(null);
  const [offeringLoading, setOfferingLoading] = useState(false);

  const useStoreKit = Platform.OS === 'ios' && isRevenueCatAvailable();

  // Charger l'offre RevenueCat courante (produits App Store) sur iOS
  useEffect(() => {
    if (!useStoreKit) return;
    setOfferingLoading(true);
    getDefaultOffering()
      .then(setOffering)
      .finally(() => setOfferingLoading(false));
  }, [useStoreKit]);

  async function handleSubscribeIOS() {
    if (!offering) {
      Alert.alert(
        'Abonnement iOS en préparation',
        "Les produits App Store ne sont pas encore configurés (App Store Connect + RevenueCat). L'achat intégré sera activé dès leur création.",
      );
      return;
    }
    const pkg = findPackage(offering, selectedPlan);
    if (!pkg) {
      Alert.alert('Offre indisponible', 'Ce plan est introuvable dans le catalogue App Store.');
      return;
    }
    setLoading(true);
    try {
      const active = await purchasePackage(pkg);
      if (active) {
        updateProfile({ isPremium: true });
        Alert.alert(
          '🎉 Bienvenue dans Grapely Premium !',
          'Votre abonnement est actif. Profitez de toutes les fonctionnalités !',
          [{ text: 'Explorer', onPress: () => router.replace('/(tabs)') }]
        );
      }
    } catch (err: any) {
      // Annulation utilisateur : silencieuse. Erreurs réseau/store : message.
      const cancelled =
        err?.userCancelled ||
        err?.code === 'USER_CANCELLED' ||
        err?.code === '1';
      if (!cancelled) {
        Alert.alert('Achat impossible', err?.message ?? 'Réessayez dans un instant.');
      }
    } finally {
      setLoading(false);
    }
  }

  async function handleRestoreIOS() {
    setLoading(true);
    try {
      const active = await restorePurchases();
      if (active) {
        updateProfile({ isPremium: true });
        Alert.alert('✓ Achats restaurés', 'Votre abonnement Premium a été retrouvé !',
          [{ text: 'Super !', onPress: () => router.replace('/(tabs)') }]
        );
      } else {
        Alert.alert('Aucun achat', "Aucun abonnement actif retrouvé sur ce compte Apple.");
      }
    } catch (err: any) {
      Alert.alert('Erreur', err?.message ?? 'Impossible de restaurer les achats.');
    } finally {
      setLoading(false);
    }
  }

  async function handleSubscribe() {
    if (Platform.OS === 'ios') {
      await handleSubscribeIOS();
      return;
    }

    if (!profile?.id) {
      Alert.alert('Erreur', 'Utilisateur non connecté.');
      return;
    }

    const priceId = selectedPlan === 'monthly' ? PRICE_MONTHLY : PRICE_YEARLY;

    console.log('[Premium] plan:', selectedPlan, '| priceId:', priceId, '| userId:', profile.id);

    if (!priceId) {
      Alert.alert('Configuration manquante', 'Les identifiants Stripe ne sont pas chargés. Relance l\'app avec npx expo start --clear.');
      return;
    }

    setLoading(true);

    try {

      // Appel Edge Function
      const resp = await fetch(`${SUPABASE_URL}/functions/v1/create-checkout`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${SUPABASE_ANON}`,
        },
        body: JSON.stringify({
          priceId,
          userId: profile.id,
          email: profile.email,
          successUrl: Linking.createURL('premium/success'),
          cancelUrl: Linking.createURL('premium/cancel'),
        }),
      });

      const data = await resp.json();
      if (!data.url) throw new Error(data.error ?? 'URL de paiement manquante');

      // Ouvrir Stripe Checkout dans le navigateur système
      const result = await WebBrowser.openAuthSessionAsync(
        data.url,
        Linking.createURL('premium'),
      );

      if (result.type === 'success') {
        if (result.url?.includes('success')) {
          Alert.alert(
            'Paiement en cours de validation',
            'Votre abonnement sera active automatiquement apres confirmation du paiement.',
            [{ text: 'Explorer', onPress: () => router.replace('/(tabs)') }]
          );
        }
      } else if (result.type === 'cancel' || result.type === 'dismiss') {
        // L'utilisateur a fermé — vérifier quand même en DB si le paiement a abouti
        const { data } = await supabase
          .from('profiles')
          .select('is_premium')
          .eq('id', profile.id)
          .maybeSingle();

        if (data?.is_premium) {
          updateProfile({ isPremium: true });
          Alert.alert('✓ Premium actif', 'Votre abonnement a bien été activé !',
            [{ text: 'Super !', onPress: () => router.replace('/(tabs)') }]
          );
        }
      }
    } catch (err: any) {
      Alert.alert('Erreur', err.message ?? 'Impossible de lancer le paiement. Réessayez.');
    } finally {
      setLoading(false);
    }
  }

  // Si déjà premium
  if (profile?.isPremium) {
    return (
      <View style={[styles.container, { paddingTop: insets.top + 16 }]}>
        <Pressable style={styles.closeBtn} onPress={() => router.back()}>
          <Text style={styles.closeBtnText}>✕</Text>
        </Pressable>
        <View style={styles.alreadyPremium}>
          <Mascot size={90} mood="excited" />
          <Text style={styles.alreadyTitle}>Vous êtes Premium ! 👑</Text>
          <Text style={styles.alreadySub}>
            Accès illimité à toutes les fonctionnalités Grapely.
          </Text>
          <Pressable style={styles.backBtn} onPress={() => router.back()}>
            <Text style={styles.backBtnText}>← Retour</Text>
          </Pressable>
        </View>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <ScrollView
        contentContainerStyle={[styles.scroll, { paddingTop: insets.top + 16 }]}
        showsVerticalScrollIndicator={false}
      >
        {/* Close */}
        <Pressable style={styles.closeBtn} onPress={() => router.back()}>
          <Text style={styles.closeBtnText}>✕</Text>
        </Pressable>

        {/* Hero */}
        <View style={styles.hero}>
          <Mascot size={80} mood="excited" />
          <Text style={styles.heroTitle}>Grapely Premium</Text>
          <Text style={styles.heroSub}>
            Devenez un expert du vin. À votre rythme, avec votre sommelier IA personnel.
          </Text>
        </View>

        {/* Plans — prix réels App Store quand disponibles, tarifs indicatifs sinon */}
        <View style={styles.plansRow}>
          {/* Mensuel */}
          <Pressable
            style={[styles.planCard, selectedPlan === 'monthly' && styles.planCardSelected]}
            onPress={() => setSelectedPlan('monthly')}
          >
            <Text style={styles.planName}>Mensuel</Text>
            <Text style={styles.planPrice}>
              {useStoreKit && offering && findPackage(offering, 'monthly')
                ? findPackage(offering, 'monthly')!.product.priceString
                : '4,99€'}
            </Text>
            <Text style={styles.planPeriod}>par mois</Text>
          </Pressable>

          {/* Annuel — mis en avant */}
          <Pressable
            style={[styles.planCard, styles.planCardYearly, selectedPlan === 'yearly' && styles.planCardYearlySelected]}
            onPress={() => setSelectedPlan('yearly')}
          >
            <View style={styles.bestValueBadge}>
              <Text style={styles.bestValueText}>MEILLEURE OFFRE</Text>
            </View>
            <Text style={[styles.planName, { color: '#fff' }]}>Annuel</Text>
            <Text style={[styles.planPrice, { color: '#fff' }]}>
              {useStoreKit && offering && findPackage(offering, 'yearly')
                ? findPackage(offering, 'yearly')!.product.priceString
                : '34,99€'}
            </Text>
            <Text style={[styles.planPeriod, { color: 'rgba(255,255,255,0.7)' }]}>par an</Text>
            <View style={styles.savingsBadge}>
              <Text style={styles.savingsText}>Économisez 42%</Text>
            </View>
            <Text style={styles.planMonthly}>soit 2,91€/mois</Text>
          </Pressable>
        </View>

        {/* Fonctionnalités */}
        <View style={styles.featuresSection}>
          <Text style={styles.featuresTitle}>Tout ce qui est inclus</Text>
          {FEATURES.map((f, i) => (
            <View key={i} style={styles.featureRow}>
              <Text style={styles.featureIcon}>{f.icon}</Text>
              <View style={{ flex: 1 }}>
                <Text style={styles.featureTitle}>{f.title}</Text>
                <Text style={styles.featureDesc}>{f.desc}</Text>
              </View>
            </View>
          ))}
        </View>

        {/* Garantie */}
        <View style={styles.guarantee}>
          <Text style={styles.guaranteeText}>
            {Platform.OS === 'ios'
              ? "🔒 Paiement sécurisé par l'App Store · Géré dans Réglages Apple · Sans engagement"
              : '🔒 Paiement sécurisé par Stripe · Annulation à tout moment · Sans engagement'}
          </Text>
        </View>

        {/* Restaurer les achats — exigé par Apple (Guideline 3.1.1) */}
        {Platform.OS === 'ios' && useStoreKit && (
          <Pressable style={styles.restoreBtn} onPress={handleRestoreIOS} disabled={loading}>
            <Text style={styles.restoreBtnText}>Restaurer les achats</Text>
          </Pressable>
        )}

        <View style={{ height: 120 }} />
      </ScrollView>

      {/* CTA fixe en bas */}
      <View style={[styles.footer, { paddingBottom: insets.bottom + 16 }]}>
        <Pressable
          style={[styles.subscribeBtn, loading && { opacity: 0.7 }]}
          onPress={handleSubscribe}
          disabled={loading}
        >
          {loading || offeringLoading ? (
            <ActivityIndicator color="#fff" />
          ) : (
            <>
              <Text style={styles.subscribeBtnText}>
                {selectedPlan === 'yearly'
                  ? `Commencer — ${useStoreKit && offering && findPackage(offering, 'yearly') ? findPackage(offering, 'yearly')!.product.priceString : '34,99€'}/an`
                  : `Commencer — ${useStoreKit && offering && findPackage(offering, 'monthly') ? findPackage(offering, 'monthly')!.product.priceString : '4,99€'}/mois`}
              </Text>
              <Text style={styles.subscribeBtnSub}>
                {selectedPlan === 'yearly'
                  ? 'Économisez 42% par rapport au mensuel'
                  : 'Annulation à tout moment'}
              </Text>
            </>
          )}
        </Pressable>

        <Text style={styles.footerNote}>
          En vous abonnant vous acceptez nos CGV.
        </Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#FBF7F4' },
  scroll: { paddingHorizontal: 20, paddingBottom: 20 },

  closeBtn: {
    alignSelf: 'flex-start', marginBottom: 16,
    width: 34, height: 34, borderRadius: 17,
    backgroundColor: '#E8D5DB', alignItems: 'center', justifyContent: 'center',
  },
  closeBtnText: { fontFamily: Fonts.bodyBold, fontSize: 13, color: '#8B0030' },

  // Hero
  hero: { alignItems: 'center', gap: 8, marginBottom: 28 },
  heroTitle: { fontFamily: Fonts.display, fontSize: 34, color: '#1A0008' },
  heroSub: { fontFamily: Fonts.body, fontSize: 15, color: '#9E8A8F', textAlign: 'center', lineHeight: 22 },

  // Plans
  plansRow: { flexDirection: 'row', gap: 12, marginBottom: 28 },

  planCard: {
    flex: 1, borderRadius: 16, borderWidth: 2, borderColor: '#E8D5DB',
    backgroundColor: '#fff', padding: 14, alignItems: 'center', gap: 4,
    position: 'relative',
  },
  planCardSelected: { borderColor: '#8B0030' },

  planCardYearly: {
    flex: 1.3, backgroundColor: '#1A0008', borderColor: '#1A0008',
  },
  planCardYearlySelected: { borderColor: '#C0A060' },

  planName: { fontFamily: Fonts.bodyBold, fontSize: 14, color: '#1A0008' },
  planPrice: { fontFamily: Fonts.display, fontSize: 28, color: '#1A0008' },
  planPeriod: { fontFamily: Fonts.body, fontSize: 12, color: '#9E8A8F' },

  bestValueBadge: {
    backgroundColor: '#C0A060', borderRadius: 6,
    paddingHorizontal: 8, paddingVertical: 3, marginBottom: 6,
  },
  bestValueText: { fontFamily: Fonts.bodyBold, fontSize: 9, color: '#1A0008', letterSpacing: 0.5 },

  savingsBadge: {
    backgroundColor: 'rgba(255,255,255,0.15)', borderRadius: 10,
    paddingHorizontal: 10, paddingVertical: 3, marginTop: 4,
  },
  savingsText: { fontFamily: Fonts.bodyBold, fontSize: 11, color: '#C0A060' },
  planMonthly: { fontFamily: Fonts.body, fontSize: 11, color: 'rgba(255,255,255,0.55)' },

  // Features
  featuresSection: { gap: 12, marginBottom: 20 },
  featuresTitle: {
    fontFamily: Fonts.bodySemi, fontSize: 12, color: '#9E8A8F',
    textTransform: 'uppercase', letterSpacing: 1, marginBottom: 4,
  },
  featureRow: {
    flexDirection: 'row', gap: 12, alignItems: 'flex-start',
    backgroundColor: '#fff', borderRadius: 12, borderWidth: 1,
    borderColor: '#E8D5DB', padding: 12,
  },
  featureIcon: { fontSize: 22, marginTop: 1 },
  featureTitle: { fontFamily: Fonts.bodyBold, fontSize: 14, color: '#1A0008' },
  featureDesc: { fontFamily: Fonts.body, fontSize: 12, color: '#9E8A8F', marginTop: 2, lineHeight: 17 },

  // Garantie
  guarantee: {
    backgroundColor: '#F0F4F8', borderRadius: 10, padding: 12,
    marginBottom: 8,
  },
  guaranteeText: { fontFamily: Fonts.body, fontSize: 12, color: '#9E8A8F', textAlign: 'center', lineHeight: 18 },
  restoreBtn: {
    alignItems: 'center', paddingVertical: 12, marginBottom: 8,
  },
  restoreBtnText: {
    fontFamily: Fonts.bodySemi, fontSize: 13, color: '#8B0030',
    textDecorationLine: 'underline',
  },

  // Footer
  footer: {
    position: 'absolute', bottom: 0, left: 0, right: 0,
    backgroundColor: '#FBF7F4', paddingHorizontal: 20, paddingTop: 12,
    borderTopWidth: 1, borderTopColor: '#E8D5DB',
  },
  subscribeBtn: {
    backgroundColor: '#8B0030', borderRadius: 14,
    paddingVertical: 16, alignItems: 'center', gap: 3,
  },
  subscribeBtnText: { fontFamily: Fonts.bodyBold, fontSize: 17, color: '#fff' },
  subscribeBtnSub: { fontFamily: Fonts.body, fontSize: 12, color: 'rgba(255,255,255,0.7)' },
  footerNote: { fontFamily: Fonts.body, fontSize: 11, color: '#9E8A8F', textAlign: 'center', marginTop: 8 },

  // Already premium
  alreadyPremium: { flex: 1, alignItems: 'center', justifyContent: 'center', gap: 12, padding: 28 },
  alreadyTitle: { fontFamily: Fonts.display, fontSize: 28, color: '#1A0008' },
  alreadySub: { fontFamily: Fonts.body, fontSize: 15, color: '#9E8A8F', textAlign: 'center' },
  backBtn: { backgroundColor: '#8B0030', borderRadius: 14, paddingVertical: 12, paddingHorizontal: 24, marginTop: 8 },
  backBtnText: { fontFamily: Fonts.bodyBold, fontSize: 14, color: '#fff' },
});
