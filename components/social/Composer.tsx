import { useRef, useState } from 'react';
import {
  ActivityIndicator, Alert, Image, Pressable, StyleSheet, Text, TextInput, View,
} from 'react-native';
import * as ImagePicker from 'expo-image-picker';
import { supabase } from '@/lib/supabase';
import { Fonts } from '@/constants/fonts';
import { publishManualPost } from '@/lib/feedService';
import { uploadPhoto } from '@/lib/photoUpload';
import { CameraIcon } from '@/components/UiIcons';
import type { Friend } from '@/lib/friendsService';

// ── Partager manuellement quelque chose ──────────────────────────────────────
// Autocomplétion @pseudo basée sur les amis (+ soi).

interface Props {
  friends: Friend[];
  myUsername: string;
  onPublished: () => void;
}

export default function Composer({ friends, myUsername, onPublished }: Props) {
  const [text, setText] = useState('');
  const [publishing, setPublishing] = useState(false);
  const [mentionQuery, setMentionQuery] = useState<string | null>(null);
  const [photo, setPhoto] = useState<{ b64?: string; uri: string } | null>(null);
  const lastPublishRef = useRef(0);

  function handleChange(value: string) {
    setText(value);
    // Détecter un @ en cours de frappe (dernier mot commençant par @)
    const m = value.slice(0).match(/@([a-zA-Z0-9_]{0,20})$/);
    setMentionQuery(m ? m[1].toLowerCase() : null);
  }

  function insertMention(username: string) {
    setText((prev) => prev.replace(/@[a-zA-Z0-9_]{0,20}$/, `@${username} `));
    setMentionQuery(null);
  }

  async function pickPhoto(fromCamera: boolean) {
    try {
      const perm = fromCamera
        ? await ImagePicker.requestCameraPermissionsAsync()
        : await ImagePicker.requestMediaLibraryPermissionsAsync();
      if (perm.status !== 'granted') {
        Alert.alert('Permission requise', "Autorise l'accès pour joindre une photo.");
        return;
      }
      const result = fromCamera
        ? await ImagePicker.launchCameraAsync({ allowsEditing: true, quality: 0.6, base64: true })
        : await ImagePicker.launchImageLibraryAsync({ mediaTypes: ['images'], allowsEditing: true, quality: 0.6, base64: true });
      if (result.canceled || !result.assets[0]) return;
      setPhoto({ b64: result.assets[0].base64 ?? undefined, uri: result.assets[0].uri });
    } catch {
      Alert.alert('Erreur', "Impossible de récupérer la photo.");
    }
  }

  function askPhotoSource() {
    Alert.alert('Joindre une photo', undefined, [
      { text: 'Annuler', style: 'cancel' },
      { text: 'Prendre une photo', onPress: () => void pickPhoto(true) },
      { text: 'Choisir dans la galerie', onPress: () => void pickPhoto(false) },
    ]);
  }

  async function handlePublish() {
    if ((!text.trim() && !photo) || publishing) return;
    // Anti-flood : 30 s entre deux publications
    if (Date.now() - lastPublishRef.current < 30000) {
      Alert.alert('Doucement 🍷', 'Attends quelques secondes avant de republier.');
      return;
    }
    setPublishing(true);
    try {
      let photoUrl: string | null = null;
      if (photo?.b64) {
        const { data: { user } } = await supabase.auth.getUser();
        if (!user) throw new Error('Non connecté');
        photoUrl = await uploadPhoto({ base64: photo.b64, userId: user.id, prefix: 'post' });
      }
      await publishManualPost(text.trim() || 'a partagé une photo', photoUrl);
      lastPublishRef.current = Date.now();
      setText('');
      setPhoto(null);
      setMentionQuery(null);
      onPublished();
    } catch (err: any) {
      if (err?.message === 'MODERATED') {
        Alert.alert(
          'Publication refusée',
          'Ce contenu ne respecte pas la charte Rovinna : restons courtois et parlons vin 🍷'
        );
      } else {
        Alert.alert('Erreur', err?.message ?? 'Impossible de publier.');
      }
    } finally {
      setPublishing(false);
    }
  }

  const candidates = mentionQuery !== null
    ? [{ username: myUsername }, ...friends]
        .filter((f, i, arr) => f.username && arr.findIndex((x) => x.username === f.username) === i)
        .filter((f) => f.username.toLowerCase().startsWith(mentionQuery))
        .slice(0, 5)
    : [];

  const canPublish = (text.trim().length > 0 || photo) && !publishing;

  return (
    <View style={S.card}>
      <TextInput
        style={S.input}
        placeholder="Partager quelque chose avec tes amis... (@ pour mentionner)"
        placeholderTextColor="#9E8A8F"
        multiline
        value={text}
        onChangeText={handleChange}
        maxLength={500}
      />
      {/* Charte retirée pour alléger l'interface */}
      {photo && (
        <View style={S.previewRow}>
          <Image source={{ uri: photo.uri }} style={S.preview} />
          <Pressable onPress={() => setPhoto(null)} hitSlop={8}>
            <Text style={S.previewRemove}>Retirer ✕</Text>
          </Pressable>
        </View>
      )}
      {candidates.length > 0 && (
        <View style={S.suggestBox}>
          {candidates.map((c) => (
            <Pressable key={c.username} style={S.suggestRow} onPress={() => insertMention(c.username)}>
              <Text style={S.suggestAt}>@</Text>
              <Text style={S.suggestName}>{c.username}</Text>
            </Pressable>
          ))}
        </View>
      )}
      <View style={S.footer}>
        <View style={S.footerLeft}>
          <Text style={S.counter}>{text.length}/500</Text>
          <Pressable style={S.attachBtn} onPress={askPhotoSource} hitSlop={6}>
            <CameraIcon size={18} />
            <Text style={S.attachLabel}>Photo</Text>
          </Pressable>
        </View>
        <Pressable style={[S.publishBtn, !canPublish && S.publishBtnDisabled]} onPress={handlePublish} disabled={!canPublish}>
          {publishing
            ? <ActivityIndicator color="#fff" size="small" />
            : <Text style={S.publishBtnText}>Publier</Text>}
        </Pressable>
      </View>
    </View>
  );
}

const S = StyleSheet.create({
  card: {
    backgroundColor: '#fff', borderRadius: 16, borderWidth: 1,
    borderColor: '#E8D5DB', padding: 14, gap: 10,
  },
  input: {
    fontFamily: Fonts.body, fontSize: 14, color: '#1A0008',
    minHeight: 44, maxHeight: 140, lineHeight: 20,
  },
  charter: { fontFamily: Fonts.body, fontSize: 11, color: '#9E8A8F' },
  suggestBox: {
    borderTopWidth: 1, borderTopColor: '#E8D5DB', paddingTop: 6, gap: 2,
  },
  suggestRow: { flexDirection: 'row', alignItems: 'center', gap: 2, paddingVertical: 6 },
  suggestAt: { fontFamily: Fonts.bodyBold, fontSize: 13, color: '#8B0030' },
  suggestName: { fontFamily: Fonts.bodySemi, fontSize: 13, color: '#1A0008' },
  footer: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  footerLeft: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  counter: { fontFamily: Fonts.body, fontSize: 11, color: '#9E8A8F' },
  attachBtn: { flexDirection: 'row', alignItems: 'center', gap: 5 },
  attachLabel: { fontFamily: Fonts.bodySemi, fontSize: 12, color: '#8B0030' },
  previewRow: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  preview: { width: 56, height: 56, borderRadius: 10 },
  previewRemove: { fontFamily: Fonts.bodySemi, fontSize: 12, color: '#9E8A8F' },
  publishBtn: {
    backgroundColor: '#8B0030', borderRadius: 12,
    paddingVertical: 9, paddingHorizontal: 22,
  },
  publishBtnDisabled: { opacity: 0.4 },
  publishBtnText: { fontFamily: Fonts.bodyBold, fontSize: 13, color: '#fff' },
});
