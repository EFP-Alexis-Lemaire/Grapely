import { Modal, Pressable, StyleSheet, Text, View } from 'react-native';
import Svg, { Circle, Path } from 'react-native-svg';
import { ChartIcon, HeartIcon } from '@/components/UiIcons';
import { Fonts } from '@/constants/fonts';

// ── Menu hamburger (tiroir latéral) ─────────────────────────────────────────
// Donne accès aux autres pages : feed, amis, cave, dégustations, badges,
// premium, paramètres, déconnexion.
// Icônes SVG sobres couleur bordeaux, assorties aux onglets du bas.

export type MenuView = 'feed' | 'amis' | 'cave' | 'degustations' | 'badges' | 'stats' | 'favoris' | 'parametres';

const WINE = '#8B0030';

function FeedIcon() {
  return (
    <Svg width={21} height={21} viewBox="0 0 24 24" fill="none">
      <Path d="M4 5H18V19H4V5Z" stroke={WINE} strokeWidth={1.8} strokeLinejoin="round" />
      <Path d="M18 8H21V21H4" stroke={WINE} strokeWidth={1.8} strokeLinecap="round" strokeLinejoin="round" />
      <Path d="M7 9H15M7 12.5H15M7 16H11" stroke={WINE} strokeWidth={1.8} strokeLinecap="round" />
    </Svg>
  );
}

function FriendsIcon() {
  return (
    <Svg width={21} height={21} viewBox="0 0 24 24" fill="none">
      <Circle cx={9} cy={8} r={3.2} stroke={WINE} strokeWidth={1.8} />
      <Path d="M3.5 19C3.5 16.2 6 14 9 14C12 14 14.5 16.2 14.5 19" stroke={WINE} strokeWidth={1.8} strokeLinecap="round" />
      <Circle cx={16.5} cy={9} r={2.6} stroke={WINE} strokeWidth={1.8} />
      <Path d="M16 14.2C18.6 14.2 20.5 16 20.5 18.5" stroke={WINE} strokeWidth={1.8} strokeLinecap="round" />
    </Svg>
  );
}

function CaveIcon() {
  return (
    <Svg width={21} height={21} viewBox="0 0 24 24" fill="none">
      <Path d="M10 2H14V7L16.5 9.5V20C16.5 21 15.8 22 15 22H9C8.2 22 7.5 21 7.5 20V9.5L10 7V2Z" stroke={WINE} strokeWidth={1.8} strokeLinejoin="round" />
      <Path d="M7.5 13H16.5" stroke={WINE} strokeWidth={1.8} strokeLinecap="round" />
    </Svg>
  );
}

function TastingIcon() {
  return (
    <Svg width={21} height={21} viewBox="0 0 24 24" fill="none">
      <Path d="M7 3H17V11C17 14.5 14.5 17 12 17C9.5 17 7 14.5 7 11V3Z" stroke={WINE} strokeWidth={1.8} strokeLinejoin="round" />
      <Path d="M12 17V21M8.5 21H15.5" stroke={WINE} strokeWidth={1.8} strokeLinecap="round" />
      <Path d="M7.5 8.5H16.5" stroke={WINE} strokeWidth={1.8} strokeLinecap="round" />
    </Svg>
  );
}

function BadgeIcon() {
  return (
    <Svg width={21} height={21} viewBox="0 0 24 24" fill="none">
      <Circle cx={12} cy={9} r={5} stroke={WINE} strokeWidth={1.8} />
      <Path d="M9.5 13.2L8 21L12 18.8L16 21L14.5 13.2" stroke={WINE} strokeWidth={1.8} strokeLinejoin="round" />
    </Svg>
  );
}

function SettingsIcon() {
  return (
    <Svg width={21} height={21} viewBox="0 0 24 24" fill="none">
      <Path d="M4 7H16M18.5 7H20M4 17H10M12.5 17H20" stroke={WINE} strokeWidth={1.8} strokeLinecap="round" />
      <Circle cx={17.2} cy={7} r={2} stroke={WINE} strokeWidth={1.8} />
      <Circle cx={11.2} cy={17} r={2} stroke={WINE} strokeWidth={1.8} />
    </Svg>
  );
}

function CrownIcon({ color = WINE }: { color?: string }) {
  return (
    <Svg width={21} height={21} viewBox="0 0 24 24" fill="none">
      <Path d="M4 17L3 7L8.5 10.5L12 4L15.5 10.5L21 7L20 17H4Z" stroke={color} strokeWidth={1.8} strokeLinejoin="round" />
      <Path d="M4 20.5H20" stroke={color} strokeWidth={1.8} strokeLinecap="round" />
    </Svg>
  );
}

function LogoutIcon() {
  return (
    <Svg width={21} height={21} viewBox="0 0 24 24" fill="none">
      <Path d="M14 4H6V20H14" stroke={WINE} strokeWidth={1.8} strokeLinejoin="round" />
      <Path d="M10 12H21M21 12L18 8.5M21 12L18 15.5" stroke={WINE} strokeWidth={1.8} strokeLinecap="round" strokeLinejoin="round" />
    </Svg>
  );
}

interface Props {
  visible: boolean;
  activeView: MenuView;
  isPremium: boolean;
  pendingRequests: number;
  onSelect: (view: MenuView) => void;
  onPremium: () => void;
  onLogout: () => void;
  onClose: () => void;
}

export default function HamburgerMenu({
  visible, activeView, isPremium, pendingRequests,
  onSelect, onPremium, onLogout, onClose,
}: Props) {
  const entries: { view: MenuView; icon: React.ReactNode; label: string; badge?: number }[] = [
    { view: 'feed', icon: <FeedIcon />, label: "Fil d'actualité" },
    { view: 'amis', icon: <FriendsIcon />, label: 'Mes amis', badge: pendingRequests },
    { view: 'cave', icon: <CaveIcon />, label: 'Ma cave' },
    { view: 'favoris', icon: <HeartIcon />, label: 'Favoris' },
    { view: 'degustations', icon: <TastingIcon />, label: 'Dégustations' },
    { view: 'badges', icon: <BadgeIcon />, label: 'Badges' },
    { view: 'stats', icon: <ChartIcon />, label: 'Statistiques' },
    { view: 'parametres', icon: <SettingsIcon />, label: 'Paramètres' },
  ];

  return (
    <Modal visible={visible} transparent animationType="fade" onRequestClose={onClose}>
      <View style={S.overlay}>
        <Pressable style={S.backdrop} onPress={onClose} />
        <View style={S.drawer}>
          <Text style={S.title}>Menu</Text>
          {entries.map((e) => (
            <Pressable
              key={e.view}
              style={[S.entry, activeView === e.view && S.entryActive]}
              onPress={() => onSelect(e.view)}
            >
              {e.icon}
              <Text style={[S.entryLabel, activeView === e.view && S.entryLabelActive]}>
                {e.label}
              </Text>
              {(e.badge ?? 0) > 0 && (
                <View style={S.badge}>
                  <Text style={S.badgeText}>{e.badge}</Text>
                </View>
              )}
            </Pressable>
          ))}

          {!isPremium && (
            <Pressable style={S.premiumBtn} onPress={onPremium}>
              <CrownIcon color="#C0A060" />
              <Text style={S.premiumBtnText}>Passer à Premium</Text>
            </Pressable>
          )}

          <View style={S.footer}>
            <Pressable style={S.logoutBtn} onPress={onLogout}>
              <LogoutIcon />
              <Text style={S.logoutBtnText}>Se déconnecter</Text>
            </Pressable>
          </View>
        </View>
      </View>
    </Modal>
  );
}

const S = StyleSheet.create({
  overlay: { flex: 1, flexDirection: 'row', backgroundColor: 'rgba(26,0,8,0.4)' },
  backdrop: { flex: 1 },
  drawer: {
    width: 280, backgroundColor: '#FBF7F4', paddingTop: 64,
    paddingHorizontal: 16, gap: 2,
    borderTopLeftRadius: 20, borderBottomLeftRadius: 20,
  },
  title: { fontFamily: Fonts.display, fontSize: 24, color: '#1A0008', marginBottom: 12, paddingHorizontal: 8 },
  entry: {
    flexDirection: 'row', alignItems: 'center', gap: 12,
    paddingVertical: 12, paddingHorizontal: 10, borderRadius: 12,
  },
  entryActive: { backgroundColor: 'rgba(139,0,48,0.08)' },
  entryLabel: { fontFamily: Fonts.bodySemi, fontSize: 14, color: '#1A0008', flex: 1 },
  entryLabelActive: { color: '#8B0030' },
  badge: {
    backgroundColor: '#8B0030', minWidth: 22, height: 22, borderRadius: 11,
    alignItems: 'center', justifyContent: 'center', paddingHorizontal: 6,
  },
  badgeText: { fontFamily: Fonts.bodyBold, fontSize: 11, color: '#fff' },
  premiumBtn: {
    backgroundColor: '#1A0008', borderRadius: 12, paddingVertical: 13,
    alignItems: 'center', justifyContent: 'center', flexDirection: 'row', gap: 8, marginTop: 16,
  },
  premiumBtnText: { fontFamily: Fonts.bodyBold, fontSize: 14, color: '#F5E6C8' },
  footer: { flex: 1, justifyContent: 'flex-end', paddingBottom: 48 },
  logoutBtn: {
    borderWidth: 1, borderColor: '#E8D5DB', borderRadius: 12,
    paddingVertical: 13, alignItems: 'center', justifyContent: 'center',
    flexDirection: 'row', gap: 8, backgroundColor: '#fff',
  },
  logoutBtnText: { fontFamily: Fonts.bodyBold, fontSize: 14, color: '#C62828' },
});
