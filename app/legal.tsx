import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Fonts } from '@/constants/fonts';

type Section = { title: string; content: string };

const PRIVACY: Section[] = [
  {
    title: 'Collecte des données',
    content: 'Rovinna collecte uniquement les données nécessaires au bon fonctionnement de l\'application : adresse e-mail, pseudonyme, préférences de vin, progression dans les leçons et résultats de dégustations. Aucune donnée sensible (bancaire, médicale) n\'est stockée sur nos serveurs.',
  },
  {
    title: 'Utilisation des données',
    content: 'Vos données sont utilisées exclusivement pour :\n• Personaliser votre expérience d\'apprentissage\n• Calculer votre progression et vos statistiques\n• Générer des recommandations de vins adaptées\n• Vous envoyer des notifications de rappel (si activé)\n\nRovinna ne vend jamais vos données à des tiers.',
  },
  {
    title: 'Photos et images',
    content: 'Les photos de bouteilles que vous importez sont stockées de façon sécurisée sur nos serveurs Supabase (hébergés dans l\'Union Européenne). Elles sont utilisées uniquement pour l\'analyse IA et l\'affichage dans votre cave personnelle. Vous pouvez les supprimer à tout moment.',
  },
  {
    title: 'Intelligence artificielle',
    content: 'Rovinna utilise l\'API OpenAI (GPT-4o) via nos fonctions serveur pour analyser les bouteilles et guider les dégustations. Les images et textes envoyés à l\'IA sont traités par OpenAI selon leur politique de confidentialité (openai.com/privacy). Les conversations avec Goutte peuvent être conservées dans votre compte afin de permettre l\'historique et peuvent être supprimées depuis l\'application.',
  },
  {
    title: 'Paiements',
    content: 'Sur iOS, les abonnements numériques sont gérés par les achats intégrés Apple. Sur Android, ils sont gérés par la facturation Google Play. Rovinna ne stocke jamais vos informations bancaires.',
  },
  {
    title: 'Vos droits',
    content: 'Conformément au RGPD, vous disposez des droits suivants :\n• Accès à vos données personnelles\n• Rectification des informations inexactes\n• Effacement de votre compte et données\n• Portabilité de vos données\n\nPour exercer ces droits, contactez : support@rovinna.be',
  },
  {
    title: 'Cookies et traceurs',
    content: 'Rovinna n\'utilise pas de cookies publicitaires. Des identifiants techniques anonymes sont utilisés pour maintenir votre session et améliorer les performances de l\'application.',
  },
  {
    title: 'Contact DPO',
    content: 'Pour toute question relative à la protection de vos données personnelles, contactez notre délégué à la protection des données à : privacy@rovinna.be',
  },
];

const TERMS: Section[] = [
  {
    title: 'Acceptation des conditions',
    content: 'En utilisant Rovinna, vous acceptez les présentes conditions d\'utilisation. Si vous n\'acceptez pas ces conditions, veuillez ne pas utiliser l\'application.',
  },
  {
    title: 'Description du service',
    content: 'Rovinna est une application d\'apprentissage du vin disponible sur iOS et Android. Elle propose des leçons théoriques, des exercices interactifs, un système de mémorisation par répétition espacée, des dégustations guidées par IA et un suivi de progression gamifié.',
  },
  {
    title: 'Compte utilisateur',
    content: 'Vous êtes responsable de la confidentialité de vos identifiants. Rovinna se réserve le droit de suspendre tout compte en cas d\'utilisation abusive ou de violation des présentes conditions.',
  },
  {
    title: 'Utilisation raisonnable et quotas',
    content: 'Certaines fonctionnalités reposent sur des services d\'intelligence artificielle coûteux (analyses de bouteilles, sommelier, recherche de vins). Pour garantir la qualité du service pour tous et éviter les abus :\n• Des quotas journaliers s\'appliquent (par exemple 30 appels IA par jour en gratuit, davantage en Premium) et une limite de recherches de vins pour les comptes gratuits\n• Tout usage automatisé, massif ou détourné (spam, extraction, contournement des limites) est interdit et peut entraîner la suspension du compte\n• Les limites en vigueur sont indiquées dans l\'application et peuvent évoluer ; les comptes Premium bénéficient de quotas élargis',
  },
  {
    title: 'Abonnement Premium',
    content: 'L\'abonnement Premium est proposé en formule mensuelle ou annuelle. Sur iOS, le paiement, le renouvellement et l\'annulation sont gérés par l\'App Store. Sur les autres plateformes prises en charge, la gestion peut passer par le portail du prestataire de paiement.',
  },
  {
    title: 'Contenu et droits de propriété intellectuelle',
    content: 'Tout le contenu pédagogique de Rovinna (leçons, quiz, fiches mémo, visuels) est protégé par le droit d\'auteur. Il est interdit de copier, reproduire ou distribuer ce contenu sans autorisation écrite de Rovinna.',
  },
  {
    title: 'Limitations de responsabilité',
    content: 'Rovinna est une application éducative. Les recommandations de vins et les analyses IA sont fournies à titre indicatif et ne constituent pas un avis d\'expert certifié. Rovinna ne peut être tenu responsable des décisions d\'achat basées sur ces recommandations.',
  },
  {
    title: 'Consommation responsable',
    content: 'Rovinna promeut la connaissance et la dégustation responsable du vin. L\'abus d\'alcool est dangereux pour la santé. L\'application est réservée aux personnes majeures et autorisées à consulter du contenu lié à l\'alcool dans leur pays.',
  },
  {
    title: 'Modification des conditions',
    content: 'Rovinna se réserve le droit de modifier ces conditions à tout moment. Les utilisateurs seront notifiés par e-mail ou notification in-app en cas de changement significatif.',
  },
  {
    title: 'Droit applicable',
    content: 'Les présentes conditions sont régies par le droit français. Tout litige sera soumis à la juridiction compétente de Paris.',
  },
];

export default function LegalScreen() {
  const { type } = useLocalSearchParams<{ type: 'privacy' | 'terms' }>();
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const isPrivacy = type === 'privacy';
  const sections = isPrivacy ? PRIVACY : TERMS;
  const title = isPrivacy ? 'Politique de confidentialité' : 'Conditions d\'utilisation';

  return (
    <View style={[styles.container, { paddingTop: insets.top }]}>
      {/* Header */}
      <View style={styles.header}>
        <Pressable style={styles.backBtn} onPress={() => router.back()}>
          <Text style={styles.backBtnText}>←</Text>
        </Pressable>
        <Text style={styles.headerTitle}>{title}</Text>
      </View>

      <ScrollView style={styles.scroll} contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
        <Text style={styles.lastUpdated}>Dernière mise à jour : septembre 2026</Text>

        {sections.map((s, i) => (
          <View key={i} style={styles.section}>
            <Text style={styles.sectionTitle}>{s.title}</Text>
            <Text style={styles.sectionContent}>{s.content}</Text>
          </View>
        ))}

        <View style={styles.footer}>
          <Text style={styles.footerText}>
            Pour toute question : support@rovinna.be{'\n'}
            Rovinna — Application d'apprentissage du vin{'\n'}
            © 2026 Rovinna. Tous droits réservés.
          </Text>
        </View>

        <View style={{ height: 40 }} />
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#FBF7F4' },
  header: {
    flexDirection: 'row', alignItems: 'center', gap: 12,
    paddingHorizontal: 16, paddingVertical: 12,
    backgroundColor: '#fff', borderBottomWidth: 1, borderBottomColor: '#E8D5DB',
  },
  backBtn: {
    width: 34, height: 34, borderRadius: 17,
    backgroundColor: '#E8D5DB', alignItems: 'center', justifyContent: 'center',
  },
  backBtnText: { fontFamily: Fonts.bodyBold, fontSize: 16, color: '#8B0030' },
  headerTitle: { fontFamily: Fonts.bodyBold, fontSize: 16, color: '#1A0008', flex: 1 },
  scroll: { flex: 1 },
  content: { paddingHorizontal: 20, paddingTop: 16, gap: 20 },
  lastUpdated: { fontFamily: Fonts.body, fontSize: 12, color: '#9E8A8F', marginBottom: 4 },
  section: { gap: 8 },
  sectionTitle: { fontFamily: Fonts.bodyBold, fontSize: 15, color: '#1A0008' },
  sectionContent: { fontFamily: Fonts.body, fontSize: 14, color: '#1A0008', lineHeight: 22 },
  footer: {
    backgroundColor: '#fff', borderRadius: 12, padding: 16,
    borderWidth: 1, borderColor: '#E8D5DB', marginTop: 8,
  },
  footerText: { fontFamily: Fonts.body, fontSize: 12, color: '#9E8A8F', lineHeight: 20, textAlign: 'center' },
});
