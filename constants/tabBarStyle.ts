import { Platform, type ViewStyle } from 'react-native';

/**
 * Style de la barre d'onglets flottante.
 * À réutiliser quand un écran masque puis réaffiche la barre via setOptions(),
 * sinon les réglages flottants sont écrasés.
 */
/** Espace à réserver en bas pour ne rien laisser sous la barre flottante. */
export const TAB_BAR_BOTTOM_RESERVE = 88; // bottom: 20 + height: 68

export const FLOATING_TAB_BAR_STYLE: ViewStyle = {
  backgroundColor: Platform.OS === 'ios' ? 'transparent' : 'rgba(255,255,255,0.92)',
  borderTopWidth: 0,
  elevation: 8,
  shadowColor: '#1A0008',
  shadowOffset: { width: 0, height: 4 },
  shadowOpacity: 0.12,
  shadowRadius: 12,
  position: 'absolute',
  left: 16,
  right: 16,
  bottom: 20,
  height: 68,
  borderRadius: 30,
  paddingTop: 10,
};
