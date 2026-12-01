import { useCallback, useEffect, useRef, useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  Image,
  Keyboard,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import * as ImagePicker from 'expo-image-picker';
import { useFocusEffect, useRouter, useLocalSearchParams } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { supabase } from '@/lib/supabase';
import { getChatText } from '@/lib/aiService';
import { useUserStore } from '@/store/useUserStore';
import Mascot from '@/components/Mascot';
import MarkdownText from '@/components/MarkdownText';
import { Fonts } from '@/constants/fonts';
import { TAB_BAR_BOTTOM_RESERVE } from '@/constants/tabBarStyle';
import {
  BottleIcon, CameraIcon, CartIcon, ChatIcon, CrownIcon, GlassIcon, GraduationIcon,
  ImageIcon, PenIcon, SealIcon,
} from '@/components/UiIcons';
import {
  MAX_SOMMELIER_CONVERSATIONS,
  conversationTitle,
  deleteConversation,
  listConversations,
  saveConversation,
  type SommelierConversation,
  type StoredMessage,
} from '@/lib/sommelierService';

const AI_MODEL = 'GPT-4o';
const AI_PROVIDER = 'OpenAI';

interface Message {
  id: string;
  role: 'user' | 'sommelier';
  text: string;
  imageUri?: string;
  imageB64?: string;
}

interface CaveWine {
  wine_name: string;
  wine_color: string | null;
  wine_region: string | null;
  stars: number | null;
  quantity: number;
}

// ── Suggestions : elles REMPLISSENT l'input (à compléter), sauf la photo ────
// L'utilisateur garde la main : il ajuste puis envoie lui-même.

type SuggestionKind = 'fill' | 'cave' | 'photo';

interface Suggestion {
  id: string;
  label: string;
  hint: string;
  kind: SuggestionKind;
  fill?: string;
  icon: React.ReactNode;
}

const QUICK_SUGGESTIONS: Suggestion[] = [
  {
    id: 'soir', label: 'Quel vin ce soir ?',
    hint: 'Recommandation du moment',
    kind: 'fill', fill: 'Quel vin me conseilles-tu pour ce soir ?',
    icon: <GlassIcon size={20} />,
  },
  {
    id: 'accord', label: 'Accord mets-vin',
    hint: 'Ajoute ton plat à la fin',
    kind: 'fill', fill: 'Quel vin s\u2019accorde avec ',
    icon: <PenIcon size={20} />,
  },
  {
    id: 'cadeau', label: 'Cadeau ~30€',
    hint: 'Précise pour qui',
    kind: 'fill', fill: 'Je cherche un vin à offrir, budget 30€, pour ',
    icon: <CartIcon size={20} />,
  },
  {
    id: 'cave', label: 'Conseil depuis ma cave',
    hint: 'Complète avec ton envie',
    kind: 'cave',
    icon: <BottleIcon size={20} />,
  },
  {
    id: 'occasion', label: 'Occasion spéciale',
    hint: 'Décris l\u2019événement',
    kind: 'fill', fill: 'J\u2019ai une occasion spéciale : ',
    icon: <SealIcon size={20} />,
  },
  {
    id: 'photo', label: 'Analyser une bouteille',
    hint: 'Depuis la galerie',
    kind: 'photo',
    icon: <CameraIcon size={20} />,
  },
];
function welcomeMessage(username?: string): Message {
  return {
    id: 'welcome',
    role: 'sommelier',
    text: `Bonjour${username ? ` @${username}` : ''} ! Je suis votre sommelier IA, propulsé par ${AI_PROVIDER} (${AI_MODEL}). 🍷\n\nJe peux vous aider à :\n• Choisir un vin selon votre plat ou occasion\n• Analyser une bouteille en photo\n• Suggérer des accords mets-vins\n• Répondre à toutes vos questions sur le vin\n\nQue puis-je faire pour vous ?`,
  };
}

export default function ChatScreen() {
  const router = useRouter();
  const params = useLocalSearchParams<{ prefill?: string; wineName?: string; wineColor?: string; wineRegion?: string }>();
  const insets = useSafeAreaInsets();
  const prefillConsumed = useRef<string | null>(null);
  const winePickConsumed = useRef<string | null>(null);
  const profile = useUserStore(s => s.profile);
  const isPremium = profile?.isPremium ?? false;

  const [paywallFooterHeight, setPaywallFooterHeight] = useState(0);
  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [keyboardVisible, setKeyboardVisible] = useState(false);
  useEffect(() => {
    const show = Keyboard.addListener('keyboardDidShow', () => setKeyboardVisible(true));
    const hide = Keyboard.addListener('keyboardDidHide', () => setKeyboardVisible(false));
    return () => { show.remove(); hide.remove(); };
  }, []);
  const [showSuggestions, setShowSuggestions] = useState(true);
  const [showHistory, setShowHistory] = useState(false);
  const [conversations, setConversations] = useState<SommelierConversation[]>([]);
  const [historyLoading, setHistoryLoading] = useState(false);
  const [cave, setCave] = useState<CaveWine[]>([]);
  const [selectedWine, setSelectedWine] = useState<CaveWine | null>(null);
  const [showCavePicker, setShowCavePicker] = useState(false);
  const [pendingPhoto, setPendingPhoto] = useState<{ b64?: string; uri: string } | null>(null);

  // Charger la cave au focus pour que le sommelier y ait accès
  useFocusEffect(
    useCallback(() => {
      // Pré-remplissage depuis une fiche vin (scan / recherche)
      if (
        typeof params.prefill === 'string' &&
        params.prefill.trim() &&
        prefillConsumed.current !== params.prefill
      ) {
        prefillConsumed.current = params.prefill;
        setInput(params.prefill);
        setTimeout(() => inputRef.current?.focus(), 300);
      }
      // Ouverture depuis la cave : présélectionne la bouteille comme dans le picker.
      if (
        typeof params.wineName === 'string' &&
        params.wineName.trim() &&
        winePickConsumed.current !== params.wineName
      ) {
        winePickConsumed.current = params.wineName;
        const wine: CaveWine = {
          wine_name: params.wineName.trim(),
          wine_color: typeof params.wineColor === 'string' && params.wineColor ? params.wineColor : null,
          wine_region: typeof params.wineRegion === 'string' && params.wineRegion ? params.wineRegion : null,
          stars: null,
          quantity: 1,
        };
        setSelectedWine(wine);
        setShowCavePicker(false);
        setInput('Que me conseilles-tu avec ce vin ?');
        setTimeout(() => inputRef.current?.focus(), 300);
      }
      if (!profile?.id) return;
      supabase
        .from('tasting_bottles')
        .select('wine_name, wine_color, wine_region, stars, quantity, tasting_sessions!inner(user_id, course_id)')
        .eq('tasting_sessions.user_id', profile.id)
        .eq('tasting_sessions.course_id', 'manual')
        .not('wine_name', 'is', null)
        .then(({ data }) => {
          if (data) setCave(data.map((r: any) => ({
            wine_name: r.wine_name,
            wine_color: r.wine_color,
            wine_region: r.wine_region,
            stars: r.stars,
            quantity: r.quantity ?? 1,
          })));
        });
    }, [profile?.id, params.prefill, params.wineName, params.wineColor, params.wineRegion])
  );
  const [activeConvId, setActiveConvId] = useState<string | null>(null);
  const scrollRef = useRef<ScrollView>(null);
  const convIdRef = useRef<string | null>(null);
  const inputRef = useRef<TextInput>(null);

  /** Tap sur une suggestion → remplit l'input (modifiable), ne l'envoie pas. */
  function applySuggestion(s: Suggestion) {
    if (s.kind === 'photo') {
      void handlePickPhoto();
      return;
    }
    if (s.kind === 'cave') {
      if (cave.length === 0) {
        setInput('Je n\u2019ai pas encore de bouteilles dans ma cave. Que me conseilles-tu pour commencer ?');
        setTimeout(() => inputRef.current?.focus(), 60);
      } else {
        // Ouvre le sélecteur : le vin choisi part en pièce jointe (contexte)
        setShowCavePicker(true);
      }
      return;
    }
    if (s.fill) {
      setInput(s.fill);
    }
    setTimeout(() => {
      inputRef.current?.focus();
      scrollRef.current?.scrollToEnd({ animated: true });
    }, 60);
  }

  useEffect(() => {
    setMessages([welcomeMessage(profile?.username)]);
  }, [profile?.username]);

  useEffect(() => {
    convIdRef.current = activeConvId;
  }, [activeConvId]);

  async function refreshHistory() {
    if (!profile?.id) return;
    setHistoryLoading(true);
    try {
      setConversations(await listConversations(profile.id));
    } catch (err) {
      console.error('listConversations:', err);
    } finally {
      setHistoryLoading(false);
    }
  }

  async function persist(nextMessages: Message[], existingId = convIdRef.current) {
    if (!profile?.id) return;
    try {
      const id = await saveConversation(profile.id, existingId, nextMessages as StoredMessage[]);
      if (id && id !== convIdRef.current) {
        convIdRef.current = id;
        setActiveConvId(id);
      }
    } catch (err) {
      console.error('saveConversation:', err);
    }
  }

  /** Envoi depuis l'input : ajoute le vin joint et/ou la photo en contexte. */
  function handleSend() {
    const photo = pendingPhoto;
    const wine = selectedWine;
    const question = input.trim();
    if (!question && !photo && !wine) return;
    // Fermer le clavier à l'envoi (iOS ne le fait pas automatiquement)
    inputRef.current?.blur();
    setPendingPhoto(null);
    setSelectedWine(null);
    if (photo) {
      void sendMessage(
        question || 'Analysez cette bouteille pour moi.',
        photo.b64,
        photo.uri,
      );
      return;
    }
    const wineCtx = wine
      ? `[À propos de ce vin de ma cave : ${wine.wine_name}${wine.wine_color ? ` (${wine.wine_color})` : ''}${wine.wine_region ? `, ${wine.wine_region}` : ''}]\n`
      : '';
    void sendMessage(
      `${wineCtx}${question || 'Que peux-tu me dire sur ce vin ?'}`
    );
  }

  /** Choix d'un vin dans la cave → pièce jointe + question à compléter. */
  function pickCaveWine(wine: CaveWine) {
    setSelectedWine(wine);
    setShowCavePicker(false);
    setInput('Que me conseilles-tu avec ce vin ?');
    setTimeout(() => inputRef.current?.focus(), 60);
  }

  async function sendMessage(text: string, imageB64?: string, imageUri?: string) {
    if (!text.trim() && !imageB64) return;

    const userMsg: Message = {
      id: Date.now().toString(),
      role: 'user',
      text: text.trim(),
      imageUri,
      imageB64,
    };

    const newMessages = [...messages, userMsg];
    setMessages(newMessages);
    setInput('');
    setShowSuggestions(false);
    setLoading(true);

    setTimeout(() => scrollRef.current?.scrollToEnd({ animated: true }), 100);

    try {
      const caveContext = cave.length > 0
        ? `\n\nCave personnelle de l'utilisateur (${cave.length} vins) :\n${cave.map(v =>
            `- ${v.wine_name}${v.wine_color ? ` (${v.wine_color})` : ''}${v.wine_region ? `, ${v.wine_region}` : ''}${v.stars ? `, ${v.stars}/5★` : ''}${v.quantity > 1 ? ` × ${v.quantity}` : ''}`
          ).join('\n')}\n\nQuand l'utilisateur demande une recommandation, propose EN PRIORITÉ des vins de SA CAVE si pertinents.`
        : '';

      const apiMessages: any[] = [
        {
          role: 'system',
          content: `Tu es un sommelier expert et passionné — le sommelier IA privé de l'application Rovinna, propulsé par OpenAI.
Tu t'adresses à ${profile?.username ? `@${profile.username}` : 'un amateur de vin'} (niveau : ${profile?.wineLevel ?? 'débutant'}).${caveContext}

Personnalité :
- Chaleureux, précis, pédagogique
- Tu utilises le vouvoiement élégant
- Tu donnes des conseils concrets avec prix indicatifs (€)
- Tu mentionnes les accords mets-vins systématiquement
- Si on t'envoie une photo de bouteille : identifie le vin, sa région, son millésime, note /5 et 3 accords
- Si le niveau est débutant : explique les termes techniques
- Quand tu recommandes un vin de la cave : mentionne explicitement "dans votre cave, vous avez..."
- Max 200 mots par réponse, structuré et lisible
- Utilise des emojis avec élégance (2-3 max)

Mise en forme (lue dans une app mobile, typographie soignée) :
- JAMAIS de titres avec # ou ### : structure avec de courts paragraphes et des listes simples
- Gras (**) avec parcimonie : noms de vins et chiffres clés uniquement
- Listes : 3 à 5 puces maximum, une idée par puce, phrases courtes
- Pas de séparateurs (---), pas de blocs de code, pas d'emojis en guise de puces
- Termine par UNE question ou une invitation à continuer, jamais plus`,
        },
      ];

      for (const msg of newMessages.slice(-8)) {
        if (msg.role === 'user') {
          if (msg.imageB64) {
            apiMessages.push({
              role: 'user',
              content: [
                ...(msg.text ? [{ type: 'text', text: msg.text }] : []),
                { type: 'image_url', image_url: { url: `data:image/jpeg;base64,${msg.imageB64}`, detail: 'auto' } },
              ],
            });
          } else {
            apiMessages.push({ role: 'user', content: msg.text });
          }
        } else if (!msg.id.startsWith('welcome')) {
          apiMessages.push({ role: 'assistant', content: msg.text });
        }
      }

      const reply = await getChatText({
        messages: apiMessages,
        max_tokens: 350,
        temperature: 0.7,
      }) || 'Je suis momentanément indisponible. Réessayez dans un instant.';

      const next = [...newMessages, {
        id: (Date.now() + 1).toString(),
        role: 'sommelier' as const,
        text: reply,
      }];
      setMessages(next);
      await persist(next);
      setTimeout(() => scrollRef.current?.scrollToEnd({ animated: true }), 100);
    } catch (err) {
      const next = [...newMessages, {
        id: (Date.now() + 1).toString(),
        role: 'sommelier' as const,
        text: 'Désolé, une erreur est survenue. Vérifiez votre connexion et réessayez.',
      }];
      setMessages(next);
    } finally {
      setLoading(false);
    }
  }

  async function handlePickPhoto() {
    const { status } = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (status !== 'granted') {
      Alert.alert('Permission requise', "Autorisez l'accès à votre galerie.");
      return;
    }
    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ['images'], allowsEditing: true, quality: 0.6, base64: true,
    });
    if (result.canceled || !result.assets[0]) return;
    const asset = result.assets[0];
    // Photo en pièce jointe : l'utilisateur ajoute son texte avant l'envoi
    setPendingPhoto({ b64: asset.base64 ?? undefined, uri: asset.uri });
    setTimeout(() => inputRef.current?.focus(), 60);
  }

  async function handleCamera() {
    const { status } = await ImagePicker.requestCameraPermissionsAsync();
    if (status !== 'granted') {
      Alert.alert('Permission requise', "Autorisez l'accès à la caméra.");
      return;
    }
    const result = await ImagePicker.launchCameraAsync({
      allowsEditing: true, quality: 0.6, base64: true,
    });
    if (result.canceled || !result.assets[0]) return;
    const asset = result.assets[0];
    // Photo en pièce jointe : l'utilisateur ajoute son texte avant l'envoi
    setPendingPhoto({ b64: asset.base64 ?? undefined, uri: asset.uri });
    setTimeout(() => inputRef.current?.focus(), 60);
  }

  async function startNewConversation() {
    const hasUserMsg = messages.some(m => m.role === 'user');
    if (hasUserMsg) await persist(messages);
    convIdRef.current = null;
    setActiveConvId(null);
    setPendingPhoto(null);
    setSelectedWine(null);
    setInput('');
    setMessages([welcomeMessage(profile?.username)]);
    setShowSuggestions(true);
    setShowHistory(false);
  }

  function openConversation(conv: SommelierConversation) {
    convIdRef.current = conv.id;
    setActiveConvId(conv.id);
    setPendingPhoto(null);
    setSelectedWine(null);
    setInput('');
    setMessages(conv.messages.length > 0 ? conv.messages : [welcomeMessage(profile?.username)]);
    setShowSuggestions(conv.messages.every(m => m.role !== 'user'));
    setShowHistory(false);
    setTimeout(() => scrollRef.current?.scrollToEnd({ animated: false }), 80);
  }

  async function handleDeleteConversation(conv: SommelierConversation) {
    if (!profile?.id) return;
    Alert.alert('Supprimer', `Supprimer « ${conv.title} » ?`, [
      { text: 'Annuler', style: 'cancel' },
      {
        text: 'Supprimer',
        style: 'destructive',
        onPress: async () => {
          await deleteConversation(profile.id, conv.id);
          setConversations(prev => prev.filter(c => c.id !== conv.id));
          if (activeConvId === conv.id) {
            convIdRef.current = null;
            setActiveConvId(null);
            setMessages([welcomeMessage(profile.username)]);
            setShowSuggestions(true);
          }
        },
      },
    ]);
  }

  async function openHistory() {
    setShowHistory(true);
    await refreshHistory();
  }

  if (!isPremium) {
    return (
      <View style={styles.paywallScreen}>
        <ScrollView
          style={styles.paywallScroll}
          contentContainerStyle={[
            styles.paywallContent,
            { paddingBottom: paywallFooterHeight + 16 },
          ]}
          showsVerticalScrollIndicator={false}
        >
          <Mascot size={88} mood="happy" />
          <Text style={styles.paywallTitle}>Sommelier IA Privé</Text>
          <Text style={styles.paywallAi}>Propulsé par {AI_PROVIDER} · {AI_MODEL}</Text>
          <Text style={styles.paywallDesc}>
            Votre sommelier personnel disponible 24h/24.{'\n'}
            Photos de bouteilles, accords mets-vins, conseils sur mesure.
          </Text>

          <View style={styles.featuresList}>
            {[
              { icon: <CameraIcon size={20} />, text: 'Analyse de bouteilles en photo' },
              { icon: <GlassIcon size={20} />, text: 'Accords mets-vins personnalisés' },
              { icon: <CartIcon size={20} />, text: 'Conseils d\u2019achat avec budget' },
              { icon: <GraduationIcon size={20} />, text: 'Explications adaptées à ton niveau' },
              { icon: <ChatIcon size={20} />, text: `Jusqu'à ${MAX_SOMMELIER_CONVERSATIONS} conversations sauvegardées` },
            ].map((f, i) => (
              <View key={i} style={styles.featureRow}>
                <View style={styles.featureIcon}>{f.icon}</View>
                <Text style={styles.featureText}>{f.text}</Text>
              </View>
            ))}
          </View>
        </ScrollView>

        {/* Pied fixe : toujours au-dessus de la barre d'onglets flottante. */}
        <View
          style={[
            styles.paywallFooter,
            { paddingBottom: TAB_BAR_BOTTOM_RESERVE + insets.bottom },
          ]}
          onLayout={(e) => setPaywallFooterHeight(e.nativeEvent.layout.height)}
        >
          <Pressable
            style={[styles.premiumBtn, { flexDirection: 'row', gap: 8, justifyContent: 'center' }]}
            onPress={() => router.push('/premium' as any)}
          >
            <CrownIcon size={18} color="#C0A060" />
            <Text style={styles.premiumBtnText}>Passer à Premium</Text>
          </Pressable>
          <Text style={styles.paywallNote}>
            Inclus dans Rovinna Premium · Sommelier IA · Dégustations illimitées
          </Text>
        </View>
      </View>
    );
  }

  const currentTitle = activeConvId
    ? (conversations.find(c => c.id === activeConvId)?.title ?? conversationTitle(messages))
    : conversationTitle(messages.filter(m => m.role === 'user'));

  return (
    <KeyboardAvoidingView
      style={styles.container}
      // Android : pas de KAV (conflit boucle avec tabBarHideOnKeyboard) —
      // le mode resize du manifest + la tab masquée suffisent
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      keyboardVerticalOffset={Platform.OS === 'ios' ? 88 : 0}
    >
      <View style={styles.header}>
        <Mascot size={36} mood={loading ? 'thinking' : 'happy'} />
        <View style={{ flex: 1 }}>
          <Text style={styles.headerTitle} numberOfLines={1}>
            {messages.some(m => m.role === 'user') ? currentTitle : 'Sommelier IA'}
          </Text>
          <Text style={styles.headerSub}>
            {loading ? 'En train de réfléchir...' : `${AI_PROVIDER} · ${AI_MODEL}`}
          </Text>
        </View>
        <Pressable style={styles.headerBtn} onPress={openHistory}>
          <Text style={styles.headerBtnText}>Discussions</Text>
        </Pressable>
        <Pressable style={styles.headerBtn} onPress={startNewConversation}>
          <Text style={styles.headerBtnText}>＋</Text>
        </Pressable>
      </View>

      <ScrollView
        ref={scrollRef}
        style={styles.scroll}
        contentContainerStyle={styles.scrollContent}
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
      >
        {messages.map((msg) => (
          <View
            key={msg.id}
            style={[
              styles.messageWrap,
              msg.role === 'user' ? styles.userWrap : styles.sommelierWrap,
            ]}
          >
            {msg.role === 'sommelier' && (
              <View style={styles.avatarWrap}>
                <Mascot size={28} mood="happy" />
              </View>
            )}
            <View style={[
              styles.bubble,
              msg.role === 'user' ? styles.userBubble : styles.sommelierBubble,
            ]}>
              {msg.imageUri && (
                <Image source={{ uri: msg.imageUri }} style={styles.msgImage} />
              )}
              {msg.text ? (
                msg.role === 'user' ? (
                  <Text style={[styles.msgText, { color: '#fff' }]}>
                    {msg.text}
                  </Text>
                ) : (
                  <MarkdownText>{msg.text}</MarkdownText>
                )
              ) : null}
            </View>
          </View>
        ))}

        {loading && (
          <View style={styles.sommelierWrap}>
            <View style={styles.avatarWrap}>
              <Mascot size={28} mood="thinking" />
            </View>
            <View style={[styles.bubble, styles.sommelierBubble, styles.typingBubble]}>
              <ActivityIndicator size="small" color="#8B0030" />
              <Text style={styles.typingText}>{AI_PROVIDER} analyse...</Text>
            </View>
          </View>
        )}

        {showSuggestions && messages.length <= 1 && !loading && (
          <View style={styles.suggestions}>
            <Text style={styles.suggestionsTitle}>Idées pour commencer</Text>
            {QUICK_SUGGESTIONS.map((s) => (
              <Pressable
                key={s.id}
                style={({ pressed }) => [styles.suggestionRow, pressed && { opacity: 0.7 }]}
                onPress={() => applySuggestion(s)}
              >
                <View style={styles.suggestionIcon}>{s.icon}</View>
                <View style={{ flex: 1 }}>
                  <Text style={styles.suggestionLabel}>{s.label}</Text>
                  <Text style={styles.suggestionHint}>{s.hint}</Text>
                </View>
                <Text style={styles.suggestionChevron}>›</Text>
              </Pressable>
            ))}
          </View>
        )}

        <View style={{ height: 8 }} />
      </ScrollView>

      <View style={[styles.inputArea, { paddingBottom: keyboardVisible ? 12 : 100 }]}>
        {/* Pièces jointes : photo et/ou vin de la cave */}
        {pendingPhoto && (
          <View style={styles.attachRow}>
            <Image source={{ uri: pendingPhoto.uri }} style={styles.attachThumb} />
            <Text style={styles.attachText} numberOfLines={1}>
              Photo jointe · ajoutez votre question
            </Text>
            <Pressable onPress={() => setPendingPhoto(null)} hitSlop={8}>
              <Text style={styles.attachRemove}>✕</Text>
            </Pressable>
          </View>
        )}
        {/* Pièce jointe : vin de la cave */}
        {selectedWine && (
          <View style={styles.attachRow}>
            <BottleIcon size={16} />
            <Text style={styles.attachText} numberOfLines={1}>
              {selectedWine.wine_name}
              {selectedWine.wine_region ? ` · ${selectedWine.wine_region}` : ''}
            </Text>
            <Pressable onPress={() => setSelectedWine(null)} hitSlop={8}>
              <Text style={styles.attachRemove}>✕</Text>
            </Pressable>
          </View>
        )}
        {/* Ligne d'envoi : texte pleine largeur + envoi */}
        <View style={styles.inputRow}>
          <TextInput
            ref={inputRef}
            style={styles.textInput}
            placeholder={pendingPhoto ? 'Ajoutez un texte à votre photo...' : 'Posez votre question...'}
            placeholderTextColor="#C8B4BB"
            value={input}
            onChangeText={setInput}
            multiline
            maxLength={500}
            returnKeyType="send"
            autoCorrect
            spellCheck
            onSubmitEditing={handleSend}
          />
          <Pressable
            style={[styles.sendBtn, { backgroundColor: (input.trim() || selectedWine || pendingPhoto) ? '#8B0030' : '#E8D5DB' }]}
            onPress={handleSend}
            disabled={(!input.trim() && !selectedWine && !pendingPhoto) || loading}
          >
            <Text style={styles.sendBtnText}>→</Text>
          </Pressable>
        </View>
        {/* Pièces jointes : Photo / Galerie / Ma cave */}
        <View style={styles.attachBar}>
          <Pressable style={styles.attachBtn} onPress={handleCamera} hitSlop={6}>
            <CameraIcon color="#8B0030" size={18} />
            <Text style={styles.attachBtnLabel}>Photo</Text>
          </Pressable>
          <Pressable style={styles.attachBtn} onPress={handlePickPhoto} hitSlop={6}>
            <ImageIcon color="#8B0030" size={18} />
            <Text style={styles.attachBtnLabel}>Galerie</Text>
          </Pressable>
          <Pressable style={styles.attachBtn} onPress={() => setShowCavePicker(true)} hitSlop={6}>
            <BottleIcon color={selectedWine ? '#fff' : '#8B0030'} size={18} />
            <Text style={styles.attachBtnLabel}>Ma cave</Text>
          </Pressable>
        </View>
      </View>

      {showCavePicker && (
        <View style={styles.historyOverlay}>
          <Pressable style={styles.historyBackdrop} onPress={() => setShowCavePicker(false)} />
          <View style={styles.historySheet}>
            <View style={styles.historyHandle} />
            <View style={styles.historyHeader}>
              <View>
                <Text style={styles.historyTitle}>Un vin de ma cave</Text>
                <Text style={styles.historySub}>
                  Il sera joint à ta question en contexte
                </Text>
              </View>
              <Pressable onPress={() => setShowCavePicker(false)}>
                <Text style={styles.historyClose}>✕</Text>
              </Pressable>
            </View>
            <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingBottom: 32 }}>
              {cave.length === 0 ? (
                <View style={styles.historyEmpty}>
                  <Text style={styles.historyEmptyText}>
                    Ta cave est vide pour l'instant. Ajoute des bouteilles depuis l'onglet Profil → Ma cave.
                  </Text>
                </View>
              ) : (
                cave.map((w, i) => (
                  <Pressable
                    key={`${w.wine_name}-${i}`}
                    style={[
                      styles.convRow,
                      selectedWine?.wine_name === w.wine_name && styles.convRowActive,
                    ]}
                    onPress={() => pickCaveWine(w)}
                  >
                    <View style={styles.suggestionIcon}><BottleIcon size={18} /></View>
                    <View style={{ flex: 1, gap: 2 }}>
                      <Text style={styles.convTitle} numberOfLines={1}>{w.wine_name}</Text>
                      <Text style={styles.convMeta}>
                        {[w.wine_color, w.wine_region, w.stars ? `${w.stars}/5` : null]
                          .filter(Boolean).join(' · ')}
                      </Text>
                    </View>
                  </Pressable>
                ))
              )}
            </ScrollView>
          </View>
        </View>
      )}

      {showHistory && (
        <View style={styles.historyOverlay}>
          <Pressable style={styles.historyBackdrop} onPress={() => setShowHistory(false)} />
          <View style={styles.historySheet}>
            <View style={styles.historyHandle} />
            <View style={styles.historyHeader}>
              <View>
                <Text style={styles.historyTitle}>Discussions</Text>
                <Text style={styles.historySub}>
                  {conversations.length}/{MAX_SOMMELIER_CONVERSATIONS} sauvegardées · {AI_PROVIDER}
                </Text>
              </View>
              <Pressable onPress={() => setShowHistory(false)}>
                <Text style={styles.historyClose}>✕</Text>
              </Pressable>
            </View>

            <Pressable style={styles.newConvBtn} onPress={startNewConversation}>
              <Text style={styles.newConvBtnText}>＋ Nouvelle discussion</Text>
            </Pressable>

            <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingBottom: 32 }}>
              {historyLoading ? (
                <View style={styles.historyEmpty}>
                  <ActivityIndicator color="#8B0030" />
                </View>
              ) : conversations.length === 0 ? (
                <View style={styles.historyEmpty}>
                  <Text style={styles.historyEmptyText}>
                    Aucune discussion pour l'instant. Envoyez un message pour en créer une.
                  </Text>
                </View>
              ) : (
                conversations.map(conv => (
                  <Pressable
                    key={conv.id}
                    style={[styles.convRow, conv.id === activeConvId && styles.convRowActive]}
                    onPress={() => openConversation(conv)}
                  >
                    <View style={{ flex: 1, gap: 3 }}>
                      <Text style={styles.convTitle} numberOfLines={1}>{conv.title}</Text>
                      <Text style={styles.convMeta}>
                        {new Date(conv.updatedAt).toLocaleDateString('fr-FR', {
                          day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit',
                        })}
                        {' · '}
                        {conv.messages.filter(m => m.role === 'user').length} message{conv.messages.filter(m => m.role === 'user').length !== 1 ? 's' : ''}
                      </Text>
                    </View>
                    <Pressable hitSlop={8} onPress={() => handleDeleteConversation(conv)}>
                      <Text style={styles.convDelete}>Suppr.</Text>
                    </Pressable>
                  </Pressable>
                ))
              )}
            </ScrollView>
          </View>
        </View>
      )}
    </KeyboardAvoidingView>
  );
}

const C = {
  bg: '#FBF7F4', wine: '#8B0030', text: '#1A0008',
  muted: '#9E8A8F', border: '#E8D5DB', white: '#FFFFFF',
};

const styles = StyleSheet.create({
  paywallScreen: { flex: 1, backgroundColor: C.bg },
  paywallScroll: { flex: 1, backgroundColor: C.bg },
  paywallContent: {
    flexGrow: 1, alignItems: 'center', justifyContent: 'center',
    paddingHorizontal: 28, paddingTop: 52, gap: 16,
  },
  paywallFooter: {
    position: 'absolute', left: 0, right: 0, bottom: 0,
    backgroundColor: C.bg, paddingHorizontal: 28, paddingTop: 12,
    alignItems: 'center', gap: 10, borderTopWidth: 1, borderTopColor: C.border,
  },
  paywallTitle: { fontFamily: Fonts.display, fontSize: 28, color: C.text, textAlign: 'center' },
  paywallAi: { fontFamily: Fonts.bodySemi, fontSize: 13, color: C.wine, textAlign: 'center', marginTop: -8 },
  paywallDesc: { fontFamily: Fonts.body, fontSize: 14, color: C.muted, textAlign: 'center', lineHeight: 21 },
  featuresList: { alignSelf: 'stretch', gap: 8 },
  featureRow: {
    flexDirection: 'row', alignItems: 'center', gap: 12,
    backgroundColor: C.white, borderRadius: 12, padding: 12,
    borderWidth: 1, borderColor: C.border,
  },
  featureIcon: {
    width: 34, height: 34, borderRadius: 17,
    backgroundColor: 'rgba(139,0,48,0.07)',
    alignItems: 'center', justifyContent: 'center',
  },
  featureText: { fontFamily: Fonts.bodySemi, fontSize: 14, color: C.text },
  premiumBtn: {
    backgroundColor: '#1A0008', borderRadius: 14, paddingVertical: 16,
    paddingHorizontal: 32, alignSelf: 'stretch', alignItems: 'center',
  },
  premiumBtnText: { fontFamily: Fonts.bodyBold, fontSize: 16, color: '#F5E6C8' },
  paywallNote: { fontFamily: Fonts.body, fontSize: 12, color: C.muted, textAlign: 'center' },

  container: { flex: 1, backgroundColor: C.bg },
  header: {
    flexDirection: 'row', alignItems: 'center', gap: 8,
    paddingHorizontal: 16, paddingTop: 54, paddingBottom: 10,
    backgroundColor: C.white, borderBottomWidth: 1, borderBottomColor: C.border,
  },
  headerTitle: { fontFamily: Fonts.bodyBold, fontSize: 15, color: C.text },
  headerSub: { fontFamily: Fonts.body, fontSize: 12, color: C.muted },
  headerBtn: {
    paddingHorizontal: 10, paddingVertical: 6,
    backgroundColor: '#F0EDE8', borderRadius: 10,
  },
  headerBtnText: { fontFamily: Fonts.bodySemi, fontSize: 12, color: C.muted },

  scroll: { flex: 1 },
  scrollContent: { padding: 16, gap: 12 },

  messageWrap: { maxWidth: '85%' },
  userWrap: { alignSelf: 'flex-end' },
  sommelierWrap: { alignSelf: 'flex-start', flexDirection: 'row', gap: 8, alignItems: 'flex-end' },
  avatarWrap: {},
  bubble: { borderRadius: 18, padding: 12, gap: 8 },
  userBubble: { backgroundColor: '#8B0030', borderBottomRightRadius: 4 },
  sommelierBubble: {
    backgroundColor: C.white, borderBottomLeftRadius: 4,
    borderWidth: 1, borderColor: C.border, flex: 1,
  },
  typingBubble: { flexDirection: 'row', alignItems: 'center', gap: 8, paddingVertical: 10 },
  typingText: { fontFamily: Fonts.body, fontSize: 13, color: C.muted },
  msgImage: { width: '100%', height: 160, borderRadius: 10 },
  msgText: { fontFamily: Fonts.body, fontSize: 14, color: C.text, lineHeight: 20 },

  suggestions: { marginTop: 8, gap: 8 },
  suggestionsTitle: {
    fontFamily: Fonts.bodySemi, fontSize: 11, color: C.muted,
    textTransform: 'uppercase', letterSpacing: 0.8,
  },
  suggestionRow: {
    flexDirection: 'row', alignItems: 'center', gap: 12,
    backgroundColor: C.white, borderRadius: 14, borderWidth: 1,
    borderColor: C.border, paddingHorizontal: 12, paddingVertical: 10,
  },
  suggestionIcon: {
    width: 36, height: 36, borderRadius: 18,
    backgroundColor: 'rgba(139,0,48,0.07)',
    alignItems: 'center', justifyContent: 'center',
  },
  suggestionLabel: { fontFamily: Fonts.bodySemi, fontSize: 13, color: C.text },
  suggestionHint: { fontFamily: Fonts.body, fontSize: 11, color: C.muted, marginTop: 1 },
  suggestionChevron: { fontFamily: Fonts.bodyBold, fontSize: 20, color: '#C8B4BB' },

  inputArea: {
    backgroundColor: C.white, borderTopWidth: 1,
    borderTopColor: C.border, paddingHorizontal: 12,
    paddingVertical: 10, paddingBottom: 12, gap: 8,
  },
  inputRow: { flexDirection: 'row', alignItems: 'flex-end', gap: 8 },
  attachBar: {
    flexDirection: 'row', alignItems: 'center', gap: 6,
    borderTopWidth: 1, borderTopColor: '#F0E4E8', paddingTop: 8,
  },
  attachBtn: {
    flexDirection: 'row', alignItems: 'center', gap: 6,
    paddingHorizontal: 10, paddingVertical: 7, borderRadius: 10,
    backgroundColor: '#FBF7F4',
  },
  attachBtnLabel: { fontFamily: Fonts.bodySemi, fontSize: 12, color: C.wine },
  photoBtn: { alignItems: 'center', justifyContent: 'center', gap: 4, paddingVertical: 4, minWidth: 48 },
  photoIcon: { height: 24, alignItems: 'center', justifyContent: 'center' },
  photoIconActive: { backgroundColor: '#8B0030', borderRadius: 12, paddingHorizontal: 6 },
  attachRow: {
    flexDirection: 'row', alignItems: 'center', gap: 8,
    backgroundColor: 'rgba(139,0,48,0.07)', borderRadius: 10,
    paddingHorizontal: 10, paddingVertical: 7, marginBottom: 8,
  },
  attachText: { flex: 1, fontFamily: Fonts.bodySemi, fontSize: 12, color: '#8B0030' },
  attachRemove: { fontFamily: Fonts.body, fontSize: 12, color: '#9E8A8F', padding: 4 },
  attachThumb: { width: 34, height: 34, borderRadius: 8 },
  photoBtnLabel: { fontFamily: Fonts.body, fontSize: 10, color: C.muted },
  photoDivider: { width: 1, height: 36, backgroundColor: C.border },
  textInput: {
    flex: 1, fontFamily: Fonts.body, fontSize: 15, color: C.text,
    minHeight: 48, maxHeight: 120, paddingVertical: 10, paddingHorizontal: 12,
    lineHeight: 22, backgroundColor: '#FBF7F4', borderRadius: 14,
  },
  sendBtn: {
    width: 38, height: 38, borderRadius: 19,
    alignItems: 'center', justifyContent: 'center',
  },
  sendBtnText: { fontFamily: Fonts.bodyBold, fontSize: 18, color: C.white },

  historyOverlay: {
    position: 'absolute', top: 0, left: 0, right: 0, bottom: 0,
    justifyContent: 'flex-end',
  },
  historyBackdrop: { ...StyleSheet.absoluteFill, backgroundColor: 'rgba(0,0,0,0.45)' },
  historySheet: {
    backgroundColor: C.bg, borderTopLeftRadius: 24, borderTopRightRadius: 24,
    padding: 20, maxHeight: '78%',
  },
  historyHandle: {
    width: 40, height: 4, backgroundColor: C.border, borderRadius: 2,
    alignSelf: 'center', marginBottom: 14,
  },
  historyHeader: {
    flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center',
    marginBottom: 14,
  },
  historyTitle: { fontFamily: Fonts.display, fontSize: 22, color: C.text },
  historySub: { fontFamily: Fonts.body, fontSize: 12, color: C.muted, marginTop: 2 },
  historyClose: { fontFamily: Fonts.bodyBold, fontSize: 16, color: C.muted, padding: 4 },
  newConvBtn: {
    backgroundColor: C.wine, borderRadius: 12, paddingVertical: 12,
    alignItems: 'center', marginBottom: 12,
  },
  newConvBtnText: { fontFamily: Fonts.bodyBold, fontSize: 14, color: '#fff' },
  historyEmpty: { paddingVertical: 36, alignItems: 'center' },
  historyEmptyText: {
    fontFamily: Fonts.body, fontSize: 14, color: C.muted, textAlign: 'center', lineHeight: 20,
  },
  convRow: {
    flexDirection: 'row', alignItems: 'center', gap: 10,
    backgroundColor: C.white, borderRadius: 14, borderWidth: 1, borderColor: C.border,
    padding: 14, marginBottom: 8,
  },
  convRowActive: { borderColor: C.wine, backgroundColor: '#FBF0F3' },
  convTitle: { fontFamily: Fonts.bodySemi, fontSize: 14, color: C.text },
  convMeta: { fontFamily: Fonts.body, fontSize: 11, color: C.muted },
  convDelete: { fontFamily: Fonts.bodySemi, fontSize: 12, color: '#C62828' },
});
