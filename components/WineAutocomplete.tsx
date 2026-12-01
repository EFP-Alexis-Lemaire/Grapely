import { useMemo } from 'react';
import {
  Pressable, StyleSheet, Text, TextInput, View,
} from 'react-native';
import { Fonts } from '@/constants/fonts';
import { TYPE_LABELS, predictWines, type WineEntry } from '@/data/wineDirectory';

// ── Champ avec prédiction instantanée (annuaire local, zéro IA) ─────────────
// Affiche les correspondances SOUS le champ, au fil de la frappe.

interface Props {
  value: string;
  onChangeText: (v: string) => void;
  onSelect?: (entry: WineEntry) => void;
  onSubmitEditing?: () => void;
  placeholder?: string;
  maxLength?: number;
  autoCorrect?: boolean;
  spellCheck?: boolean;
}

export default function WineAutocomplete({
  value, onChangeText, onSelect, onSubmitEditing, placeholder,
  maxLength = 80, autoCorrect = true, spellCheck = true,
}: Props) {
  const predictions = useMemo(() => predictWines(value, 6), [value]);
  const showList = value.trim().length >= 1 && predictions.length > 0;

  function handleSelect(entry: WineEntry) {
    onChangeText(entry.n);
    onSelect?.(entry);
  }

  return (
    <View style={S.wrap}>
      <TextInput
        style={S.input}
        placeholder={placeholder}
        placeholderTextColor="#C8B4BB"
        value={value}
        onChangeText={onChangeText}
        onSubmitEditing={onSubmitEditing}
        autoCapitalize="none"
        autoCorrect={autoCorrect}
        spellCheck={spellCheck}
        maxLength={maxLength}
        returnKeyType="search"
      />
      {showList && (
        <View style={S.list}>
          {predictions.map((e, i) => (
            <Pressable
              key={`${e.n}-${i}`}
              style={[S.row, i === predictions.length - 1 && { borderBottomWidth: 0 }]}
              onPress={() => handleSelect(e)}
            >
              <View style={{ flex: 1 }}>
                <Text style={S.name} numberOfLines={1}>{e.n}</Text>
                <Text style={S.meta}>{TYPE_LABELS[e.t]} · {e.r}</Text>
              </View>
              <Text style={S.arrow}>›</Text>
            </Pressable>
          ))}
        </View>
      )}
    </View>
  );
}

const S = StyleSheet.create({
  wrap: { gap: 0 },
  input: {
    backgroundColor: '#fff', borderWidth: 1.5, borderColor: '#E8D5DB',
    borderRadius: 14, paddingHorizontal: 14, paddingVertical: 12,
    fontFamily: Fonts.body, fontSize: 15, color: '#1A0008',
  },
  list: {
    backgroundColor: '#fff', borderWidth: 1, borderColor: '#E8D5DB',
    borderRadius: 12, marginTop: 6, paddingHorizontal: 12,
  },
  row: {
    flexDirection: 'row', alignItems: 'center', gap: 8,
    paddingVertical: 10, borderBottomWidth: 1, borderBottomColor: '#F0E4E8',
  },
  name: { fontFamily: Fonts.bodySemi, fontSize: 14, color: '#1A0008' },
  meta: { fontFamily: Fonts.body, fontSize: 11, color: '#9E8A8F', marginTop: 1 },
  arrow: { fontFamily: Fonts.bodyBold, fontSize: 18, color: '#C8B4BB' },
});
