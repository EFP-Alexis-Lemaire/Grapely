import { StyleSheet } from 'react-native';
import Markdown from 'react-native-markdown-display';
import { Fonts } from '@/constants/fonts';

// ── Rendu élégant des réponses IA ───────────────────────────────────────────
// Convertit le markdown brut (**gras**, ### titres, - listes) en texte
// typographié sobre aux couleurs de l'app. Fini les ** et ### visibles.

export default function MarkdownText({
  children,
  dark = false,
}: {
  children: string;
  dark?: boolean;
}) {
  const textColor = dark ? '#FFFFFF' : '#1A0008';
  return (
    <Markdown
      style={
        {
          body: { ...S.body, color: textColor },
          heading1: { ...S.h, fontSize: 17, color: textColor },
          heading2: { ...S.h, fontSize: 16, color: textColor },
          heading3: { ...S.h, fontSize: 15, color: textColor },
          heading4: { ...S.h, fontSize: 14, color: textColor },
          heading5: { ...S.h, fontSize: 14, color: textColor },
          heading6: { ...S.h, fontSize: 14, color: textColor },
          strong: { fontFamily: Fonts.bodyBold, color: dark ? '#F5E6C8' : '#8B0030' },
          em: { fontFamily: Fonts.body, fontStyle: 'italic', color: textColor },
          bullet_list: { marginVertical: 4 },
          ordered_list: { marginVertical: 4 },
          list_item: { ...S.body, color: textColor, marginVertical: 2 },
          bullet_list_icon: { color: dark ? '#C0A060' : '#8B0030', fontSize: 12, marginRight: 6 },
          ordered_list_icon: { color: dark ? '#C0A060' : '#8B0030', fontSize: 13, marginRight: 6 },
          code_inline: {
            fontFamily: Fonts.body,
            backgroundColor: dark ? 'rgba(255,255,255,0.15)' : 'rgba(139,0,48,0.07)',
            color: textColor,
            borderRadius: 4,
            paddingHorizontal: 4,
          },
          fence: {
            fontFamily: Fonts.body,
            backgroundColor: dark ? 'rgba(255,255,255,0.15)' : 'rgba(139,0,48,0.07)',
            color: textColor,
            borderRadius: 8,
            padding: 8,
          },
          link: { color: dark ? '#F5E6C8' : '#8B0030' },
          hr: { backgroundColor: dark ? 'rgba(255,255,255,0.25)' : '#E8D5DB', height: 1, marginVertical: 8 },
          paragraph: { marginTop: 0, marginBottom: 6 },
        } as any
      }
    >
      {children}
    </Markdown>
  );
}

const S = StyleSheet.create({
  body: {
    fontFamily: Fonts.body,
    fontSize: 14,
    lineHeight: 21,
  },
  h: {
    fontFamily: Fonts.bodyBold,
    marginTop: 8,
    marginBottom: 4,
  },
});
