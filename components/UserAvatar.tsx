import { Image } from 'expo-image';
import { StyleSheet, Text, View } from 'react-native';
import { Fonts } from '@/constants/fonts';

/** Avatar public (lecture seule) avec initiales en repli. */
export default function UserAvatar({
  username,
  avatarUrl,
  size = 44,
}: {
  username: string;
  avatarUrl?: string | null;
  size?: number;
}) {
  const initials = username ? username.slice(0, 2).toUpperCase() : '?';
  const box = { width: size, height: size, borderRadius: size / 2 };

  if (avatarUrl) {
    return (
      <Image
        source={{ uri: avatarUrl }}
        style={[styles.image, box]}
        contentFit="cover"
        transition={200}
      />
    );
  }

  return (
    <View style={[styles.placeholder, box]}>
      <Text style={[styles.initials, { fontSize: size * 0.34 }]}>{initials}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  image: { borderWidth: 1, borderColor: '#E8D5DB' },
  placeholder: {
    backgroundColor: '#8B0030',
    alignItems: 'center',
    justifyContent: 'center',
  },
  initials: { fontFamily: Fonts.bodyBold, color: '#FFFFFF' },
});
