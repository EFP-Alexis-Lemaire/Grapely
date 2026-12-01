import { useEffect, useMemo, useRef, useState } from 'react';
import {
  ActivityIndicator, Alert, Image, KeyboardAvoidingView, Platform, Pressable,
  ScrollView, StyleSheet, Text, TextInput, View,
} from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import * as ImagePicker from 'expo-image-picker';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { supabase } from '@/lib/supabase';
import { useUserStore } from '@/store/useUserStore';
import { Fonts } from '@/constants/fonts';
import Mascot from '@/components/Mascot';
import {
  listRecent, lookupWine, toggleFavorite,
  type WineLookup,
} from '@/lib/wineService';
import { quickAddTastedWine, quickAddToCave } from '@/lib/tastingService';
import { shareTastingFinished } from '@/lib/feedService';
import { getWineLabel, uploadWineLabel, getPendingLabelImage, clearPendingLabelImage, getScanPhoto, clearScanPhoto } from '@/lib/wineService';
import { TYPE_LABELS, predictWines } from '@/data/wineDirectory';

const COLOR_META: Record<string, { label: string; color: string }> = {
  rouge: { label: 'Rouge', color: '#8B0030' },
  blanc: { label: 'Blanc', color: '#C0A060' },
  'rosé': { label: 'Rosé', color: '#E8A0A0' },
  bulles: { label: 'Bulles', color: '#7FA8C9' },
  autre: { label: 'Vin', color: '#9E8A8F' },
};

export default function SearchScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const params = useLocalSearchParams<{ q?: string; free?: string; colorHint?: string }>();
  const profile = useUserStore((s) => s.profile);
  const isPremium = profile?.isPremium ?? false;

  const [query, setQuery] = useState('');
  const [lookup, setLookup] = useState<WineLookup | null>(null);
  const [ficheLoading, setFicheLoading] = useState(false);
  const [blocked, setBlocked] = useState(false);
  const [unknown, setUnknown] = useState(false);
  const [favLoading, setFavLoading] = useState(false);
  const [tastedLoading, setTastedLoading] = useState(false);
  const [tastedStars, setTastedStars] = useState(0);
  const [tastedDone, setTastedDone] = useState(false);
  const [caveLoading, setCaveLoading] = useState(false);
  const [caveDone, setCaveDone] = useState(false);
  const [caveQty, setCaveQty] = useState(1);
  const [recents, setRecents] = useState<WineLookup[]>([]);
  const [labelUrl, setLabelUrl] = useState<string | null>(null);
  const [labelUploading, setLabelUploading] = useState(false);
  const [pendingLabel, setPendingLabel] = useState<string | null>(null);
  const didAutoSearch = useRef(false);
  const lookupRunning = useRef(false);

  // Prédiction instantanée (annuaire local, zéro IA)
  const predictions = useMemo(
    () => (lookup ? [] : predictWines(query, 6)),
    [query, lookup]
  );

  // Recherches récentes
  useEffect(() => {
    if (!profile?.id) return;
    listRecent(profile.id).then(setRecents).catch(() => {});
  }, [profile?.id]);

  // Charger l'étiquette partagée (si disponible)
  useEffect(() => {
    if (!lookup) { setLabelUrl(null); setPendingLabel(null); return; }
    getWineLabel(lookup.wine_name).then(setLabelUrl).catch(() => setLabelUrl(null));
    // Récupérer l'image scannée en attente (si venue du scan)
    const pending = getPendingLabelImage();
    if (pending) setPendingLabel(pending);
  }, [lookup]);

  // Pré-remplissage depuis les favoris (profil)
  useEffect(() => {
    if (!didAutoSearch.current && typeof params.q === 'string' && params.q.trim()) {
      didAutoSearch.current = true;
      const q = params.q.trim();
      setQuery(q);
      void runLookup(q, params.free === '1', params.colorHint);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [params.q]);

  function handleChange(value: string) {
    setQuery(value);
    // Nouvelle frappe → on quitte la fiche pour re-chercher
    if (lookup) {
      setLookup(null);
      setBlocked(false);
      setUnknown(false);
    }
  }

  async function runLookup(name: string, free = false, colorHint?: string) {
    if (!profile?.id || lookupRunning.current) return;
    const clean = name.trim();
    if (!clean) return;
    lookupRunning.current = true;
    setLookup(null);
    setBlocked(false);
    setUnknown(false);
    setFicheLoading(true);
    try {
      const pendingPhoto = getPendingLabelImage() || getScanPhoto();
      const res = await lookupWine(profile.id, clean, isPremium, free || params.free === '1', colorHint || params.colorHint, pendingPhoto);
      if (res.status === 'blocked') {
        setBlocked(true);
      } else if (res.status === 'unknown') {
        setUnknown(true);
      } else {
        setLookup(res.lookup);
        if (profile?.id) listRecent(profile.id).then(setRecents).catch(() => {});
      }
    } catch (err: any) {
      Alert.alert('Erreur', err?.message ?? 'Recherche impossible pour le moment.');
    } finally {
      setFicheLoading(false);
      lookupRunning.current = false;
      clearScanPhoto();
    }
  }

  async function handleToggleFavorite() {
    if (!lookup || favLoading) return;
    setFavLoading(true);
    try {
      await toggleFavorite(lookup.id, !lookup.is_favorite);
      setLookup({ ...lookup, is_favorite: !lookup.is_favorite });
    } catch {
      Alert.alert('Erreur', 'Impossible de mettre à jour les favoris.');
    } finally {
      setFavLoading(false);
    }
  }

  async function handlePublishPendingLabel() {
    if (!lookup || !profile?.id || !pendingLabel || labelUploading) return;
    setLabelUploading(true);
    try {
      const url = await uploadWineLabel(profile.id, lookup.wine_name, pendingLabel);
      if (url) {
        setLabelUrl(url);
        setPendingLabel(null);
        clearPendingLabelImage();
        Alert.alert('Publié', "Photo d'étiquette mise en ligne.");
      } else {
        Alert.alert('Erreur', "Impossible de publier la photo.");
      }
    } catch {
      Alert.alert('Erreur', "Impossible de publier la photo.");
    } finally {
      setLabelUploading(false);
    }
  }

  async function handleUploadLabel() {
    if (!lookup || !profile?.id || labelUploading) return;
    const { status } = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (status !== 'granted') {
      Alert.alert('Permission requise', "Autorise l'accès à ta galerie.");
      return;
    }
    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ['images'], allowsEditing: true, quality: 0.7, base64: true,
    });
    if (result.canceled || !result.assets[0]?.base64) return;
    setLabelUploading(true);
    try {
      const url = await uploadWineLabel(profile.id, lookup.wine_name, result.assets[0].base64);
      if (url) {
        setLabelUrl(url);
        Alert.alert('Ajouté', "Photo d'étiquette enregistrée.");
      } else {
        Alert.alert('Erreur', "Impossible d'enregistrer la photo.");
      }
    } catch {
      Alert.alert('Erreur', "Impossible d'enregistrer la photo.");
    } finally {
      setLabelUploading(false);
    }
  }

  async function handleAddTasted() {
    if (!profile?.id || !lookup || tastedLoading) return;
    if (tastedStars === 0) {
      Alert.alert('Note requise', 'Choisis une note de 1 à 5 étoiles.');
      return;
    }
    setTastedLoading(true);
    try {
      const sessionId = await quickAddTastedWine(profile.id, lookup.wine_name, tastedStars);
      // Partage dans le feed (amis + historique) avec la note
      await shareTastingFinished(lookup.wine_name, 'libre', { stars: tastedStars, sessionId });
      setTastedDone(true);
      Alert.alert('Ajouté', `${lookup.wine_name} a été ajouté à tes vins dégustés et partagé dans le feed.`);
    } catch (e: any) {
      Alert.alert('Erreur', e?.message ?? "Impossible d'ajouter ce vin.");
    } finally {
      setTastedLoading(false);
    }
  }

  async function handleAddToCave() {
    if (!profile?.id || !lookup || caveLoading) return;
    setCaveLoading(true);
    try {
      const c = colorMeta?.label?.toLowerCase() ?? fiche?.color ?? null;
      const colorMap: Record<string, string> = { rouge: 'rouge', blanc: 'blanc', rosé: 'rosé', bulles: 'bulles' };
      const color = colorMap[c ?? ''] ?? fiche?.color ?? null;
      await quickAddToCave(profile.id, lookup.wine_name, {
        color,
        region: fiche?.region ?? null,
        quantity: caveQty,
      });
      setCaveDone(true);
      Alert.alert('Ajouté', `${lookup.wine_name} a été ajouté à ta cave.`);
    } catch (e: any) {
      Alert.alert('Erreur', e?.message ?? "Impossible d'ajouter à la cave.");
    } finally {
      setCaveLoading(false);
    }
  }

  const fiche = lookup?.wine_data;
  const colorMeta = fiche ? (COLOR_META[fiche.color] ?? COLOR_META.autre) : null;

  return (
    <KeyboardAvoidingView
      style={S.container}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
    >
      <View style={[S.header, { paddingTop: insets.top + 12 }]}>
        <Pressable onPress={() => router.back()} hitSlop={8}>
          <Text style={S.backBtn}>‹</Text>
        </Pressable>
        <Text style={S.headerTitle}>Recherche de vin</Text>
        <View style={{ width: 24 }} />
      </View>

      <ScrollView
        style={S.scroll}
        contentContainerStyle={S.scrollContent}
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
      >
        {/* Barre de recherche */}
        <View style={S.searchBar}>
          <Text style={S.searchIcon}>⌕</Text>
          <TextInput
            style={S.searchInput}
            placeholder="Tape un nom de vin... (ex : Margaux 2018)"
            placeholderTextColor="#9E8A8F"
            value={query}
            onChangeText={handleChange}
            autoCapitalize="none"
            autoCorrect={false}
            returnKeyType="search"
            onSubmitEditing={() => void runLookup(query)}
          />
          {query.length > 0 && (
            <Pressable onPress={() => handleChange('')} hitSlop={8}>
              <Text style={S.searchClear}>✕</Text>
            </Pressable>
          )}
        </View>
        {!isPremium && (
          <Text style={S.freeHint}>Comptes gratuits : 1 recherche et 1 scan par jour · illimité en Premium</Text>
        )}

        {/* Prédictions instantanées */}
        {predictions.length > 0 && (
          <View style={S.suggestCard}>
            {predictions.map((p, i) => (
              <Pressable
                key={`${p.n}-${i}`}
                style={[S.suggestRow, i === predictions.length - 1 && { borderBottomWidth: 0 }]}
                disabled={ficheLoading}
                onPress={() => { setQuery(p.n); void runLookup(p.n); }}
              >
                <View style={{ flex: 1 }}>
                  <Text style={S.suggestText} numberOfLines={1}>{p.n}</Text>
                  <Text style={S.suggestMeta}>{TYPE_LABELS[p.t]} · {p.r}</Text>
                </View>
                <Text style={S.suggestArrow}>›</Text>
              </Pressable>
            ))}
          </View>
        )}

        {/* Recherches récentes */}
        {!lookup && !ficheLoading && query.trim().length === 0 && recents.length > 0 && (
          <View>
            <Text style={S.recentTitle}>Récents</Text>
            <View style={S.suggestCard}>
              {recents.map((r, i) => (
                <View
                  key={r.id}
                  style={[S.suggestRow, i === recents.length - 1 && { borderBottomWidth: 0 }]}
                >
                  <Pressable
                    style={{ flex: 1 }}
                    disabled={ficheLoading}
                    onPress={() => {
                      setQuery(r.wine_name);
                      if (r.wine_data) {
                        setLookup(r);
                        setBlocked(false);
                        setUnknown(false);
                      } else {
                        void runLookup(r.wine_name);
                      }
                    }}
                  >
                    <Text style={S.suggestText} numberOfLines={1}>{r.wine_name}</Text>
                  </Pressable>
                  <Pressable
                    hitSlop={8}
                    onPress={() => void (async () => {
                      try {
                        await toggleFavorite(r.id, !r.is_favorite);
                        setRecents((prev) => prev.map((x) =>
                          x.id === r.id ? { ...x, is_favorite: !x.is_favorite } : x
                        ));
                      } catch {
                        Alert.alert('Erreur', 'Impossible de mettre à jour les favoris.');
                      }
                    })()}
                  >
                    <Text style={[S.favStar, r.is_favorite && S.favStarActive]}>
                      {r.is_favorite ? '★' : '☆'}
                    </Text>
                  </Pressable>
                </View>
              ))}
            </View>
          </View>
        )}

        {/* Chargement fiche */}
        {ficheLoading && (
          <View style={S.center}>
            <ActivityIndicator color="#8B0030" size="large" />
            <Text style={S.loadingText}>Goutte consulte ses archives...</Text>
          </View>
        )}

        {/* Limite gratuite atteinte */}
        {blocked && !ficheLoading && (
          <View style={S.center}>
            <Mascot size={80} mood="thinking" />
            <Text style={S.emptyTitle}>Recherche du jour épuisée</Text>
            <Text style={S.emptyText}>
              Tu as utilisé ta recherche gratuite du jour. Passe à Premium pour chercher et scanner sans limite — et garder tes favoris.
            </Text>
            <Pressable style={S.premiumBtn} onPress={() => router.push('/premium' as any)}>
              <Text style={S.premiumBtnText}>Passer à Premium</Text>
            </Pressable>
          </View>
        )}

        {/* Vin introuvable */}
        {unknown && !ficheLoading && (
          <View style={S.center}>
            <Mascot size={80} mood="thinking" />
            <Text style={S.emptyTitle}>Vin introuvable</Text>
            <Text style={S.emptyText}>
              Je ne connais pas ce vin. Vérifie l'orthographe ou essaie « domaine + appellation ».
            </Text>
            <Pressable
              style={S.manualBtn}
              onPress={() => {
                setUnknown(false);
                setQuery('');
              }}
            >
              <Text style={S.manualBtnText}>Taper le nom manuellement</Text>
            </Pressable>
          </View>
        )}

        {/* Fiche vin */}
        {fiche && lookup && (
          <View style={S.fiche}>
            <View style={S.ficheHeader}>
              <View style={{ flex: 1 }}>
                <Text style={S.ficheName}>{fiche.display_name}</Text>
                <Text style={S.ficheRegion}>
                  {[fiche.region, fiche.country].filter(Boolean).join(' · ') || 'Origine inconnue'}
                </Text>
              </View>
              {colorMeta && (
                <View style={[S.colorPill, { backgroundColor: colorMeta.color }]}>
                  <Text style={S.colorPillText}>{colorMeta.label}</Text>
                </View>
              )}
            </View>

            {labelUrl && (
              <Image source={{ uri: labelUrl }} style={S.labelImage} resizeMode="contain" />
            )}

            {pendingLabel && !labelUrl ? (
              <View style={{ gap: 6 }}>
                <Text style={S.labelBtnText}>Photo scannée :</Text>
                <Image source={{ uri: `data:image/jpeg;base64,${pendingLabel}` }} style={S.labelImage} resizeMode="contain" />
                <Pressable
                  style={S.labelBtn}
                  onPress={handlePublishPendingLabel}
                  disabled={labelUploading}
                >
                  {labelUploading ? (
                    <ActivityIndicator color="#8B0030" size="small" />
                  ) : (
                    <Text style={S.labelBtnText}>📤 Publier cette étiquette</Text>
                  )}
                </Pressable>
                <Pressable onPress={() => { setPendingLabel(null); clearPendingLabelImage(); }}>
                  <Text style={[S.labelBtnText, { color: '#9E8A8F' }]}>Ignorer</Text>
                </Pressable>
              </View>
            ) : (
              <Pressable
                style={S.labelBtn}
                onPress={handleUploadLabel}
                disabled={labelUploading}
              >
                {labelUploading ? (
                  <ActivityIndicator color="#8B0030" size="small" />
                ) : (
                  <Text style={S.labelBtnText}>
                    {labelUrl ? "📷 Remplacer la photo d'étiquette" : "📷 Ajouter une photo d'étiquette"}
                  </Text>
                )}
              </Pressable>
            )}

            <Text style={S.ficheDesc}>{fiche.description}</Text>

            {fiche.grapes.length > 0 && (
              <>
                <Text style={S.ficheSection}>Cépages</Text>
                <View style={S.chips}>
                  {fiche.grapes.map((g) => (
                    <View key={g} style={S.chip}><Text style={S.chipText}>{g}</Text></View>
                  ))}
                </View>
              </>
            )}

            {fiche.aromas.length > 0 && (
              <>
                <Text style={S.ficheSection}>Arômes</Text>
                <View style={S.chips}>
                  {fiche.aromas.map((a) => (
                    <View key={a} style={[S.chip, S.chipWine]}>
                      <Text style={[S.chipText, S.chipWineText]}>{a}</Text>
                    </View>
                  ))}
                </View>
              </>
            )}

            {fiche.pairings.length > 0 && (
              <>
                <Text style={S.ficheSection}>Accords</Text>
                {fiche.pairings.map((p) => (
                  <Text key={p} style={S.pairing}>· {p}</Text>
                ))}
              </>
            )}

            <View style={S.infos}>
              {fiche.serving_temp && <InfoRow label="Service" value={fiche.serving_temp} />}
              {fiche.price_range && <InfoRow label="Prix" value={fiche.price_range} />}
              {fiche.aging && <InfoRow label="Garde" value={fiche.aging} />}
            </View>

            {!!fiche.fun_fact && (
              <View style={S.funBox}>
                <Text style={S.funText}>{fiche.fun_fact}</Text>
              </View>
            )}

            <Pressable
              style={[S.favBtn, lookup.is_favorite && S.favBtnActive]}
              onPress={handleToggleFavorite}
              disabled={favLoading}
            >
              {favLoading
                ? <ActivityIndicator color={lookup.is_favorite ? '#fff' : '#8B0030'} size="small" />
                : <Text style={[S.favBtnText, lookup.is_favorite && S.favBtnTextActive]}>
                    {lookup.is_favorite ? 'Dans mes favoris ✓' : '+ Ajouter aux favoris'}
                  </Text>}
            </Pressable>

            {/* Ajouter à mes vins dégustés */}
            <View style={S.tastedBox}>
              <Text style={S.tastedTitle}>Ajouter à mes vins dégustés</Text>
              <View style={S.tastedStarsRow}>
                {[1, 2, 3, 4, 5].map((s) => (
                  <Pressable key={s} hitSlop={6} onPress={() => { setTastedStars(s); setTastedDone(false); }}>
                    <Text style={{ fontSize: 26, opacity: tastedStars >= s ? 1 : 0.25 }}>
                      {tastedStars >= s ? '★' : '☆'}
                    </Text>
                  </Pressable>
                ))}
              </View>
              <Pressable
                style={[S.tastedBtn, (tastedLoading || tastedStars === 0 || tastedDone) && { opacity: 0.5 }]}
                onPress={handleAddTasted}
                disabled={tastedLoading || tastedStars === 0 || tastedDone}
              >
                {tastedLoading ? (
                  <ActivityIndicator color="#fff" size="small" />
                ) : (
                  <Text style={S.tastedBtnText}>
                    {tastedDone ? 'Ajouté ✓' : 'Ajouter avec cette note'}
                  </Text>
                )}
              </Pressable>
            </View>

            {/* Ajouter à ma cave */}
            <View style={S.caveRow}>
              <View style={S.qtyRow}>
                <Pressable style={S.qtyBtn} onPress={() => setCaveQty((q) => Math.max(1, q - 1))}>
                  <Text style={S.qtyBtnText}>−</Text>
                </Pressable>
                <Text style={S.qtyVal}>{caveQty}</Text>
                <Pressable style={S.qtyBtn} onPress={() => setCaveQty((q) => q + 1)}>
                  <Text style={S.qtyBtnText}>+</Text>
                </Pressable>
              </View>
              <Pressable
                style={[S.caveBtn, { flex: 1 }, (caveLoading || caveDone) && { opacity: 0.5 }]}
                onPress={handleAddToCave}
                disabled={caveLoading || caveDone}
              >
                {caveLoading ? (
                  <ActivityIndicator color="#fff" size="small" />
                ) : (
                  <Text style={S.caveBtnText}>{caveDone ? 'Dans ma cave ✓' : '📦 Ajouter à ma cave'}</Text>
                )}
              </Pressable>
            </View>

            <Pressable
              style={S.sommelierBtn}
              onPress={() => router.push({
                pathname: '/(tabs)/chat',
                params: {
                  prefill: `Parle-moi de ce vin : ${fiche.display_name}${fiche.region ? ` (${fiche.region})` : ''}. Qu'en penses-tu ?`,
                },
              } as any)}
            >
              <Text style={S.sommelierBtnText}>En discuter avec Goutte →</Text>
            </Pressable>
          </View>
        )}

        <View style={{ height: 40 }} />
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

function InfoRow({ label, value }: { label: string; value: string }) {
  return (
    <View style={S.infoRow}>
      <Text style={S.infoLabel}>{label}</Text>
      <Text style={S.infoValue}>{value}</Text>
    </View>
  );
}

const S = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#FBF7F4' },
  header: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between',
    paddingHorizontal: 20, paddingBottom: 12,
  },
  backBtn: { fontFamily: Fonts.bodyBold, fontSize: 28, color: '#8B0030', width: 24 },
  headerTitle: { fontFamily: Fonts.display, fontSize: 22, color: '#1A0008' },
  scroll: { flex: 1 },
  scrollContent: { paddingHorizontal: 20, gap: 10 },

  searchBar: {
    flexDirection: 'row', alignItems: 'center', gap: 8,
    backgroundColor: '#fff', borderWidth: 1.5, borderColor: '#E8D5DB',
    borderRadius: 14, paddingHorizontal: 14, paddingVertical: 12,
  },
  searchIcon: { fontSize: 18, color: '#8B0030' },
  searchInput: { flex: 1, fontFamily: Fonts.body, fontSize: 15, color: '#1A0008' },
  searchClear: { fontSize: 14, color: '#9E8A8F', padding: 4 },
  freeHint: { fontFamily: Fonts.body, fontSize: 11, color: '#9E8A8F', textAlign: 'center' },

  suggestCard: {
    backgroundColor: '#fff', borderRadius: 14, borderWidth: 1,
    borderColor: '#E8D5DB', paddingHorizontal: 14,
  },
  suggestRow: {
    flexDirection: 'row', alignItems: 'center', gap: 8,
    paddingVertical: 12, borderBottomWidth: 1, borderBottomColor: '#F0E4E8',
  },
  suggestText: { fontFamily: Fonts.bodySemi, fontSize: 14, color: '#1A0008' },
  suggestMeta: { fontFamily: Fonts.body, fontSize: 11, color: '#9E8A8F', marginTop: 1 },
  suggestArrow: { fontFamily: Fonts.bodyBold, fontSize: 18, color: '#C8B4BB' },
  recentTitle: {
    fontFamily: Fonts.bodySemi, fontSize: 11, color: '#9E8A8F',
    textTransform: 'uppercase', letterSpacing: 0.8, marginTop: 4,
  },
  favStar: { fontSize: 20, color: '#C8B4BB', padding: 4 },
  favStarActive: { color: '#C0A060' },

  center: { alignItems: 'center', gap: 10, paddingVertical: 32, paddingHorizontal: 16 },
  loadingText: { fontFamily: Fonts.body, fontSize: 13, color: '#9E8A8F' },
  emptyTitle: { fontFamily: Fonts.display, fontSize: 24, color: '#1A0008', textAlign: 'center' },
  emptyText: { fontFamily: Fonts.body, fontSize: 14, color: '#9E8A8F', textAlign: 'center', lineHeight: 21 },
  premiumBtn: {
    backgroundColor: '#1A0008', borderRadius: 14, paddingVertical: 15,
    paddingHorizontal: 32, marginTop: 8,
  },
  premiumBtnText: { fontFamily: Fonts.bodyBold, fontSize: 15, color: '#F5E6C8' },
  manualBtn: {
    marginTop: 16, backgroundColor: '#8B0030', borderRadius: 14,
    paddingVertical: 14, paddingHorizontal: 24, alignItems: 'center',
  },
  manualBtnText: { fontFamily: Fonts.bodyBold, fontSize: 15, color: '#fff' },

  fiche: { backgroundColor: '#fff', borderRadius: 18, borderWidth: 1, borderColor: '#E8D5DB', padding: 18, gap: 10 },
  ficheHeader: { flexDirection: 'row', alignItems: 'flex-start', gap: 10 },
  ficheName: { fontFamily: Fonts.display, fontSize: 22, color: '#1A0008', lineHeight: 28 },
  ficheRegion: { fontFamily: Fonts.bodySemi, fontSize: 13, color: '#8B0030', marginTop: 3 },
  colorPill: { borderRadius: 20, paddingHorizontal: 12, paddingVertical: 5 },
  colorPillText: { fontFamily: Fonts.bodyBold, fontSize: 11, color: '#fff' },
  ficheDesc: { fontFamily: Fonts.body, fontSize: 14, color: '#1A0008', lineHeight: 21 },
  ficheSection: {
    fontFamily: Fonts.bodySemi, fontSize: 11, color: '#9E8A8F',
    textTransform: 'uppercase', letterSpacing: 0.8, marginTop: 4,
  },
  chips: { flexDirection: 'row', flexWrap: 'wrap', gap: 7 },
  chip: {
    borderWidth: 1, borderColor: '#E8D5DB', backgroundColor: '#FBF7F4',
    borderRadius: 20, paddingHorizontal: 11, paddingVertical: 6,
  },
  chipText: { fontFamily: Fonts.bodySemi, fontSize: 12, color: '#1A0008' },
  chipWine: { backgroundColor: 'rgba(139,0,48,0.07)', borderColor: '#8B0030' },
  chipWineText: { color: '#8B0030' },
  pairing: { fontFamily: Fonts.body, fontSize: 13, color: '#1A0008', lineHeight: 20 },
  infos: { borderTopWidth: 1, borderTopColor: '#F0E4E8', paddingTop: 10, gap: 6, marginTop: 4 },
  infoRow: { flexDirection: 'row', justifyContent: 'space-between' },
  infoLabel: { fontFamily: Fonts.body, fontSize: 13, color: '#9E8A8F' },
  infoValue: { fontFamily: Fonts.bodySemi, fontSize: 13, color: '#1A0008' },
  funBox: {
    backgroundColor: '#FFF8E1', borderRadius: 12, padding: 12,
    borderWidth: 1, borderColor: '#F9A825',
  },
  funText: { fontFamily: Fonts.body, fontSize: 13, color: '#1A0008', lineHeight: 19 },
  favBtn: {
    borderRadius: 14, paddingVertical: 14, alignItems: 'center', marginTop: 6,
    backgroundColor: '#fff', borderWidth: 1.5, borderColor: '#8B0030',
  },
  favBtnActive: { backgroundColor: '#8B0030' },
  favBtnText: { fontFamily: Fonts.bodyBold, fontSize: 14, color: '#8B0030' },
  favBtnTextActive: { color: '#fff' },
  sommelierBtn: {
    borderRadius: 14, paddingVertical: 14, alignItems: 'center',
    backgroundColor: '#1A0008',
  },
  sommelierBtnText: { fontFamily: Fonts.bodyBold, fontSize: 14, color: '#F5E6C8' },
  tastedBox: {
    backgroundColor: '#fff', borderRadius: 14, borderWidth: 1, borderColor: '#E8D5DB',
    padding: 14, gap: 8, marginTop: 6,
  },
  tastedTitle: { fontFamily: Fonts.bodySemi, fontSize: 13, color: '#1A0008' },
  tastedStarsRow: { flexDirection: 'row', gap: 6, justifyContent: 'center' },
  tastedBtn: {
    backgroundColor: '#8B0030', borderRadius: 12, paddingVertical: 12, alignItems: 'center', marginTop: 4,
  },
  tastedBtnText: { fontFamily: Fonts.bodyBold, fontSize: 14, color: '#fff' },
  caveBtn: {
    backgroundColor: '#8B0030', borderRadius: 14, paddingVertical: 14, alignItems: 'center', marginTop: 6,
  },
  caveBtnText: { fontFamily: Fonts.bodyBold, fontSize: 14, color: '#fff' },
  caveRow: { flexDirection: 'row', alignItems: 'center', gap: 8, marginTop: 6 },
  qtyRow: { flexDirection: 'row', alignItems: 'center', gap: 6, backgroundColor: '#fff', borderWidth: 1, borderColor: '#E8D5DB', borderRadius: 12, paddingHorizontal: 8, paddingVertical: 6 },
  qtyBtn: { width: 28, height: 28, borderRadius: 8, backgroundColor: '#F0EDE8', alignItems: 'center', justifyContent: 'center' },
  qtyBtnText: { fontFamily: Fonts.bodyBold, fontSize: 16, color: '#8B0030' },
  qtyVal: { fontFamily: Fonts.bodyBold, fontSize: 15, color: '#1A0008', minWidth: 24, textAlign: 'center' },
  labelImage: { width: '100%', height: 200, borderRadius: 12, backgroundColor: '#F0EDE8' },
  labelBtn: {
    alignSelf: 'center', paddingHorizontal: 14, paddingVertical: 8, borderRadius: 10,
    borderWidth: 1, borderColor: '#E8D5DB', backgroundColor: '#fff',
  },
  labelBtnText: { fontFamily: Fonts.bodySemi, fontSize: 12, color: '#8B0030' },
});
