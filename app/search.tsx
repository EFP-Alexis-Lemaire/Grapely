import { useEffect, useRef, useState } from 'react';
import {
  ActivityIndicator, Alert, KeyboardAvoidingView, Platform, Pressable,
  ScrollView, StyleSheet, Text, TextInput, View,
} from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { supabase } from '@/lib/supabase';
import { useUserStore } from '@/store/useUserStore';
import { Fonts } from '@/constants/fonts';
import Mascot from '@/components/Mascot';
import {
  lookupWine, suggestWines, toggleFavorite,
  type WineLookup,
} from '@/lib/wineService';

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
  const params = useLocalSearchParams<{ q?: string }>();
  const profile = useUserStore((s) => s.profile);
  const isPremium = profile?.isPremium ?? false;

  const [query, setQuery] = useState('');
  const [suggestions, setSuggestions] = useState<string[]>([]);
  const [suggestLoading, setSuggestLoading] = useState(false);
  const [lookup, setLookup] = useState<WineLookup | null>(null);
  const [ficheLoading, setFicheLoading] = useState(false);
  const [blocked, setBlocked] = useState(false);
  const [unknown, setUnknown] = useState(false);
  const [favLoading, setFavLoading] = useState(false);
  const didAutoSearch = useRef(false);
  const lookupRunning = useRef(false);

  // Pré-remplissage depuis les favoris (profil)
  useEffect(() => {
    if (!didAutoSearch.current && typeof params.q === 'string' && params.q.trim()) {
      didAutoSearch.current = true;
      const q = params.q.trim();
      setQuery(q);
      void runLookup(q);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [params.q]);

  // Autocomplétion avec debounce
  useEffect(() => {
    if (query.trim().length < 2 || lookup) {
      setSuggestions([]);
      return;
    }
    setSuggestLoading(true);
    const t = setTimeout(async () => {
      try {
        setSuggestions(await suggestWines(query));
      } catch {
        setSuggestions([]);
      } finally {
        setSuggestLoading(false);
      }
    }, 500);
    return () => clearTimeout(t);
  }, [query, lookup]);

  function handleChange(value: string) {
    setQuery(value);
    // Nouvelle frappe → on quitte la fiche pour re-chercher
    if (lookup) {
      setLookup(null);
      setBlocked(false);
      setUnknown(false);
    }
  }

  async function runLookup(name: string) {
    if (!profile?.id || lookupRunning.current) return;
    const clean = name.trim();
    if (!clean) return;
    lookupRunning.current = true;
    setSuggestions([]);
    setLookup(null);
    setBlocked(false);
    setUnknown(false);
    setFicheLoading(true);
    try {
      const res = await lookupWine(profile.id, clean, isPremium);
      if (res.status === 'blocked') {
        setBlocked(true);
      } else if (res.status === 'unknown') {
        setUnknown(true);
      } else {
        setLookup(res.lookup);
      }
    } catch (err: any) {
      Alert.alert('Erreur', err?.message ?? 'Recherche impossible pour le moment.');
    } finally {
      setFicheLoading(false);
      lookupRunning.current = false;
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
          {suggestLoading
            ? <ActivityIndicator size="small" color="#8B0030" />
            : query.length > 0 && (
              <Pressable onPress={() => handleChange('')} hitSlop={8}>
                <Text style={S.searchClear}>✕</Text>
              </Pressable>
            )}
        </View>
        {!isPremium && (
          <Text style={S.freeHint}>Comptes gratuits : 1 recherche · illimité en Premium</Text>
        )}

        {/* Suggestions */}
        {suggestions.length > 0 && (
          <View style={S.suggestCard}>
            {suggestions.map((s, i) => (
              <Pressable
                key={`${s}-${i}`}
                style={[S.suggestRow, i === suggestions.length - 1 && { borderBottomWidth: 0 }]}
                disabled={ficheLoading}
                onPress={() => { setQuery(s); void runLookup(s); }}
              >
                <Text style={S.suggestText} numberOfLines={1}>{s}</Text>
                <Text style={S.suggestArrow}>›</Text>
              </Pressable>
            ))}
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
            <Text style={S.emptyTitle}>Recherche épuisée</Text>
            <Text style={S.emptyText}>
              Ton compte gratuit inclut 1 recherche de vin. Passe à Premium pour explorer sans limite — et garder tes favoris.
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
  suggestText: { flex: 1, fontFamily: Fonts.bodySemi, fontSize: 14, color: '#1A0008' },
  suggestArrow: { fontFamily: Fonts.bodyBold, fontSize: 18, color: '#C8B4BB' },

  center: { alignItems: 'center', gap: 10, paddingVertical: 32, paddingHorizontal: 16 },
  loadingText: { fontFamily: Fonts.body, fontSize: 13, color: '#9E8A8F' },
  emptyTitle: { fontFamily: Fonts.display, fontSize: 24, color: '#1A0008', textAlign: 'center' },
  emptyText: { fontFamily: Fonts.body, fontSize: 14, color: '#9E8A8F', textAlign: 'center', lineHeight: 21 },
  premiumBtn: {
    backgroundColor: '#1A0008', borderRadius: 14, paddingVertical: 15,
    paddingHorizontal: 32, marginTop: 8,
  },
  premiumBtnText: { fontFamily: Fonts.bodyBold, fontSize: 15, color: '#F5E6C8' },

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
});
