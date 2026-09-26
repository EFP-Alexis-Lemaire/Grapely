import { useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  Pressable,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { Image } from 'expo-image';
import * as ImagePicker from 'expo-image-picker';
import { supabase } from '@/lib/supabase';
import { useUserStore } from '@/store/useUserStore';
import { Fonts } from '@/constants/fonts';

interface AvatarProps {
  size?: number;
  editable?: boolean;
}

export default function Avatar({ size = 56, editable = false }: AvatarProps) {
  const { profile, updateProfile } = useUserStore();
  const [uploading, setUploading] = useState(false);

  const initials = profile?.username
    ? profile.username.slice(0, 2).toUpperCase()
    : '?';

  const avatarUrl = profile?.avatarUrl ?? null;

  async function pickAndUpload() {
    const { status } = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (status !== 'granted') {
      Alert.alert('Permission requise', "Autorise l'accès à ta galerie pour changer ton avatar.");
      return;
    }

    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ['images'],
      allowsEditing: true,
      aspect: [1, 1],
      quality: 0.7,
      base64: true,    // ← demander base64 directement
    });

    if (result.canceled || !result.assets[0]) return;

    const asset = result.assets[0];
    if (!asset.base64) {
      Alert.alert('Erreur', "Impossible de lire l'image.");
      return;
    }
    setUploading(true);

    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) throw new Error('Non connecté');

      const ext = (asset.uri.split('.').pop() ?? 'jpg').toLowerCase();
      const mimeType = ext === 'jpg' ? 'image/jpeg' : `image/${ext}`;
      const filePath = `${user.id}/avatar.${ext}`;

      // Convertir base64 → Uint8Array — pas de blob natif lent
      const binary = atob(asset.base64);
      const bytes = new Uint8Array(binary.length);
      for (let i = 0; i < binary.length; i++) bytes[i] = binary.charCodeAt(i);

      const { error: uploadError } = await supabase.storage
        .from('avatars')
        .upload(filePath, bytes, { upsert: true, contentType: mimeType });

      if (uploadError) throw uploadError;

      const { data: { publicUrl } } = supabase.storage
        .from('avatars')
        .getPublicUrl(filePath);

      // Add cache buster
      const urlWithCache = `${publicUrl}?t=${Date.now()}`;

      await supabase
        .from('profiles')
        .update({ avatar_url: urlWithCache })
        .eq('id', user.id);

      updateProfile({ avatarUrl: urlWithCache });
    } catch (err: any) {
      Alert.alert('Erreur', err.message ?? "Impossible d'uploader l'avatar.");
    } finally {
      setUploading(false);
    }
  }

  const containerStyle = {
    width: size,
    height: size,
    borderRadius: size / 2,
  };

  return (
    <Pressable
      onPress={editable ? pickAndUpload : undefined}
      disabled={!editable || uploading}
      style={[styles.wrapper, containerStyle]}
    >
      {avatarUrl ? (
        <Image
          source={{ uri: avatarUrl }}
          style={[styles.image, containerStyle]}
          contentFit="cover"
          transition={200}
        />
      ) : (
        <View style={[styles.placeholder, containerStyle]}>
          <Text style={[styles.initials, { fontSize: size * 0.32 }]}>{initials}</Text>
        </View>
      )}

      {uploading && (
        <View style={[styles.uploadOverlay, containerStyle]}>
          <ActivityIndicator color="#fff" size="small" />
        </View>
      )}

      {editable && !uploading && (
        <View style={styles.editBadge}>
          <Text style={styles.editBadgeText}>✎</Text>
        </View>
      )}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  wrapper: { position: 'relative' },
  image: {},
  placeholder: {
    backgroundColor: '#8B0030',
    alignItems: 'center',
    justifyContent: 'center',
  },
  initials: {
    fontFamily: Fonts.bodyBold,
    color: '#FFFFFF',
  },
  uploadOverlay: {
    position: 'absolute',
    backgroundColor: 'rgba(0,0,0,0.45)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  editBadge: {
    position: 'absolute',
    bottom: 0,
    right: 0,
    backgroundColor: '#8B0030',
    width: 20,
    height: 20,
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 2,
    borderColor: '#FBF7F4',
  },
  editBadgeText: {
    color: '#fff',
    fontSize: 10,
  },
});
