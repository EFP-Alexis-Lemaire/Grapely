import { useEffect, useRef, useState } from 'react';
import {
  ActivityIndicator,
  Animated,
  Dimensions,
  Image,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import Svg, { Circle, G, Line, Text as SvgText } from 'react-native-svg';
import type { MapActivity } from '@/data/courseTypes';
import { MAP_REGIONS, ZONE_COORDS, haversineKm } from '@/data/mapData';
import { Fonts } from '@/constants/fonts';

interface Props {
  activity: MapActivity;
  color: string;
  onComplete: (correct: boolean) => void;
  memoMode?: boolean;
}

// ── Carte statique 100 % JS ─────────────────────────────────────────────────
// Image Google Static Maps par région (pas de module natif, pas de clé
// supplémentaire). Deux pièges corrigés ici :
//  1) Google PLAFONNE la taille demandée à 640 px par côté. Demander 684 px
//     renvoyait une image de 640 px alors que les bornes GPS étaient
//     calculées pour 684 : toutes les épingles étaient décalées (~7 % de la
//     largeur, soit ~1° sur la carte Italie). On demande donc une taille
//     <= 640 px, en gardant le ratio de l'écran.
//  2) `scale=2` sert uniquement à la netteté : la géographie dépend de
//     `size`, pas de la résolution du PNG. Les maths utilisent donc SIZE_W/H.
// Zoom fiable par boutons + / − (2 niveaux), pas de pinch bricolé.

const API_KEY = process.env.EXPO_PUBLIC_GOOGLE_MAPS_KEY ?? '';
const SCREEN_W = Dimensions.get('window').width;
const CONTAINER_W = SCREEN_W - 48;
const CONTAINER_H = 300;
// Limite officielle de l'API Static Maps (plan standard).
const MAX_MAP_PX = 640;
// Taille LOGIQUE demandée à Google : <= 640 px, même ratio que le conteneur.
const SIZE_W = Math.min(MAX_MAP_PX, Math.round(CONTAINER_W * 2));
const SIZE_H = Math.min(MAX_MAP_PX, Math.round((SIZE_W * CONTAINER_H) / CONTAINER_W));
const MAX_ZOOM_EXTRA = 2;

// ── Maths Mercator (formule Google Maps) ────────────────────────────────────

interface Bounds {
  north: number;
  south: number;
  west: number;
  east: number;
}

function computeBounds(center: { lat: number; lng: number }, zoom: number): Bounds {
  const scale = 256 * Math.pow(2, zoom);
  const centerWorldX = ((center.lng + 180) / 360) * scale;
  const sinLat = Math.sin((center.lat * Math.PI) / 180);
  const centerWorldY =
    (0.5 - Math.log((1 + sinLat) / (1 - sinLat)) / (4 * Math.PI)) * scale;

  // IMPORTANT : dimensions demandées (SIZE_*), pas dimensions affichées
  const topLeftX = centerWorldX - SIZE_W / 2;
  const topLeftY = centerWorldY - SIZE_H / 2;
  const bottomRightX = centerWorldX + SIZE_W / 2;
  const bottomRightY = centerWorldY + SIZE_H / 2;

  const worldXToLng = (x: number) => (x / scale) * 360 - 180;
  const worldYToLat = (y: number) => {
    const n = Math.PI - ((2 * Math.PI * y) / scale);
    return (180 / Math.PI) * Math.atan(0.5 * (Math.exp(n) - Math.exp(-n)));
  };

  return {
    north: worldYToLat(topLeftY),
    south: worldYToLat(bottomRightY),
    west: worldXToLng(topLeftX),
    east: worldXToLng(bottomRightX),
  };
}

function latToMerc(lat: number) {
  return Math.log(Math.tan(Math.PI / 4 + (lat * Math.PI) / 360));
}
function mercToLat(y: number) {
  return ((2 * Math.atan(Math.exp(y)) - Math.PI / 2) * 180) / Math.PI;
}

/** Point touché (en points affichés) → GPS, pour le zoom courant. */
function pointToLatLng(px: number, py: number, bounds: Bounds) {
  // Les points affichés sont une fraction du conteneur : l'image est étirée
  // pour le remplir, donc la fraction est identique en logique et à l'écran.
  const fx = px / CONTAINER_W;
  const fy = py / CONTAINER_H;
  const lng = bounds.west + fx * (bounds.east - bounds.west);
  const yN = latToMerc(bounds.north);
  const yS = latToMerc(bounds.south);
  const lat = mercToLat(yN - fy * (yN - yS));
  return { lat, lng };
}

/** GPS → point affiché (en points), pour le zoom courant. */
function latLngToPoint(lat: number, lng: number, bounds: Bounds) {
  const fx = (lng - bounds.west) / (bounds.east - bounds.west);
  const yN = latToMerc(bounds.north);
  const yS = latToMerc(bounds.south);
  const fy = (yN - latToMerc(lat)) / (yN - yS);
  return { x: fx * CONTAINER_W, y: fy * CONTAINER_H };
}

function buildMapUrl(
  center: { lat: number; lng: number },
  zoom: number,
  marker?: { lat: number; lng: number },
): string {
  const markerParam = marker
    ? `&markers=color:0x2E7D32%7C${marker.lat},${marker.lng}`
    : '';
  return (
    `https://maps.googleapis.com/maps/api/staticmap` +
    `?center=${center.lat},${center.lng}` +
    `&zoom=${zoom}` +
    // size <= 640 : sinon Google rogne l'image et décale les épingles.
    `&size=${SIZE_W}x${SIZE_H}&scale=2` +
    `&maptype=roadmap&language=fr` +
    `&style=${encodeURIComponent('feature:poi|visibility:off')}` +
    `&style=${encodeURIComponent('feature:transit|visibility:off')}` +
    `&style=${encodeURIComponent('feature:water|element:geometry|color:0xB3D9F2')}` +
    `&style=${encodeURIComponent('feature:landscape|element:geometry|color:0xF0EDE8')}` +
    markerParam +
    `&key=${API_KEY}`
  );
}

// ── Composant ───────────────────────────────────────────────────────────────

export default function MapActivityView({ activity, color, onComplete, memoMode = false }: Props) {
  const cfg = MAP_REGIONS[activity.mapKey] ?? MAP_REGIONS.france;
  const [center, setCenter] = useState({ lat: cfg.latitude, lng: cfg.longitude });
  const correctCoords = ZONE_COORDS[activity.correctId];

  const [zoomExtra, setZoomExtra] = useState(0);
  const [pin, setPin] = useState<{ lat: number; lng: number } | null>(null);
  const [revealed, setRevealed] = useState(false);
  const [hitZoneId, setHitZoneId] = useState<string | null>(null);
  const [imgLoading, setImgLoading] = useState(true);
  // Glisser-déplacer : translation visuelle immédiate + recentrage au relâcher
  const [drag, setDrag] = useState({ x: 0, y: 0 });
  const dragStart = useRef<{ x: number; y: number } | null>(null);
  const dragPos = useRef({ x: 0, y: 0 });
  const dragRaf = useRef<number | null>(null);
  const fadeAnim = useRef(new Animated.Value(0)).current;

  const zoom = cfg.baseZoom + zoomExtra;
  const bounds = computeBounds(center, zoom);

  const mapUrl = buildMapUrl(center, zoom);
  const revealedMapUrl =
    revealed && correctCoords
      ? buildMapUrl(center, zoom, { lat: correctCoords.lat, lng: correctCoords.lng })
      : mapUrl;

  useEffect(() => {
    setPin(null);
    setRevealed(false);
    setHitZoneId(null);
    setZoomExtra(0);
    setDrag({ x: 0, y: 0 });
    dragStart.current = null;
    setCenter({ lat: cfg.latitude, lng: cfg.longitude });
    Animated.timing(fadeAnim, { toValue: 1, duration: 350, useNativeDriver: true }).start();
  }, [activity.id]);

  // L'image recharge à chaque zoom → spinner bref
  useEffect(() => {
    setImgLoading(true);
  }, [zoom, revealed]);

  function touchCount(e: { nativeEvent: { touches?: unknown[] } }): number {
    return e.nativeEvent.touches?.length ?? 1;
  }

  function handleTouchStart(e: {
    nativeEvent: { locationX: number; locationY: number; touches?: unknown[] };
  }) {
    if (revealed || touchCount(e) !== 1) {
      dragStart.current = null;
      return;
    }
    dragStart.current = { x: e.nativeEvent.locationX, y: e.nativeEvent.locationY };
  }

  function handleTouchMove(e: {
    nativeEvent: { locationX: number; locationY: number; touches?: unknown[] };
  }) {
    if (!dragStart.current || revealed || touchCount(e) !== 1) return;
    // Batché à 1 rendu / frame (fluidité)
    dragPos.current = {
      x: e.nativeEvent.locationX - dragStart.current.x,
      y: e.nativeEvent.locationY - dragStart.current.y,
    };
    if (dragRaf.current === null) {
      dragRaf.current = requestAnimationFrame(() => {
        dragRaf.current = null;
        setDrag({ ...dragPos.current });
      });
    }
  }

  function handleTouchEnd(e: { nativeEvent: { locationX: number; locationY: number } }) {
    if (revealed) return;
    if (dragRaf.current !== null) {
      cancelAnimationFrame(dragRaf.current);
      dragRaf.current = null;
    }
    const start = dragStart.current;
    dragStart.current = null;
    if (!start) return;

    const dx = e.nativeEvent.locationX - start.x;
    const dy = e.nativeEvent.locationY - start.y;

    // Tap quasi immobile → poser l'épingle
    if (Math.abs(dx) < 8 && Math.abs(dy) < 8) {
      const { locationX, locationY } = e.nativeEvent;
      if (locationX < 0 || locationY < 0 || locationX > CONTAINER_W || locationY > CONTAINER_H) {
        return;
      }
      // Tenir compte de la translation en cours pour viser juste
      setPin(pointToLatLng(locationX - drag.x, locationY - drag.y, bounds));
      return;
    }

    // Glisser → recentrer la carte (logique "on attrape la carte" :
    // le contenu suit le doigt, le centre bouge en sens inverse)
    const dLng = (dx / CONTAINER_W) * (bounds.east - bounds.west);
    const yN = latToMerc(bounds.north);
    const yS = latToMerc(bounds.south);
    const newLat = mercToLat(latToMerc(center.lat) + (dy / CONTAINER_H) * (yN - yS));
    let newLng = center.lng - dLng;
    if (newLng > 180) newLng -= 360;
    if (newLng < -180) newLng += 360;
    setDrag({ x: 0, y: 0 });
    setCenter({ lat: Math.max(-85, Math.min(85, newLat)), lng: newLng });
  }

  function handleValidate() {
    if (!pin || revealed || !correctCoords) return;
    let found: string | null = null;
    let minDist = Infinity;
    for (const zone of activity.zones) {
      const coords = ZONE_COORDS[zone.id];
      if (!coords) continue;
      const dist = haversineKm(pin.lat, pin.lng, coords.lat, coords.lng);
      if (dist < coords.radiusKm && dist < minDist) {
        minDist = dist;
        found = zone.id;
      }
    }
    const distCorrect = haversineKm(pin.lat, pin.lng, correctCoords.lat, correctCoords.lng);
    const correct = distCorrect < correctCoords.radiusKm;
    setHitZoneId(found);
    setRevealed(true);
    if (memoMode) setTimeout(() => onComplete(correct), 600);
  }

  const distCorrect =
    revealed && pin && correctCoords
      ? haversineKm(pin.lat, pin.lng, correctCoords.lat, correctCoords.lng) < correctCoords.radiusKm
      : false;
  const success = revealed && (hitZoneId === activity.correctId || distCorrect);
  const correctZone = activity.zones.find((z) => z.id === activity.correctId);

  const pinPoint = pin ? latLngToPoint(pin.lat, pin.lng, bounds) : null;

  return (
    <Animated.View style={[styles.container, { opacity: fadeAnim }]}>
      <ScrollView
        contentContainerStyle={styles.scroll}
        showsVerticalScrollIndicator={false}
        scrollEnabled={false}
      >
        <Text style={styles.label}>Carte interactive</Text>
        <Text style={styles.question}>{activity.question}</Text>
        {!revealed && (
          <Text style={styles.hint}>
            {pin ? 'Épingle posée · Valide ou repositionne' : 'Glisse pour déplacer · + pour zoomer · Touche pour l\u2019épingle'}
          </Text>
        )}

        {/* Conteneur carte */}
        <View style={styles.mapContainer}>
          <View
            onTouchStart={handleTouchStart}
            onTouchMove={handleTouchMove}
            onTouchEnd={handleTouchEnd}
          >
            <View style={{ transform: [{ translateX: drag.x }, { translateY: drag.y }] }}>
              <Image
                source={{ uri: revealed ? revealedMapUrl : mapUrl }}
                style={{ width: CONTAINER_W, height: CONTAINER_H }}
                resizeMode="stretch"
                onLoadEnd={() => setImgLoading(false)}
                onError={() => setImgLoading(false)}
              />
            </View>
          </View>

          {imgLoading && (
            <View style={styles.loadingOverlay} pointerEvents="none">
              <ActivityIndicator color="#8B0030" />
            </View>
          )}

          {/* Épingle utilisateur (suit le glisser) */}
          <Svg
            style={[StyleSheet.absoluteFill, { transform: [{ translateX: drag.x }, { translateY: drag.y }] }]}
            width={CONTAINER_W}
            height={CONTAINER_H}
            pointerEvents="none"
          >
            {pinPoint && (
              <G>
                <Line
                  x1={pinPoint.x} y1={pinPoint.y - 12} x2={pinPoint.x} y2={pinPoint.y}
                  stroke={revealed ? (success ? '#2E7D32' : '#C62828') : color}
                  strokeWidth={2}
                />
                <Circle
                  cx={pinPoint.x} cy={pinPoint.y - 20} r={11}
                  fill={revealed ? (success ? '#2E7D32' : '#C62828') : color}
                  stroke="#fff" strokeWidth={2.5}
                />
                <SvgText
                  x={pinPoint.x} y={pinPoint.y - 18} textAnchor="middle"
                  alignmentBaseline="middle" fontSize={11} fill="#fff"
                >
                  {revealed ? (success ? '✓' : '✗') : '•'}
                </SvgText>
              </G>
            )}
          </Svg>

          {/* Hint initial */}
          {!pin && !revealed && !imgLoading && (
            <View style={styles.mapHint} pointerEvents="none">
              <View style={styles.mapHintBadge}>
                <Text style={styles.mapHintText}>Glisse · zoome · touche</Text>
              </View>
            </View>
          )}

          {/* Zoom + / − / recentrer */}
          <View style={styles.zoomControls}>
            <Pressable
              style={[styles.zoomBtn, zoomExtra >= MAX_ZOOM_EXTRA && styles.zoomBtnDisabled]}
              onPress={() => setZoomExtra((z) => Math.min(z + 1, MAX_ZOOM_EXTRA))}
              disabled={zoomExtra >= MAX_ZOOM_EXTRA}
            >
              <Text style={styles.zoomBtnText}>+</Text>
            </Pressable>
            <Pressable
              style={[styles.zoomBtn, zoomExtra <= 0 && styles.zoomBtnDisabled]}
              onPress={() => setZoomExtra((z) => Math.max(z - 1, 0))}
              disabled={zoomExtra <= 0}
            >
              <Text style={styles.zoomBtnText}>−</Text>
            </Pressable>
            <Pressable
              style={styles.zoomBtn}
              onPress={() => { setZoomExtra(0); setDrag({ x: 0, y: 0 }); setCenter({ lat: cfg.latitude, lng: cfg.longitude }); }}
            >
              <Text style={styles.zoomBtnText}>⊙</Text>
            </Pressable>
          </View>
        </View>

        {/* Zones candidates : on sait quoi chercher, sans révéler où c'est */}
        {!revealed && activity.zones.length > 0 && (
          <View style={styles.zoneLegend}>
            <Text style={styles.zoneLegendTitle}>Zones possibles</Text>
            <View style={styles.zoneChips}>
              {activity.zones.map((zone) => (
                <View key={zone.id} style={styles.zoneChip}>
                  <Text style={styles.zoneChipText}>{zone.label}</Text>
                </View>
              ))}
            </View>
          </View>
        )}

        {/* Actions */}
        {pin && !revealed && (
          <View style={styles.actions}>
            <Pressable style={styles.resetBtn} onPress={() => setPin(null)}>
              <Text style={styles.resetText}>Repositionner</Text>
            </Pressable>
            <Pressable style={[styles.validateBtn, { backgroundColor: color }]} onPress={handleValidate}>
              <Text style={styles.validateText}>Valider</Text>
            </Pressable>
          </View>
        )}

        {/* Résultat */}
        {revealed && (
          <View style={[
            styles.explanation,
            { borderColor: success ? '#2E7D32' : '#C62828', backgroundColor: success ? '#F1F8E9' : '#FFEBEE' },
          ]}>
            <Text style={[styles.expTitle, { color: success ? '#1B5E20' : '#B71C1C' }]}>
              {success
                ? `Bonne zone — ${correctZone?.label ?? activity.correctId} !`
                : hitZoneId
                  ? `Tu étais en « ${activity.zones.find((z) => z.id === hitZoneId)?.label} » — c'était « ${correctZone?.label ?? activity.correctId} »`
                  : `En dehors des zones — c'était « ${correctZone?.label ?? activity.correctId} »`}
            </Text>
            <Text style={styles.expText}>{activity.explanation}</Text>
          </View>
        )}
        <View style={{ height: 20 }} />
      </ScrollView>

      {revealed && !memoMode && (
        <View style={styles.footer}>
          <Pressable
            style={[styles.btn, { backgroundColor: success ? '#2E7D32' : color }]}
            onPress={() => onComplete(success)}
          >
            <Text style={styles.btnText}>Continuer →</Text>
          </Pressable>
        </View>
      )}
    </Animated.View>
  );
}

// ── Styles ────────────────────────────────────────────────────────────────────
const styles = StyleSheet.create({
  container: { flex: 1 },
  scroll: { paddingHorizontal: 24, paddingTop: 8, paddingBottom: 8 },
  label: {
    fontFamily: Fonts.bodySemi, fontSize: 11, color: '#9E8A8F',
    textTransform: 'uppercase', letterSpacing: 1, marginBottom: 10,
  },
  question: {
    fontFamily: Fonts.display, fontSize: 21, color: '#1A0008', lineHeight: 27, marginBottom: 8,
  },
  hint: { fontFamily: Fonts.body, fontSize: 13, color: '#9E8A8F', marginBottom: 12 },
  mapContainer: {
    width: CONTAINER_W, height: CONTAINER_H,
    borderRadius: 16, overflow: 'hidden',
    borderWidth: 1.5, borderColor: '#E8D5DB', marginBottom: 14,
    backgroundColor: '#EDE8E2',
    shadowColor: '#000', shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.12, shadowRadius: 8, elevation: 4,
    alignSelf: 'center',
  },
  loadingOverlay: {
    position: 'absolute', top: 0, left: 0, right: 0, bottom: 0,
    alignItems: 'center', justifyContent: 'center',
    backgroundColor: '#F0EDE8',
  },
  mapHint: {
    position: 'absolute', bottom: 10, left: 0, right: 0, alignItems: 'center',
  },
  mapHintBadge: {
    backgroundColor: 'rgba(0,0,0,0.55)', borderRadius: 20,
    paddingHorizontal: 14, paddingVertical: 5,
  },
  mapHintText: { fontFamily: Fonts.bodySemi, fontSize: 12, color: '#fff' },
  zoomControls: {
    position: 'absolute', top: 8, right: 8, gap: 6,
  },
  zoomBtn: {
    backgroundColor: 'rgba(255,255,255,0.95)',
    borderRadius: 8, width: 34, height: 34,
    alignItems: 'center', justifyContent: 'center',
    borderWidth: 1, borderColor: '#E8D5DB',
  },
  zoomBtnDisabled: { opacity: 0.4 },
  zoomBtnText: { fontSize: 18, color: '#8B0030', fontWeight: '700', lineHeight: 20 },
  actions: { flexDirection: 'row', gap: 10, marginBottom: 12 },
  zoneLegend: { marginBottom: 14 },
  zoneLegendTitle: {
    fontFamily: Fonts.bodySemi, fontSize: 11, color: '#9E8A8F',
    textTransform: 'uppercase', letterSpacing: 1, marginBottom: 7,
  },
  zoneChips: { flexDirection: 'row', flexWrap: 'wrap', gap: 6 },
  zoneChip: {
    backgroundColor: '#fff', borderWidth: 1, borderColor: '#E8D5DB',
    borderRadius: 999, paddingHorizontal: 11, paddingVertical: 5,
  },
  zoneChipText: { fontFamily: Fonts.bodySemi, fontSize: 12, color: '#1A0008' },
  resetBtn: {
    flex: 1, borderRadius: 12, paddingVertical: 13, alignItems: 'center',
    backgroundColor: '#fff', borderWidth: 1.5, borderColor: '#E8D5DB',
  },
  resetText: { fontFamily: Fonts.bodySemi, fontSize: 14, color: '#9E8A8F' },
  validateBtn: { flex: 2, borderRadius: 12, paddingVertical: 13, alignItems: 'center' },
  validateText: { fontFamily: Fonts.bodyBold, fontSize: 14, color: '#fff' },
  explanation: { borderRadius: 14, borderWidth: 1.5, padding: 14, gap: 5 },
  expTitle: { fontFamily: Fonts.bodyBold, fontSize: 14 },
  expText: { fontFamily: Fonts.body, fontSize: 13, color: '#1A0008', lineHeight: 19 },
  footer: { padding: 20, paddingBottom: 36 },
  btn: { borderRadius: 14, paddingVertical: 16, alignItems: 'center' },
  btnText: { fontFamily: Fonts.bodyBold, fontSize: 16, color: '#fff' },
});
