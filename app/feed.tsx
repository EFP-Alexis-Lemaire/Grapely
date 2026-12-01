import { useEffect } from 'react';
import { ActivityIndicator, View } from 'react-native';
import { useRouter } from 'expo-router';

// ── Compatibilité : le fil vit désormais sur l'accueil ───────────────────────
// Les anciennes routes / deep links vers /feed retombent sur les tabs.
export default function FeedRedirect() {
  const router = useRouter();

  useEffect(() => {
    const t = setTimeout(() => router.replace('/(tabs)' as any), 50);
    return () => clearTimeout(t);
  }, []);

  return (
    <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center', backgroundColor: '#FBF7F4' }}>
      <ActivityIndicator color="#8B0030" />
    </View>
  );
}
