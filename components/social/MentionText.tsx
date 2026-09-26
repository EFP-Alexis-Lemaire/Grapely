import { Text } from 'react-native';
import { Fonts } from '@/constants/fonts';

// Découpe le texte sur les @pseudo et les affiche en bordeaux.
// Sobre : pas de lien, juste une mise en valeur.

export default function MentionText({ text, style }: { text: string; style?: any }) {
  const parts = text.split(/(@[a-zA-Z0-9_]{3,20})/g);
  return (
    <Text style={style}>
      {parts.map((part, i) =>
        /^@[a-zA-Z0-9_]{3,20}$/.test(part) ? (
          <Text key={i} style={{ fontFamily: Fonts.bodyBold, color: '#8B0030' }}>
            {part}
          </Text>
        ) : (
          <Text key={i}>{part}</Text>
        )
      )}
    </Text>
  );
}
