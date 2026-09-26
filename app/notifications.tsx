import { useEffect, useState } from 'react';
import {
  ActivityIndicator, Alert, Pressable, ScrollView, StyleSheet, Text, View,
} from 'react-native';
import { useRouter } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { supabase } from '@/lib/supabase';
import { useUserStore } from '@/store/useUserStore';
import { Fonts } from '@/constants/fonts';
import {
  NOTIF_META, mergePrefs, saveNotifPrefs, type NotifPrefs,
} from '@/lib/notifications';

// ── Préférences de notifications (granulaires) ──────────────────────────────

export default function NotificationsScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const profile = useUserStore((s) => s.profile);

  const [prefs, setPrefs] = useState<NotifPrefs | null>(null);
  const [newsletter, setNewsletter] = useState(false);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    (async () => {
      if (!profile?.id) return;
      try {
        const { data } = await supabase
          .from('profiles')
          .select('notif_prefs, newsletter_optin')
          .eq('id', profile.id)
          .maybeSingle();
        setPrefs(mergePrefs(data?.notif_prefs));
        setNewsletter(data?.newsletter_optin ?? false);
      } catch {
        setPrefs(mergePrefs(null));
      } finally {
        setLoading(false);
      }
    })();
  }, [profile?.id]);

  function toggle(key: keyof NotifPrefs) {
    setPrefs((prev) => (prev ? { ...prev, [key]: !prev[key] } : prev));
  }

  async function handleSave() {
    if (!profile?.id || !prefs || saving) return;
    setSaving(true);
    try {
      await saveNotifPrefs(profile.id, prefs);
      const { error } = await supabase
        .from('profiles')
        .update({ newsletter_optin: newsletter })
        .eq('id', profile.id);
      if (error) throw error;
      router.back();
    } catch {
      Alert.alert('Erreur', 'Impossible d\u2019enregistrer.');
    } finally {
      setSaving(false);
    }
  }

  return (
    <View style={S.container}>
      <View style={[S.header, { paddingTop: insets.top + 12 }]}>
        <Pressable onPress={() => router.back()} hitSlop={8}>
          <Text style={S.backBtn}>‹</Text>
        </Pressable>
        <Text style={S.headerTitle}>Notifications</Text>
        <View style={{ width: 24 }} />
      </View>

      {loading || !prefs ? (
        <View style={S.center}>
          <ActivityIndicator color="#8B0030" />
        </View>
      ) : (
        <ScrollView style={S.scroll} contentContainerStyle={S.content} showsVerticalScrollIndicator={false}>
          <Text style={S.sectionLabel}>Me notifier quand...</Text>
          {NOTIF_META.map(({ key, label, desc }) => (
            <Pressable key={key} style={S.row} onPress={() => toggle(key)}>
              <View style={{ flex: 1 }}>
                <Text style={S.rowLabel}>{label}</Text>
                <Text style={S.rowDesc}>{desc}</Text>
              </View>
              <View style={[S.switch, prefs[key] && S.switchOn]}>
                {prefs[key] && <Text style={S.switchTick}>✓</Text>}
              </View>
            </Pressable>
          ))}

          <Text style={[S.sectionLabel, { marginTop: 8 }]}>Newsletter</Text>
          <Pressable style={S.row} onPress={() => setNewsletter((v) => !v)}>
            <View style={{ flex: 1 }}>
              <Text style={S.rowLabel}>Recevoir la newsletter</Text>
              <Text style={S.rowDesc}>Nos actualités vin, de temps en temps</Text>
            </View>
            <View style={[S.switch, newsletter && S.switchOn]}>
              {newsletter && <Text style={S.switchTick}>✓</Text>}
            </View>
          </Pressable>

          <Pressable
            style={[S.saveBtn, saving && S.saveBtnDisabled]}
            onPress={handleSave}
            disabled={saving}
          >
            {saving
              ? <ActivityIndicator color="#fff" />
              : <Text style={S.saveBtnText}>Enregistrer</Text>}
          </Pressable>
          <View style={{ height: 32 }} />
        </ScrollView>
      )}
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
  center: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  scroll: { flex: 1 },
  content: { paddingHorizontal: 20, gap: 8 },
  sectionLabel: {
    fontFamily: Fonts.bodySemi, fontSize: 11, color: '#9E8A8F',
    textTransform: 'uppercase', letterSpacing: 0.8, marginBottom: 2,
  },
  row: {
    flexDirection: 'row', alignItems: 'center', gap: 12,
    backgroundColor: '#fff', borderWidth: 1, borderColor: '#E8D5DB',
    borderRadius: 14, padding: 14,
  },
  rowLabel: { fontFamily: Fonts.bodyBold, fontSize: 14, color: '#1A0008' },
  rowDesc: { fontFamily: Fonts.body, fontSize: 12, color: '#9E8A8F', marginTop: 2 },
  switch: {
    width: 30, height: 30, borderRadius: 15, backgroundColor: '#E8D5DB',
    alignItems: 'center', justifyContent: 'center',
  },
  switchOn: { backgroundColor: '#8B0030' },
  switchTick: { color: '#fff', fontSize: 14, fontWeight: '700' },
  saveBtn: {
    backgroundColor: '#8B0030', borderRadius: 14, paddingVertical: 15,
    alignItems: 'center', marginTop: 12,
  },
  saveBtnDisabled: { opacity: 0.5 },
  saveBtnText: { fontFamily: Fonts.bodyBold, fontSize: 15, color: '#fff' },
});
