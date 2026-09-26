import { useEffect } from 'react';
import { ActivityIndicator, View } from 'react-native';
import { useRouter } from 'expo-router';
import { useSegments } from 'expo-router';

/**
 * Route de callback OAuth / email confirmation.
 * Le vrai traitement est fait dans _layout.tsx via Linking.
 * Cette page sert juste d'écran de transition.
 */
export default function AuthCallback() {
  const router = useRouter();

  useEffect(() => {
    // Laisse _layout.tsx décider de la destination via le guard
    const timeout = setTimeout(() => {
      router.replace('/(auth)');
    }, 2000);
    return () => clearTimeout(timeout);
  }, []);

  return (
    <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center', backgroundColor: '#FBF7F4' }}>
      <ActivityIndicator color="#8B0030" size="large" />
    </View>
  );
}
