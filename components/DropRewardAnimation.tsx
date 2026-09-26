import { useEffect, useRef } from 'react';
import { Animated, StyleSheet, Text, View } from 'react-native';
import Svg, { Path } from 'react-native-svg';
import { Fonts } from '@/constants/fonts';

interface Props {
  visible: boolean;
  drops: number;        // total actuel de gouttes après le gain
  onHide: () => void;
}

function DropSvg({ size, color }: { size: number; color: string }) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24">
      <Path
        d="M12 2 C12 2 4 10 4 15 C4 19.4 7.6 23 12 23 C16.4 23 20 19.4 20 15 C20 10 12 2 12 2 Z"
        fill={color}
      />
    </Svg>
  );
}

export default function DropRewardAnimation({ visible, drops, onHide }: Props) {
  const overlayOpacity  = useRef(new Animated.Value(0)).current;
  const badgeScale      = useRef(new Animated.Value(0.3)).current;
  const badgeOpacity    = useRef(new Animated.Value(0)).current;
  const dropY           = useRef(new Animated.Value(20)).current;
  const drop2Y          = useRef(new Animated.Value(30)).current;
  const drop3Y          = useRef(new Animated.Value(40)).current;
  const plusOneY        = useRef(new Animated.Value(0)).current;
  const plusOneOpacity  = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    if (!visible) return;

    // Reset toutes les valeurs
    overlayOpacity.setValue(0);
    badgeScale.setValue(0.3);
    badgeOpacity.setValue(0);
    dropY.setValue(20);
    drop2Y.setValue(30);
    drop3Y.setValue(40);
    plusOneY.setValue(0);
    plusOneOpacity.setValue(0);

    Animated.sequence([
      Animated.timing(overlayOpacity, { toValue: 1, duration: 300, useNativeDriver: true }),
      Animated.parallel([
        Animated.spring(badgeScale, { toValue: 1, tension: 80, friction: 6, useNativeDriver: true }),
        Animated.timing(badgeOpacity, { toValue: 1, duration: 200, useNativeDriver: true }),
        Animated.timing(dropY,  { toValue: -30, duration: 600, useNativeDriver: true }),
        Animated.timing(drop2Y, { toValue: -50, duration: 700, useNativeDriver: true }),
        Animated.timing(drop3Y, { toValue: -20, duration: 550, useNativeDriver: true }),
      ]),
      Animated.parallel([
        Animated.timing(plusOneOpacity, { toValue: 1, duration: 200, useNativeDriver: true }),
        Animated.timing(plusOneY, { toValue: -24, duration: 500, useNativeDriver: true }),
      ]),
      Animated.timing(plusOneOpacity, { toValue: 0, duration: 300, useNativeDriver: true }),
      Animated.delay(600),
      Animated.timing(overlayOpacity, { toValue: 0, duration: 350, useNativeDriver: true }),
    ]).start(() => onHide());
  }, [visible]);

  // NE PAS retourner null — le composant doit toujours être monté
  // pour que useEffect se déclenche lors de visible=true
  return (
    <Animated.View
      style={[styles.overlay, { opacity: overlayOpacity }]}
      pointerEvents={visible ? 'auto' : 'none'}
    >
      <Animated.View style={[styles.floatingDrop, styles.drop1, { transform: [{ translateY: dropY }] }]}>
        <DropSvg size={28} color="rgba(139,0,48,0.35)" />
      </Animated.View>
      <Animated.View style={[styles.floatingDrop, styles.drop2, { transform: [{ translateY: drop2Y }] }]}>
        <DropSvg size={18} color="rgba(139,0,48,0.2)" />
      </Animated.View>
      <Animated.View style={[styles.floatingDrop, styles.drop3, { transform: [{ translateY: drop3Y }] }]}>
        <DropSvg size={22} color="rgba(139,0,48,0.25)" />
      </Animated.View>

      <Animated.View style={[styles.badge, { transform: [{ scale: badgeScale }], opacity: badgeOpacity }]}>
        <View style={styles.halo} />
        <DropSvg size={64} color="#8B0030" />
        <Animated.View style={[styles.plusOne, { opacity: plusOneOpacity, transform: [{ translateY: plusOneY }] }]}>
          <Text style={styles.plusOneText}>+1</Text>
        </Animated.View>
        <Text style={styles.label}>Goutte gagnée !</Text>
        <Text style={styles.total}>{drops} goutte{drops > 1 ? 's' : ''} aujourd'hui</Text>
      </Animated.View>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  overlay: {
    ...StyleSheet.absoluteFill,
    backgroundColor: 'rgba(251,247,244,0.92)',
    alignItems: 'center',
    justifyContent: 'center',
    zIndex: 100,
  },
  floatingDrop: { position: 'absolute' },
  drop1: { left: '20%', top: '55%' },
  drop2: { right: '18%', top: '45%' },
  drop3: { left: '55%', top: '60%' },

  badge: {
    alignItems: 'center',
    gap: 6,
    position: 'relative',
  },
  halo: {
    position: 'absolute',
    width: 120,
    height: 120,
    borderRadius: 60,
    backgroundColor: 'rgba(139,0,48,0.08)',
    top: -28,
  },
  plusOne: {
    position: 'absolute',
    top: -10,
    right: -18,
    backgroundColor: '#8B0030',
    borderRadius: 14,
    paddingHorizontal: 8,
    paddingVertical: 3,
  },
  plusOneText: {
    fontFamily: Fonts.bodyBold,
    fontSize: 14,
    color: '#fff',
  },
  label: {
    fontFamily: Fonts.display,
    fontSize: 24,
    color: '#8B0030',
    marginTop: 4,
  },
  total: {
    fontFamily: Fonts.body,
    fontSize: 14,
    color: '#9E8A8F',
  },
});
