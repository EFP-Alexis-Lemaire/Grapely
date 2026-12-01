import { useEffect, useRef, useState } from 'react';
import {
  ActivityIndicator, Alert, Animated, Image, KeyboardAvoidingView, Modal, Pressable,
  ScrollView, StyleSheet, Text, TextInput, View,
} from 'react-native';
import * as ImagePicker from 'expo-image-picker';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { supabase } from '@/lib/supabase';
import { useUserStore } from '@/store/useUserStore';
import { LESSONS } from '@/data/lessons';
import { getWineSuggestions } from '@/data/wineSuggestions';
import { Fonts } from '@/constants/fonts';
import Mascot from '@/components/Mascot';
import MarkdownText from '@/components/MarkdownText';
import WineAutocomplete from '@/components/WineAutocomplete';
import {
  createTastingSession, saveTastingBottle, completeTastingSession,
  canTasteForFree, analyzeBottleByName,
  type TastingBottle, type BottleAnalysis,
} from '@/lib/tastingService';
import { getChatText, type ChatMessage } from '@/lib/aiService';
import { shareTastingFinished } from '@/lib/feedService';
import { triggerDropReward } from '@/lib/dropsService';
import { uploadPhoto } from '@/lib/photoUpload';
import { CameraIcon, CrownIcon, GlassIcon, PenIcon } from '@/components/UiIcons';

type Step = 'freemium_gate' | 'suggest' | 'identify' | 'tasting' | 'recap' | 'saving';

// ── Étapes de la dégustation guidée (ordre strict) ───────────────────────────
const TASTING_STEPS: {
  name: string; label: string; template: string; emoji: string;
  next: string | null; instruction: string | null;
}[] = [
  { name: 'Œil',      label: '👁️ Œil',      template: 'La couleur est ',        emoji: '👁️', next: 'Nez',       instruction: 'Maintenant le nez. Approche le verre, ne l\'agite pas encore. Quels arômes perçois-tu en premier ?' },
  { name: 'Nez',      label: '👃 Nez',      template: 'Je sens ',               emoji: '👃', next: 'Agitation', instruction: 'Maintenant agite doucement le verre 5 secondes et renifle à nouveau. De nouveaux arômes apparaissent-ils ?' },
  { name: 'Agitation',label: '🌀 Agitation',template: 'Après agitation, ',      emoji: '🌀', next: 'Bouche',    instruction: 'Prends une petite gorgée, fais-la tourner en bouche 5 secondes. Que ressens-tu ? (acidité, tanins, corps, chaleur...)' },
  { name: 'Bouche',   label: '👄 Bouche',   template: 'En bouche je ressens ',  emoji: '👄', next: 'Finale',    instruction: 'Avale (ou recrache). Combien de temps les arômes persistent-ils ? C\'est la finale. Longue ? Courte ? Quels arômes restent ?' },
  { name: 'Finale',   label: '⏱️ Finale',   template: 'La finale est ',         emoji: '⏱️', next: null,        instruction: null },
];

// ── Détection région depuis texte OCR ────────────────────────────────────────

function detectRegionFromText(text: string, courseId: string): boolean {
  if (courseId === 'libre') return true;
  const t = text.toLowerCase();

  const REGION_KEYWORDS: Record<string, string[]> = {
    bourgogne: [
      'bourgogne', 'burgundy', 'chablis', 'beaune', 'nuits', 'gevrey',
      'chambolle', 'pommard', 'meursault', 'puligny', 'chassagne',
      'mâcon', 'macon', 'pouilly-fuissé', 'romanée', 'vosne',
      'monthélie', 'volnay', 'auxey', 'saint-romain', 'mercurey',
    ],
    bordeaux: [
      'bordeaux', 'château', 'chateau', 'médoc', 'medoc', 'pomerol',
      'saint-émilion', 'saint-emilion', 'margaux', 'pauillac', 'graves',
      'sauternes', 'listrac', 'moulis', 'fronsac', 'blaye', 'bourg',
    ],
    champagne: ['champagne', 'reims', 'épernay', 'moët', 'veuve', 'krug'],
    alsace: ['alsace', 'alsacien', 'riesling', 'gewurz', 'strasbourg', 'colmar'],
    rhone: ['rhône', 'rhone', 'châteauneuf', 'chateauneuf', 'hermitage', 'côtes du rhône', 'gigondas', 'vacqueyras'],
  };

  const courseKeywords = REGION_KEYWORDS[courseId] ?? [];

  // Si on trouve un mot-clé de la bonne région → match
  if (courseKeywords.some(k => t.includes(k))) return true;

  // Si on trouve un mot-clé d'UNE AUTRE région → pas match
  for (const [region, keywords] of Object.entries(REGION_KEYWORDS)) {
    if (region === courseId) continue;
    if (keywords.some(k => t.includes(k))) return false;
  }

  // Pas de détection claire → on laisse passer (benefit of the doubt)
  return true;
}

export default function TastingScreen() {
  const { courseId, wine } = useLocalSearchParams<{ courseId: string; wine?: string }>();
  const prefillWine = typeof wine === 'string' ? wine.trim() : '';
  const autoStartedRef = useRef(false);
  const router = useRouter();
  const { profile, updateProfile } = useUserStore();

  const lesson = LESSONS.find(l => l.id === courseId);
  const isFree = courseId === 'libre' || courseId === undefined;
  const color = isFree ? '#8B0030' : (lesson?.color ?? '#8B0030');
  const suggestions = getWineSuggestions(courseId ?? 'libre');

  const [step, setStep] = useState<Step>('suggest');
  const [tastingStep, setTastingStep] = useState(0);
  const [loading, setLoading] = useState(true);
  const [sessionId, setSessionId] = useState<string | null>(null);

  // Identification bouteille
  const [wineName, setWineName] = useState('');
  const [photoUri, setPhotoUri] = useState<string | null>(null);
  const [photoB64, setPhotoB64] = useState<string | null>(null);
  const [identifyLoading, setIdentifyLoading] = useState(false);
  const [bottleConfirmed, setBottleConfirmed] = useState<string | null>(null); // nom confirmé par IA
  const [bottleAnalysis, setBottleAnalysis] = useState<BottleAnalysis | null>(null);

  // Partage (choix du client avant sauvegarde)
  const [shareOnWall, setShareOnWall] = useState(true);
  const [sharePhoto, setSharePhoto] = useState(true);

  // Dégustation
  const [userNotes, setUserNotes] = useState('');
  const [chatHistory, setChatHistory] = useState<{ role: 'user' | 'goutte'; text: string }[]>([]);
  const [chatLoading, setChatLoading] = useState(false);
  const [stepNotes, setStepNotes] = useState<Record<string, string>>({});

  // Note finale
  const [stars, setStars] = useState(0);
  const [saving, setSaving] = useState(false);

  // Récap final (après "Terminer") : commentaire + partage
  const [recapComment, setRecapComment] = useState('');

  // Mode libre : Goutte analyse sans suivre les 5 étapes
  const [freeMode, setFreeMode] = useState(false);

  const [editingName, setEditingName] = useState(false);
  const [editNameValue, setEditNameValue] = useState('');
  const [manualWineVisible, setManualWineVisible] = useState(false);
  const [manualWineValue, setManualWineValue] = useState('');
  const scrollRef = useRef<ScrollView>(null);
  const fadeAnim = useRef(new Animated.Value(0)).current;

  // Vin envoyé depuis la cave : on pré-remplit et on lance directement la dégustation.
  useEffect(() => {
    if (prefillWine) setWineName(prefillWine);
  }, [prefillWine]);

  useEffect(() => {
    checkAccess();
  }, []);

  useEffect(() => {
    Animated.timing(fadeAnim, { toValue: 1, duration: 300, useNativeDriver: true }).start();
  }, [step]);

  async function checkAccess() {
    if (!profile?.id) { setLoading(false); return; }
    const canTaste = await canTasteForFree(profile.id);
    setLoading(false);
    if (!canTaste && !profile.isPremium) {
      setStep('freemium_gate');
      return;
    }
    // Créer la session
    try {
      const id = await createTastingSession(profile.id, courseId!, 1);
      setSessionId(id);
      if (prefillWine && !autoStartedRef.current) {
        autoStartedRef.current = true;
        void startTasting(prefillWine);
      }
    } catch (err) {
      console.error('createTastingSession error:', err);
    }
    // Dégustation libre : pas de suggestions de vins. On passe directement à
    // l'identification (photo d'étiquette ou saisie manuelle).
    if (isFree && !prefillWine) setStep('identify');
  }

  // ── Construire le message d'intro de Goutte (validation région + note IA) ──
  async function buildIntroMessage(name: string, analysis: any): Promise<string> {
    const regionLabels: Record<string, string> = {
      bourgogne: 'Bourgogne', bordeaux: 'Bordeaux', champagne: 'Champagne',
      alsace: 'Alsace', rhone: 'Vallée du Rhône', bases: 'France',
    };
    const expectedRegion = regionLabels[courseId ?? ''] ?? 'la région étudiée';
    const isMatch = isFree ? true : analysis?.is_region_match !== false;

    let regionNote = '';
    if (isFree) {
      regionNote = `\n\n✅ **Dégustation libre — aucune contrainte de région, on se fait plaisir !**`;
    } else if (!isMatch) {
      regionNote = `\n\n⚠️ **Ce vin n'est pas de ${expectedRegion}** — il vient de ${analysis?.detected_region ?? 'une autre région'}. Tu peux quand même le déguster, mais ça ne correspond pas à ta leçon en cours.`;
    } else {
      regionNote = `\n\n✅ **Parfait pour ta leçon ${expectedRegion} !**`;
    }

    // Note IA sur 5
    let aiRating = '';
    try {
      const t = await getChatText({
          messages: [{
            role: 'user',
            content: `Sommelier expert : note ce vin sur 5 étoiles (qualité/rapport qualité-prix) : "${name}". Format : "Note : X/5 ⭐ — [raison en 8 mots max]". Sois honnête. Pas de spoiler sur les arômes.`,
          }],
          max_tokens: 50,
      });
      if (t) aiRating = `\n${t}`;
    } catch (_) {}

    const temp = analysis?.serving_temp ? `\n🌡️ **Température de service : ${analysis.serving_temp}**` : '';

    const cta = `

---
Je vais te guider étape par étape. On commence par **l'œil** 👁️

Verse le vin dans ton verre (rempli au tiers). Incline-le légèrement sur un fond blanc.
👉 Dis-moi : quelle est la couleur ? Est-elle intense ou pâle ? Vois-tu des reflets ?`;

    return `J'ai trouvé : **${name}**${analysis?.detected_appellation ? ` — ${analysis.detected_appellation}` : ''}${analysis?.detected_vintage ? ` ${analysis.detected_vintage}` : ''} 🍷${regionNote}${aiRating}${temp}${cta}`;
  }

  // ── Identifier et démarrer la dégustation ────────────────────────────────
  async function startTasting(name: string) {
    if (!name.trim()) return;
    setIdentifyLoading(true);
    try {
      const analysis = await analyzeBottleByName(name.trim(), courseId!);
      const finalName = analysis.wine_name ?? name.trim();
      setBottleConfirmed(finalName);
      setBottleAnalysis(analysis);
      setStepNotes({});
      const intro = await buildIntroMessage(finalName, analysis);
      setChatHistory([{ role: 'goutte', text: intro }]);
      setTastingStep(0);
      setStep('tasting');
    } catch (err: any) {
      setBottleConfirmed(name.trim());
      setBottleAnalysis(null);
      setStepNotes({});
      const intro = await buildIntroMessage(name.trim(), null);
      setChatHistory([{ role: 'goutte', text: intro }]);
      setTastingStep(0);
      setStep('tasting');
    } finally {
      setIdentifyLoading(false);
    }
  }

  async function handlePickSuggestion(s: { name: string }) {
    setWineName(s.name);
    await startTasting(s.name);
  }

  // ── Identifier la bouteille par nom ──────────────────────────────────────
  async function handleIdentifyByName() {
    if (!wineName.trim()) return;
    await startTasting(wineName);
  }

  // ── Photo de bouteille : choix caméra / galerie ─────────────────────────────
  function handlePickPhoto() {
    Alert.alert('Scanner l\'étiquette', 'Comment veux-tu capturer la bouteille ?', [
      { text: 'Annuler', style: 'cancel' },
      { text: 'Prendre une photo', onPress: () => void handleCameraPhoto() },
      { text: 'Choisir dans la galerie', onPress: () => void handleLibraryPhoto() },
    ]);
  }

  async function handleCameraPhoto() {
    const { status } = await ImagePicker.requestCameraPermissionsAsync();
    if (status !== 'granted') {
      Alert.alert('Permission requise', "Autorise l'accès à ton appareil photo.");
      return;
    }
    const result = await ImagePicker.launchCameraAsync({
      allowsEditing: true, quality: 0.5, base64: true,
    });
    if (result.canceled || !result.assets[0]) return;
    await analyzeLabel(result.assets[0]);
  }

  async function handleLibraryPhoto() {
    const { status } = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (status !== 'granted') {
      Alert.alert('Permission requise', "Autorise l'accès à ta galerie.");
      return;
    }
    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ['images'], allowsEditing: true, quality: 0.5, base64: true,
    });
    if (result.canceled || !result.assets[0]) return;
    await analyzeLabel(result.assets[0]);
  }

  async function analyzeLabel(asset: { uri: string; base64?: string | null }) {
    setPhotoUri(asset.uri);
    setPhotoB64(asset.base64 ?? null);
    if (asset.base64) {
      setIdentifyLoading(true);
      try {
        const text = await getChatText({
            messages: [{
              role: 'user',
              content: [
                { type: 'text', text: 'Lis cette étiquette de bouteille de vin. Donne uniquement : NOM DU VIN | MILLÉSIME | APPELLATION. Exemple : "Chablis Réserve de Vaudon | 2022 | Chablis AOC". Si illisible, réponds "inconnu".' },
                { type: 'image_url', image_url: { url: `data:image/jpeg;base64,${asset.base64}`, detail: 'auto' } },
              ],
            }],
            max_tokens: 80,
        });
        const cleanText = text.trim();

        if (cleanText && cleanText.toLowerCase() !== 'inconnu') {
          const parts = cleanText.split('|');
          const name = parts[0]?.trim() ?? text;
          const appellation = parts[2]?.trim() ?? '';
          setWineName(name);
          setBottleConfirmed(name);
          setStepNotes({});

          // Détecter la région depuis le texte OCR
          const ocrRegionMatch = detectRegionFromText(cleanText, courseId!);
          const mockAnalysis = appellation ? {
            is_region_match: ocrRegionMatch,
            detected_region: appellation,
          } : null;

          // Analyse complète par nom : sert aussi de fiche détaillée dans
          // l'historique (région, appellation, arômes, accords, température).
          let analysis: BottleAnalysis | null = null;
          try {
            analysis = await analyzeBottleByName(name, courseId!);
            setBottleAnalysis(analysis);
          } catch {
            setBottleAnalysis(null);
          }

          const intro = await buildIntroMessage(name, analysis ?? mockAnalysis);
          setChatHistory([{ role: 'goutte', text: intro }]);
          setTastingStep(0);
          setStep('tasting');
        } else {
          // Lecture impossible → rester sur identify avec le champ pré-rempli
          Alert.alert(
            "Étiquette difficile à lire",
            "Je n'ai pas réussi à lire l'étiquette clairement. Saisis le nom du vin.",
          );
        }
      } catch (err) {
        Alert.alert('Erreur', "Impossible d'analyser la photo. Saisis le nom.");
      } finally {
        setIdentifyLoading(false);
      }
    }
  }

    // ── Envoyer un message à Goutte ───────────────────────────────────────────
  async function handleSendMessage() {
    if (!userNotes.trim() || chatLoading) return;
    const msg = userNotes.trim();
    setUserNotes('');
    if (!freeMode) {
      const stepName = TASTING_STEPS[Math.min(tastingStep, TASTING_STEPS.length - 1)]?.name;
      if (stepName) setStepNotes((prev) => ({ ...prev, [stepName]: msg }));
    }

    const newHistory = [...chatHistory, { role: 'user' as const, text: msg }];
    setChatHistory(newHistory);
    setChatLoading(true);

    // ── Mode libre : analyse sans les 5 étapes ─────────────────────────────
    if (freeMode) {
      try {
        const reply = await getChatText({
          messages: [
            {
              role: 'system',
              content: `Tu es Goutte, le sommelier IA de Rovinna — une app d'apprentissage du vin.\nVin : ${bottleConfirmed ?? 'inconnu'} | Région leçon : ${courseId ?? 'France'}.\nMODE LIBRE : l'utilisateur décrit ce qu'il veut, sans étapes imposées. Analyse ses impressions avec honnêteté (corrige si impossible pour ce vin), 1 fait pédagogique court, puis 1 question pour approfondir.\nRÈGLES : MAX 110 mots. Français. Ton chaleureux mais HONNÊTE. Ne révèle pas tout d'un coup.\nMISE EN FORME : jamais de titres avec # ou ###, gras (**) uniquement pour les noms et chiffres clés, listes courtes (3-5 puces max), 2 emojis max.`,
            },
            ...newHistory.map((m): ChatMessage => ({
              role: m.role === 'goutte' ? 'assistant' : 'user',
              content: m.text,
            })),
          ],
          max_tokens: 220,
          temperature: 0.75,
        }) || 'Je réfléchis... 🍷';
        setChatHistory((h) => [...h, { role: 'goutte', text: reply }]);
        setTimeout(() => scrollRef.current?.scrollToEnd({ animated: true }), 100);
      } catch (err) {
        setChatHistory((h) => [...h, { role: 'goutte', text: 'Oups, je suis indisponible. Réessaie !' }]);
      } finally {
        setChatLoading(false);
      }
      return;
    }

    // ── Mode guidé (5 étapes strictes) ──────────────────────────────────────
    // Étape courante — progression STRICTE (Œil → Nez → Agitation → Bouche → Finale)
    const currentIndex = Math.min(tastingStep, TASTING_STEPS.length - 1);
    const currentStep = TASTING_STEPS[currentIndex];
    const nextStep = currentStep?.next ? TASTING_STEPS.find(s => s.name === currentStep.next) : null;

    try {
      const systemPrompt = `Tu es Goutte, le sommelier IA de Rovinna — une app d'apprentissage du vin.

Vin : ${bottleConfirmed ?? 'inconnu'} | Région leçon : ${courseId ?? 'France'} | ÉTAPE EN COURS : ${currentStep.name} (étape ${currentIndex + 1}/${TASTING_STEPS.length}).

RÈGLES ABSOLUES :
1. MAX 110 mots. Français. Ton chaleureux mais HONNÊTE.
2. Tu dois évaluer UNIQUEMENT ce que l'utilisateur vient de décrire pour l'étape "${currentStep.name}".
3. CRITIQUE CONSTRUCTIVE OBLIGATOIRE :
   - Si la description est incorrecte ou impossible pour ce vin → DIS-LE clairement.
   - Ex: "Des arômes tropicaux sur un Pinot Noir ? C'est peu probable — le Pinot Noir donne plutôt de la cerise, de la fraise et du sous-bois."
   - Ne JAMAIS valider une description fausse pour faire plaisir.
   - Si la description est juste → félicite sincèrement et explique POURQUOI c'est juste.
4. 1 fait pédagogique court lié à ce que le client décrit (vrai ou faux).
5. ${nextStep ? `Termine en guidant EXPLICITEMENT vers l'étape suivante "${nextStep.name}" : ${nextStep.instruction}` : 'Conclus : révèle les VRAIS arômes typiques de ce vin + 2 accords mets-vins parfaits'}.
6. Ne saute AUCUNE étape et ne guide jamais vers une étape après "${nextStep?.name ?? 'la fin'}".
7. AVANT LA FINALE : ne révèle PAS les arômes exacts.
8. À LA FINALE (étape ${TASTING_STEPS.length}) : sois un vrai prof — compare point par point la description du client avec les arômes réels du vin.
9. MISE EN FORME : jamais de titres avec # ou ###, gras (**) uniquement pour les noms et chiffres clés, listes courtes (3-5 puces max), 2 emojis max.`;

      const messages: ChatMessage[] = [
        { role: 'system', content: systemPrompt },
        ...newHistory.map((m): ChatMessage => ({
          role: m.role === 'goutte' ? 'assistant' : 'user',
          content: m.text,
        })),
      ];

      const reply = await getChatText({ messages, max_tokens: 180, temperature: 0.75 }) || 'Je réfléchis... 🍷';
      setChatHistory(h => [...h, { role: 'goutte', text: reply }]);
      // Avancer d'une seule étape maximum
      setTastingStep(i => Math.min(i + 1, TASTING_STEPS.length - 1));
      setUserNotes('');
      setTimeout(() => scrollRef.current?.scrollToEnd({ animated: true }), 100);
    } catch (err) {
      setChatHistory(h => [...h, { role: 'goutte', text: 'Oups, je suis indisponible. Réessaie !' }]);
    } finally {
      setChatLoading(false);
    }
  }

  // ── Sauvegarder ───────────────────────────────────────────────────────────
  async function handleSave() {
    if (!profile?.id) { router.replace('/(tabs)'); return; }
    if (stars === 0) {
      Alert.alert('Note requise', 'Choisis une note de 1 à 5 étoiles avant de sauvegarder.');
      return;
    }
    setSaving(true);
    try {
      // Garantir une session : si la création initiale a échoué, on la crée maintenant
      let sid = sessionId;
      if (!sid) {
        try {
          sid = await createTastingSession(profile.id, courseId || 'libre', 1);
          setSessionId(sid);
        } catch (e) {
          console.error('createTastingSession (fallback) error:', e);
        }
      }
      if (!sid) { Alert.alert('Erreur', 'Impossible de créer la session de dégustation.'); return; }

      const allNotes = chatHistory
        .filter(m => m.role === 'user')
        .map(m => m.text).join('\n');
      const aiFeedback = chatHistory
        .filter(m => m.role === 'goutte')
        .slice(-1)[0]?.text ?? '';

      // Notes structurées par étape (Œil / Nez / Bouche) pour la fiche détaillée.
      const stepNote = (name: string) => stepNotes[name]?.trim() || undefined;
      const noseNotes = [stepNote('Nez'), stepNote('Agitation')].filter(Boolean).join('\n') || undefined;
      const mouthNotes = [stepNote('Bouche'), stepNote('Finale')].filter(Boolean).join('\n') || undefined;

      const bottle: TastingBottle = {
        position: 1,
        photoUrl: undefined, // rempli ci-dessous si upload
        wineName: bottleConfirmed ?? undefined,
        aiAnalysis: bottleAnalysis ?? undefined,
        eyeNotes: stepNote('Œil'),
        noseNotes,
        mouthNotes,
        overallNotes: allNotes.trim() || undefined,
        aiFeedback,
        stars: stars || undefined,
        comment: recapComment.trim() || undefined,
        chatTranscript: chatHistory.length > 0 ? chatHistory : undefined,
      };

      // Upload sécurisé de la photo d'étiquette (si le client l'a choisi)
      let publicPhotoUrl: string | null = null;
      if (sharePhoto && photoB64) {
        try {
          publicPhotoUrl = await uploadPhoto({ base64: photoB64, userId: profile.id, prefix: 'tasting' });
          bottle.photoUrl = publicPhotoUrl;
        } catch (uploadErr: any) {
          console.error('photo upload:', uploadErr?.message);
          // La dégustation se sauvegarde quand même, sans photo
        }
      }

      await saveTastingBottle(sid, profile.id, bottle);
      const isFirstFree = !profile.isPremium && ((profile as any).free_tastings_used ?? 0) === 0;
      await completeTastingSession(sid, profile.id, isFirstFree);
      // Dégustation terminée → goutte du jour (streak)
      await triggerDropReward(profile.id);
      // Partager l'achievement dans le feed (si le client l'a choisi)
      if (shareOnWall) {
        await shareTastingFinished(bottleConfirmed ?? null, courseId || 'libre', {
          photoUrl: publicPhotoUrl,
          stars,
          comment: recapComment.trim() || undefined,
          notes: allNotes.trim() || undefined,
          sessionId: sid,
        });
      }
      // Ouvre directement la fiche complète de la dégustation
      router.replace(`/tasting/detail/${sid}` as any);
    } catch (err) {
      Alert.alert('Erreur', 'Impossible de sauvegarder.');
    } finally {
      setSaving(false);
    }
  }

  if (loading) {
    return <View style={styles.center}><ActivityIndicator color={color} size="large" /></View>;
  }

  // ── FREEMIUM GATE ─────────────────────────────────────────────────────────
  if (step === 'freemium_gate') {
    return (
      <View style={styles.center}>
        <Mascot size={80} mood="thinking" />
        <Text style={styles.gateTitle}>Dégustation Premium</Text>
        <Text style={styles.gateSub}>
          Tu as utilisé ta dégustation gratuite{'\n'}
          Passe à Premium pour déguster sans limite.
        </Text>
          <Pressable style={[styles.primaryBtn, { backgroundColor: '#1A0008', flexDirection: 'row', gap: 8, justifyContent: 'center' }]} onPress={() => router.push('/premium' as any)}>
            <CrownIcon size={18} color="#C0A060" />
            <Text style={styles.primaryBtnText}>Passer à Premium</Text>
          </Pressable>
        <Pressable onPress={() => router.back()} style={{ marginTop: 12 }}>
          <Text style={styles.linkText}>← Retour</Text>
        </Pressable>
      </View>
    );
  }

  // ── SUGGESTION DE VINS ────────────────────────────────────────────────────
  if (step === 'suggest') {
    return (
      <Animated.View style={[styles.container, { opacity: fadeAnim }]}>
        <ScrollView contentContainerStyle={styles.scroll} keyboardShouldPersistTaps="handled">
          <Pressable style={styles.closeBtn} onPress={() => router.back()}>
            <Text style={styles.closeBtnText}>✕</Text>
          </Pressable>

          <Mascot size={72} mood="excited" />
          <Text style={styles.pageTitle}>Dégustation</Text>
          <Text style={[styles.pageSubtitle, { color, textAlign: 'center' }]}>
            {isFree ? 'Dégustation libre' : `Leçon : ${lesson?.title ?? courseId}`}
          </Text>
          <Text style={styles.pageDesc}>
            {isFree
              ? 'Aucune leçon en tête ? Choisis un vin parmi ces idées ou photographie ta propre bouteille — Goutte te guide pas à pas.'
              : 'Pour mettre en pratique cette leçon, je te conseille ces vins. Choisis-en un, ou scanne ta propre bouteille.'}
          </Text>

          {suggestions.map((s, i) => (
            <Pressable
              key={i}
              style={styles.suggestCard}
              onPress={() => handlePickSuggestion(s)}
              disabled={identifyLoading}
            >
              <GlassIcon size={22} />
              <View style={{ flex: 1 }}>
                <Text style={styles.suggestName}>{s.name}</Text>
                <Text style={styles.suggestNote}>{s.note}</Text>
              </View>
              {identifyLoading ? (
                <ActivityIndicator size="small" color={color} />
              ) : (
                <Text style={[styles.suggestArrow, { color }]}>→</Text>
              )}
            </Pressable>
          ))}

          <View style={styles.orRow}>
            <View style={styles.orLine} /><Text style={styles.orText}>ou</Text><View style={styles.orLine} />
          </View>

          <Pressable style={[styles.photoBtn, { flexDirection: 'row', gap: 8, justifyContent: 'center' }]} onPress={() => setStep('identify')} disabled={identifyLoading}>
            <CameraIcon size={18} />
            <Text style={styles.photoBtnText}>J'ai une autre bouteille — scanner l'étiquette</Text>
          </Pressable>

          <Pressable
            style={{ marginTop: 16 }}
            onPress={() => router.push('/(tabs)/profile?view=degustations' as any)}
          >
            <Text style={styles.linkText}>Voir mes dégustations passées →</Text>
          </Pressable>
          <View style={{ height: 40 }} />
        </ScrollView>
      </Animated.View>
    );
  }

  // ── IDENTIFIER LA BOUTEILLE ───────────────────────────────────────────────
  if (step === 'identify') {
    return (
      <Animated.View style={[styles.container, { opacity: fadeAnim }]}>
        <ScrollView contentContainerStyle={styles.scroll} keyboardShouldPersistTaps="handled">
          <Pressable style={styles.closeBtn} onPress={() => router.back()}>
            <Text style={styles.closeBtnText}>✕</Text>
          </Pressable>

          <Mascot size={72} mood="excited" />
          <Text style={styles.pageTitle}>Dégustation</Text>
          <Text style={[styles.pageSubtitle, { color, textAlign: 'center' }]}>
            {isFree ? 'Dégustation libre' : (lesson?.title ?? courseId)}
          </Text>
          <Text style={styles.pageDesc}>
            {isFree
              ? 'Dis-moi quel vin tu dégustes ou scanne son étiquette, puis décris tes impressions — Goutte t\'analyse en temps réel.'
              : 'Dis-moi quel vin tu dégustes, puis décris tes impressions — Goutte t\'analyse en temps réel.'}
          </Text>

          {/* Photo */}
          {photoUri && (
            <Image source={{ uri: photoUri }} style={styles.photoPreview} />
          )}

          <View style={styles.identifyCard}>
            <Text style={styles.identifyTitle}>Quel vin tu dégustes ?</Text>

            <WineAutocomplete
              value={wineName}
              onChangeText={setWineName}
              onSubmitEditing={handleIdentifyByName}
              placeholder="Ex : Chablis Drouhin-Vaudon 2022"
            />
            <Text style={styles.identifyHint}>
              L’annuaire Rovinna propose les vins au fil de la frappe — tu peux aussi écrire un nom libre.
            </Text>

            <Pressable
              style={[styles.primaryBtn, { backgroundColor: color }, (!wineName.trim() || identifyLoading) && { opacity: 0.5 }]}
              onPress={handleIdentifyByName}
              disabled={!wineName.trim() || identifyLoading}
            >
              {identifyLoading
                ? <ActivityIndicator color="#fff" />
                : <Text style={styles.primaryBtnText}>Commencer la dégustation →</Text>
              }
            </Pressable>

            <View style={styles.orRow}>
              <View style={styles.orLine} /><Text style={styles.orText}>ou</Text><View style={styles.orLine} />
            </View>

            <Pressable style={[styles.photoBtn, { flexDirection: 'row', gap: 8, justifyContent: 'center' }]} onPress={handlePickPhoto} disabled={identifyLoading}>
              <CameraIcon size={18} />
              <Text style={styles.photoBtnText}>Scanner l'étiquette</Text>
            </Pressable>

            <View style={styles.orRow}>
              <View style={styles.orLine} /><Text style={styles.orText}>ou</Text><View style={styles.orLine} />
            </View>

            <Pressable
              style={[styles.manualWineBtn, { flexDirection: 'row', gap: 8, justifyContent: 'center' }]}
              onPress={() => {
                setManualWineValue('');
                setManualWineVisible(true);
              }}
              disabled={identifyLoading}
            >
              <PenIcon size={18} />
              <Text style={styles.manualWineBtnText}>Écrire le nom du vin</Text>
            </Pressable>
          </View>
          <View style={{ height: 40 }} />
        </ScrollView>
      </Animated.View>
    );
  }

  // ── DÉGUSTATION — CHAT ────────────────────────────────────────────────────
  if (step === 'tasting') {
  return (
    <Animated.View style={[styles.container, { opacity: fadeAnim }]}>
      <KeyboardAvoidingView
        style={{ flex: 1 }}
        behavior="padding"
        keyboardVerticalOffset={0}
      >
      {/* Header */}
      <View style={styles.chatHeader}>
        <Pressable style={styles.navBtn} onPress={() => setStep(isFree ? 'identify' : 'suggest')}>
          <Text style={styles.navBtnText}>←</Text>
        </Pressable>
        <View style={{ flex: 1 }}>
          {editingName ? (
            <View style={styles.editNameRow}>
              <TextInput
                style={styles.editNameInput}
                value={editNameValue}
                onChangeText={setEditNameValue}
                autoFocus
                returnKeyType="done"
                onSubmitEditing={() => {
                  if (editNameValue.trim()) setBottleConfirmed(editNameValue.trim());
                  setEditingName(false);
                }}
              />
              <Pressable onPress={() => {
                if (editNameValue.trim()) setBottleConfirmed(editNameValue.trim());
                setEditingName(false);
              }}>
                <Text style={[styles.editNameSave, { color }]}>✓</Text>
              </Pressable>
            </View>
          ) : (
            <Pressable onPress={() => { setEditNameValue(bottleConfirmed ?? ''); setEditingName(true); }}>
              <Text style={[styles.chatWineName, { color }]} numberOfLines={1}>
                🍷 {bottleConfirmed ?? 'Vin en dégustation'}
                <Text style={styles.editHint}> ✎</Text>
              </Text>
            </Pressable>
          )}
        </View>
        <Pressable onPress={() => router.replace('/(tabs)')}>
          <Text style={styles.leaveText}>Quitter</Text>
        </Pressable>
      </View>

      {/* Messages */}
      <ScrollView
        ref={scrollRef}
        style={styles.chatScroll}
        contentContainerStyle={styles.chatContent}
        keyboardShouldPersistTaps="handled"
      >
        {chatHistory.map((msg, i) => (
          <View key={i} style={[styles.bubble, msg.role === 'user' ? styles.userBubble : styles.goutteRow]}>
            {msg.role === 'goutte' && <Mascot size={32} mood="happy" />}
            <View style={[styles.bubbleText, msg.role === 'user' ? [styles.userBubbleText, { backgroundColor: color }] : styles.goutteBubbleText]}>
              {msg.role === 'user' ? (
                <Text style={[styles.msgText, { color: '#fff' }]}>
                  {msg.text}
                </Text>
              ) : (
                <MarkdownText>{msg.text}</MarkdownText>
              )}
            </View>
          </View>
        ))}
        {chatLoading && (
          <View style={styles.goutteRow}>
            <Mascot size={32} mood="thinking" />
            <View style={styles.typingBubble}>
              <ActivityIndicator size="small" color="#8B0030" />
              <Text style={styles.typingText}>Goutte analyse...</Text>
            </View>
          </View>
        )}
        <View style={{ height: 16 }} />
      </ScrollView>

      {/* Zone de saisie */}
      <View style={styles.inputArea}>
        {/* Mode libre : sans les 5 étapes */}
        <Pressable style={styles.freeModeRow} onPress={() => setFreeMode((v) => !v)}>
          <View style={styles.freeModeIcon}>
            <PenIcon size={18} />
          </View>
          <View style={{ flex: 1 }}>
            <Text style={styles.freeModeLabel}>Mode libre</Text>
            <Text style={styles.freeModeSub}>
              {freeMode ? 'Activé : décris ce que tu veux' : 'Goutte te guide en 5 étapes'}
            </Text>
          </View>
          <View style={[styles.switch, freeMode && { backgroundColor: color }]}>
            {freeMode && <Text style={styles.switchTick}>✓</Text>}
          </View>
        </Pressable>

        {!freeMode && (
        <>
        {/* Chips guide dégustation — seule l'étape en cours est active */}
        <View style={styles.guideChips}>
          <Text style={styles.guideChipsLabel}>Guide · étape {tastingStep + 1}/{TASTING_STEPS.length} :</Text>
          {TASTING_STEPS.map((s, i) => {
            const done = i < tastingStep;
            const current = i === tastingStep;
            const locked = i > tastingStep;
            return (
              <Pressable
                key={s.name}
                style={[
                  styles.guideChip,
                  current && { backgroundColor: color + '20', borderColor: color },
                  locked && { opacity: 0.35 },
                ]}
                disabled={locked}
                onPress={() => setUserNotes(s.template)}
              >
                <Text style={[styles.guideChipText, done && { color: '#9E8A8F' }]}>
                  {done ? '✓ ' : ''}{s.label}
                </Text>
              </Pressable>
            );
          })}
        </View>
        </>
        )}

        <View style={styles.inputRow}>
          <TextInput
            style={styles.chatInput}
            placeholder="Décris ce que tu vois, sens, goûtes..."
            placeholderTextColor="#C8B4BB"
            value={userNotes}
            onChangeText={setUserNotes}
            multiline
            maxLength={400}
            autoCorrect
            spellCheck
          />
          <Pressable
            style={[styles.sendBtn, { backgroundColor: userNotes.trim() ? color : '#E8D5DB' }]}
            onPress={handleSendMessage}
            disabled={!userNotes.trim() || chatLoading}
          >
            <Text style={styles.sendBtnText}>→</Text>
          </Pressable>
        </View>

        <Pressable
          style={[styles.saveBtn, { backgroundColor: color }]}
          onPress={() => setStep('recap')}
        >
          <Text style={styles.saveBtnText}>Terminer la dégustation →</Text>
        </Pressable>
      </View>
      </KeyboardAvoidingView>
    </Animated.View>
  );
  }

  // ── RÉCAP FINAL (note + commentaire + partage, avant sauvegarde) ──────────
  if (step === 'recap') {
  return (
    <Animated.View style={[styles.container, { opacity: fadeAnim }]}>
      <ScrollView contentContainerStyle={styles.scroll} keyboardShouldPersistTaps="handled">
        <Mascot size={72} mood="excited" />
        <Text style={styles.pageTitle}>Belle dégustation !</Text>
        <Text style={[styles.pageSubtitle, { color, textAlign: 'center' }]}>
          {bottleConfirmed ?? 'Vin en dégustation'}
        </Text>
        {photoUri && (
          <Image source={{ uri: photoUri }} style={styles.photoPreview} />
        )}

        <View style={styles.identifyCard}>
          {/* Note finale */}
          <Text style={styles.identifyTitle}>Ta note</Text>
          <View style={styles.starsRowCenter}>
            {[1, 2, 3, 4, 5].map((s) => (
              <Pressable key={s} onPress={() => setStars(s)} hitSlop={8}>
                <Text style={{ fontSize: 32, opacity: stars >= s ? 1 : 0.25 }}>
                  {stars >= s ? '⭐' : '☆'}
                </Text>
              </Pressable>
            ))}
          </View>

          {/* Commentaire (visible dans l'historique) */}
          <Text style={styles.identifyTitle}>Commentaire</Text>
          <TextInput
            style={styles.commentInput}
            placeholder="Ton impression générale, un accord, une occasion..."
            placeholderTextColor="#C8B4BB"
            value={recapComment}
            onChangeText={setRecapComment}
            multiline
            maxLength={600}
            autoCorrect
            spellCheck
          />
          <Text style={styles.commentCounter}>{recapComment.length}/600</Text>

          {/* Choix de partage (mur + photo) */}
          <View style={styles.shareBox}>
            <Pressable style={styles.shareRow} onPress={() => setShareOnWall((v) => !v)}>
              <View style={[styles.switch, shareOnWall && { backgroundColor: color }]}>
                {shareOnWall && <Text style={styles.switchTick}>✓</Text>}
              </View>
              <Text style={styles.shareLabel}>Partager sur mon mur</Text>
            </Pressable>
            {!!photoUri && (
              <Pressable style={styles.shareRow} onPress={() => setSharePhoto((v) => !v)}>
                <View style={[styles.switch, sharePhoto && { backgroundColor: color }]}>
                  {sharePhoto && <Text style={styles.switchTick}>✓</Text>}
                </View>
                <Text style={styles.shareLabel}>Joindre ma photo d'étiquette</Text>
              </Pressable>
            )}
          </View>

          <Pressable
            style={[styles.primaryBtn, { backgroundColor: color }, saving && { opacity: 0.6 }]}
            onPress={handleSave}
            disabled={saving}
          >
            {saving
              ? <ActivityIndicator color="#fff" />
              : <Text style={styles.primaryBtnText}>Sauvegarder</Text>
            }
          </Pressable>
          <Pressable onPress={() => setStep('tasting')} style={{ marginTop: 4 }} disabled={saving}>
            <Text style={styles.linkText}>← Retour à la dégustation</Text>
          </Pressable>
        </View>
        <View style={{ height: 40 }} />
      </ScrollView>
    </Animated.View>
  );
  }

  return (
    <>
      <Modal
        visible={manualWineVisible}
        transparent
        animationType="fade"
        onRequestClose={() => setManualWineVisible(false)}
      >
        <View style={styles.manualWineModal}>
          <View style={styles.manualWineCard}>
            <Text style={styles.manualWineTitle}>Nom du vin</Text>
            <TextInput
              style={styles.manualWineInput}
              value={manualWineValue}
              onChangeText={setManualWineValue}
              placeholder="Ex : Château Margaux 2015"
              placeholderTextColor="#9E8A8F"
              autoFocus
              returnKeyType="done"
              onSubmitEditing={() => {
                if (manualWineValue.trim()) {
                  setManualWineVisible(false);
                  void startTasting(manualWineValue.trim());
                }
              }}
            />
            <View style={styles.manualWineBtnRow}>
              <Pressable
                style={styles.manualWineCancel}
                onPress={() => setManualWineVisible(false)}
              >
                <Text style={styles.manualWineCancelText}>Annuler</Text>
              </Pressable>
              <Pressable
                style={styles.manualWineSubmit}
                onPress={() => {
                  if (manualWineValue.trim()) {
                    setManualWineVisible(false);
                    void startTasting(manualWineValue.trim());
                  }
                }}
                disabled={!manualWineValue.trim()}
              >
                <Text style={styles.manualWineSubmitText}>Valider</Text>
              </Pressable>
            </View>
          </View>
        </View>
      </Modal>
    </>
  );
}

// ── Styles ────────────────────────────────────────────────────────────────────
const COLORS = { bg: '#FBF7F4', text: '#1A0008', muted: '#9E8A8F', border: '#E8D5DB', white: '#fff' };

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.bg },
  center: { flex: 1, backgroundColor: COLORS.bg, alignItems: 'center', justifyContent: 'center', gap: 14, padding: 28 },
  scroll: { paddingHorizontal: 24, paddingTop: 60, paddingBottom: 24, alignItems: 'center' },

  closeBtn: {
    alignSelf: 'flex-start', marginBottom: 12,
    width: 34, height: 34, borderRadius: 17, backgroundColor: '#E8D5DB',
    alignItems: 'center', justifyContent: 'center',
  },
  closeBtnText: { fontFamily: Fonts.bodyBold, fontSize: 13, color: '#8B0030' },

  pageTitle: { fontFamily: Fonts.display, fontSize: 30, color: COLORS.text, textAlign: 'center', marginTop: 6 },
  pageSubtitle: { fontFamily: Fonts.bodyBold, fontSize: 15, marginBottom: 6 },
  pageDesc: { fontFamily: Fonts.body, fontSize: 13, color: COLORS.muted, textAlign: 'center', lineHeight: 20, marginBottom: 20 },

  photoPreview: { width: '100%', height: 140, borderRadius: 12, marginBottom: 12 },

  identifyCard: {
    backgroundColor: COLORS.white, borderRadius: 16, borderWidth: 1.5,
    borderColor: COLORS.border, padding: 16, gap: 10, alignSelf: 'stretch',
  },
  identifyTitle: { fontFamily: Fonts.bodyBold, fontSize: 15, color: COLORS.text },
  identifyHint: { fontFamily: Fonts.body, fontSize: 11, color: COLORS.muted, lineHeight: 16 },
  identifyInput: {
    backgroundColor: '#FBF7F4', borderRadius: 10, borderWidth: 1.5, borderColor: COLORS.border,
    paddingHorizontal: 14, paddingVertical: 12, fontFamily: Fonts.body, fontSize: 15, color: COLORS.text,
  },
  orRow: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  orLine: { flex: 1, height: 1, backgroundColor: COLORS.border },
  orText: { fontFamily: Fonts.body, fontSize: 12, color: COLORS.muted },
  photoBtn: {
    borderRadius: 10, paddingVertical: 11, alignItems: 'center',
    backgroundColor: '#FBF7F4', borderWidth: 1.5, borderColor: COLORS.border,
  },
  photoBtnText: { fontFamily: Fonts.bodySemi, fontSize: 14, color: COLORS.text },
  manualWineBtn: {
    backgroundColor: '#fff', borderRadius: 14, borderWidth: 1.5, borderColor: COLORS.border,
    paddingVertical: 14, paddingHorizontal: 20,
  },
  manualWineBtnText: { fontFamily: Fonts.bodySemi, fontSize: 14, color: COLORS.text },
  manualWineModal: {
    flex: 1, backgroundColor: 'rgba(0,0,0,0.5)', justifyContent: 'center',
    alignItems: 'center', padding: 24,
  },
  manualWineCard: {
    backgroundColor: '#fff', borderRadius: 20, padding: 24, width: '100%',
    gap: 12,
  },
  manualWineTitle: { fontFamily: Fonts.bodyBold, fontSize: 18, color: COLORS.text },
  manualWineInput: {
    backgroundColor: '#FBF7F4', borderRadius: 12, borderWidth: 1.5,
    borderColor: COLORS.border, paddingHorizontal: 14, paddingVertical: 12,
    fontFamily: Fonts.body, fontSize: 15, color: COLORS.text,
  },
  manualWineBtnRow: { flexDirection: 'row', gap: 10 },
  manualWineCancel: {
    flex: 1, borderRadius: 12, paddingVertical: 14, alignItems: 'center',
    backgroundColor: '#F0EDE8',
  },
  manualWineCancelText: { fontFamily: Fonts.bodySemi, fontSize: 14, color: COLORS.muted },
  manualWineSubmit: {
    flex: 2, borderRadius: 12, paddingVertical: 14, alignItems: 'center',
    backgroundColor: '#8B0030',
  },
  manualWineSubmitText: { fontFamily: Fonts.bodyBold, fontSize: 14, color: '#fff' },

  // Suggestions
  suggestCard: {
    flexDirection: 'row', alignItems: 'center', gap: 12,
    backgroundColor: COLORS.white, borderRadius: 14, borderWidth: 1.5,
    borderColor: COLORS.border, padding: 14, alignSelf: 'stretch',
  },
  suggestEmoji: { fontSize: 22 },
  suggestName: { fontFamily: Fonts.bodyBold, fontSize: 15, color: COLORS.text },
  suggestNote: { fontFamily: Fonts.body, fontSize: 12, color: COLORS.muted, lineHeight: 17, marginTop: 2 },
  suggestArrow: { fontFamily: Fonts.bodyBold, fontSize: 18 },

  primaryBtn: { borderRadius: 13, paddingVertical: 14, alignItems: 'center', alignSelf: 'stretch' },
  primaryBtnText: { fontFamily: Fonts.bodyBold, fontSize: 15, color: COLORS.white },
  linkText: { fontFamily: Fonts.bodySemi, fontSize: 14, color: COLORS.muted, textAlign: 'center' },

  // Freemium
  gateTitle: { fontFamily: Fonts.display, fontSize: 26, color: COLORS.text, textAlign: 'center' },
  gateSub: { fontFamily: Fonts.body, fontSize: 14, color: COLORS.muted, textAlign: 'center', lineHeight: 21 },

  // Chat header
  chatHeader: {
    flexDirection: 'row', alignItems: 'center', gap: 10,
    paddingHorizontal: 16, paddingTop: 54, paddingBottom: 10,
    backgroundColor: COLORS.white, borderBottomWidth: 1, borderBottomColor: COLORS.border,
  },
  navBtn: {
    width: 34, height: 34, borderRadius: 17, backgroundColor: '#E8D5DB',
    alignItems: 'center', justifyContent: 'center',
  },
  navBtnText: { fontFamily: Fonts.bodyBold, fontSize: 15, color: '#8B0030' },
  chatWineName: { fontFamily: Fonts.bodyBold, fontSize: 14 },
  editHint: { fontFamily: Fonts.body, fontSize: 12, color: '#9E8A8F' },
  editNameRow: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  editNameInput: {
    flex: 1, fontFamily: Fonts.bodySemi, fontSize: 13, color: '#1A0008',
    borderBottomWidth: 1.5, borderBottomColor: '#8B0030', paddingVertical: 2,
  },
  editNameSave: { fontFamily: Fonts.bodyBold, fontSize: 18 },
  leaveText: { fontFamily: Fonts.bodySemi, fontSize: 13, color: COLORS.muted },
  // Guide chips
  guideChips: { flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center', gap: 6, marginBottom: 4 },
  guideChipsLabel: { fontFamily: Fonts.body, fontSize: 11, color: COLORS.muted },
  guideChip: {
    borderRadius: 16, paddingHorizontal: 10, paddingVertical: 5,
    backgroundColor: '#fff', borderWidth: 1, borderColor: COLORS.border,
  },
  guideChipText: { fontFamily: Fonts.bodySemi, fontSize: 12, color: COLORS.text },

  // Chat messages
  chatScroll: { flex: 1 },
  chatContent: { padding: 16, gap: 12 },
  bubble: { maxWidth: '85%' },
  goutteRow: { flexDirection: 'row', alignItems: 'flex-end', gap: 8 },
  userBubble: { alignSelf: 'flex-end' },
  bubbleText: { borderRadius: 16, padding: 12 },
  userBubbleText: { borderBottomRightRadius: 4 },
  goutteBubbleText: { backgroundColor: COLORS.white, borderWidth: 1, borderColor: COLORS.border, borderBottomLeftRadius: 4, flex: 1 },
  msgText: { fontFamily: Fonts.body, fontSize: 14, color: COLORS.text, lineHeight: 20 },
  typingBubble: { flexDirection: 'row', alignItems: 'center', gap: 8, backgroundColor: COLORS.white, borderRadius: 16, borderWidth: 1, borderColor: COLORS.border, paddingHorizontal: 14, paddingVertical: 10 },
  typingText: { fontFamily: Fonts.body, fontSize: 13, color: COLORS.muted },

  // Input area
  inputArea: {
    backgroundColor: COLORS.white, borderTopWidth: 1, borderTopColor: COLORS.border,
    padding: 12, gap: 8, paddingBottom: 28,
  },
  starsRow: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  starsLabel: { fontFamily: Fonts.bodySemi, fontSize: 13, color: COLORS.muted, marginRight: 4 },
  inputRow: { flexDirection: 'row', gap: 8, alignItems: 'flex-end' },
  chatInput: {
    flex: 1, backgroundColor: '#FBF7F4', borderRadius: 12, borderWidth: 1.5,
    borderColor: COLORS.border, paddingHorizontal: 14, paddingVertical: 10,
    fontFamily: Fonts.body, fontSize: 14, color: COLORS.text,
    maxHeight: 100, lineHeight: 20,
  },
  sendBtn: { width: 42, height: 42, borderRadius: 21, alignItems: 'center', justifyContent: 'center' },
  sendBtnText: { fontFamily: Fonts.bodyBold, fontSize: 18, color: COLORS.white },
  saveBtn: { borderRadius: 13, paddingVertical: 12, alignItems: 'center' },
  saveBtnText: { fontFamily: Fonts.bodyBold, fontSize: 14, color: COLORS.white },
  shareBox: { gap: 10, marginTop: 12 },
  shareRow: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  switch: {
    width: 26, height: 26, borderRadius: 13,
    backgroundColor: '#E8D5DB', alignItems: 'center', justifyContent: 'center',
  },
  switchTick: { color: '#fff', fontSize: 14, fontWeight: '700' },
  shareLabel: { fontFamily: Fonts.bodySemi, fontSize: 13, color: COLORS.text, flex: 1 },
  sharePhotoRow: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  shareThumb: { width: 44, height: 44, borderRadius: 10 },
  freeModeRow: { flexDirection: 'row', alignItems: 'center', gap: 10, marginBottom: 4 },
  freeModeIcon: {
    width: 34, height: 34, borderRadius: 17,
    backgroundColor: 'rgba(139,0,48,0.07)',
    alignItems: 'center', justifyContent: 'center',
  },
  freeModeLabel: { fontFamily: Fonts.bodyBold, fontSize: 13, color: COLORS.text },
  freeModeSub: { fontFamily: Fonts.body, fontSize: 11, color: COLORS.muted, marginTop: 1 },
  starsRowCenter: { flexDirection: 'row', justifyContent: 'center', gap: 6, marginBottom: 6 },
  commentInput: {
    backgroundColor: COLORS.white, borderWidth: 1.5, borderColor: COLORS.border,
    borderRadius: 12, paddingHorizontal: 14, paddingVertical: 12,
    fontFamily: Fonts.body, fontSize: 14, color: COLORS.text,
    minHeight: 80, maxHeight: 160, marginBottom: 2,
  },
  commentCounter: {
    fontFamily: Fonts.body, fontSize: 10, color: COLORS.muted,
    textAlign: 'right', marginBottom: 6,
  },
});
