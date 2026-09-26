import { useEffect, useState } from 'react';
import {
  ActivityIndicator, Alert, Pressable, StyleSheet, Text, View,
} from 'react-native';
import { useRouter } from 'expo-router';
import { Fonts } from '@/constants/fonts';
import Mascot from '@/components/Mascot';
import { HeartIcon } from '@/components/UiIcons';
import {
  deleteLookup, listFavorites, type WineLookup,
} from '@/lib/wineService';

// ── Wishlist : vins favoris depuis la recherche ─────────────────────────────

export default function FavoritesView({ userId }: { userId: string }) {
  const router = useRouter();
  const [favorites, setFavorites] = useState<WineLookup[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    void refresh();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [userId]);

  async function refresh() {
    setLoading(true);
    try {
      setFavorites(await listFavorites(userId));
    } catch {
      Alert.alert('Erreur', 'Impossible de charger les favoris.');
    } finally {
      setLoading(false);
    }
  }

  function handleRemove(fav: WineLookup) {
    Alert.alert('Retirer', `Retirer « ${fav.wine_name} » des favoris ?`, [
      { text: 'Annuler', style: 'cancel' },
      {
        text: 'Retirer', style: 'destructive',
        onPress: async () => {
          try {
            await deleteLookup(fav.id);
            setFavorites((prev) => prev.filter((f) => f.id !== fav.id));
          } catch {
            Alert.alert('Erreur', 'Impossible de retirer ce favori.');
          }
        },
      },
    ]);
  }

  if (loading) {
    return (
      <View style={S.center}>
        <ActivityIndicator color="#8B0030" />
      </View>
    );
  }

  if (favorites.length === 0) {
    return (
      <View style={S.emptyState}>
        <Mascot size={72} mood="thinking" />
        <Text style={S.emptyTitle}>Aucun favori</Text>
        <Text style={S.emptyText}>
          Cherche un vin puis touche « Ajouter aux favoris » pour le retrouver ici.
        </Text>
        <Pressable style={S.ctaBtn} onPress={() => router.push('/search' as any)}>
          <Text style={S.ctaBtnText}>Chercher un vin →</Text>
        </Pressable>
      </View>
    );
  }

  return (
    <View style={S.container}>
      {favorites.map((fav) => (
        <Pressable
          key={fav.id}
          style={S.card}
          onPress={() => router.push({ pathname: '/search', params: { q: fav.wine_name } } as any)}
        >
          <View style={S.heart}>
            <HeartIcon size={18} />
          </View>
          <View style={{ flex: 1 }}>
            <Text style={S.name} numberOfLines={1}>{fav.wine_data.display_name || fav.wine_name}</Text>
            <Text style={S.sub} numberOfLines={1}>
              {[fav.wine_data.region, fav.wine_data.country].filter(Boolean).join(' · ') || 'Voir la fiche'}
            </Text>
          </View>
          <Pressable onPress={() => handleRemove(fav)} hitSlop={8}>
            <Text style={S.remove}>✕</Text>
          </Pressable>
        </Pressable>
      ))}
    </View>
  );
}

const S = StyleSheet.create({
  container: { gap: 10 },
  center: { padding: 32, alignItems: 'center' },
  emptyState: {
    backgroundColor: '#fff', borderRadius: 16, borderWidth: 1,
    borderColor: '#E8D5DB', padding: 24, alignItems: 'center', gap: 8,
  },
  emptyTitle: { fontFamily: Fonts.display, fontSize: 20, color: '#1A0008' },
  emptyText: { fontFamily: Fonts.body, fontSize: 13, color: '#9E8A8F', textAlign: 'center', lineHeight: 20 },
  ctaBtn: {
    backgroundColor: '#8B0030', borderRadius: 12, paddingVertical: 12,
    paddingHorizontal: 22, marginTop: 6,
  },
  ctaBtnText: { fontFamily: Fonts.bodyBold, fontSize: 14, color: '#fff' },
  card: {
    flexDirection: 'row', alignItems: 'center', gap: 12,
    backgroundColor: '#fff', borderRadius: 14, borderWidth: 1,
    borderColor: '#E8D5DB', padding: 14,
  },
  heart: {
    width: 36, height: 36, borderRadius: 18,
    backgroundColor: 'rgba(139,0,48,0.07)',
    alignItems: 'center', justifyContent: 'center',
  },
  name: { fontFamily: Fonts.bodyBold, fontSize: 14, color: '#1A0008' },
  sub: { fontFamily: Fonts.body, fontSize: 12, color: '#9E8A8F', marginTop: 2 },
  remove: { fontFamily: Fonts.body, fontSize: 13, color: '#9E8A8F', padding: 6 },
});
