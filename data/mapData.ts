// ============================================================
// Rovinna — Données géographiques des activités carte
// Carte native (react-native-maps) : tap direct → coordonnée,
// pas de calcul pixel. Zones = cercles GPS (centre + rayon).
// ============================================================

export interface ZoneCoord {
  lat: number;
  lng: number;
  radiusKm: number;
}

export interface MapRegion {
  latitude: number;
  longitude: number;
  latitudeDelta: number;
  longitudeDelta: number;
}

// ── Régions initiales par carte ─────────────────────────────────────────────
// Carte statique Google : centre + zoom de base. L'utilisateur peut zoomer
// 2 niveaux plus profond avec les boutons + / −.

export interface StaticMapConfig {
  latitude: number;
  longitude: number;
  baseZoom: number;
}

export const MAP_REGIONS: Record<string, StaticMapConfig> = {
  france:       { latitude: 46.8,  longitude: 2.3,    baseZoom: 5 },
  bourgogne:    { latitude: 47.0,  longitude: 4.85,   baseZoom: 8 },
  // Centrée plus au sud pour que la Sicile (37,6° N) reste visible.
  italie:       { latitude: 42.3,  longitude: 12.5,   baseZoom: 6 },
  espagne:      { latitude: 40.3,  longitude: -3.7,   baseZoom: 6 },
  portugal:     { latitude: 39.6,  longitude: -8.0,   baseZoom: 7 },
  allemagne:    { latitude: 51.0,  longitude: 10.3,   baseZoom: 6 },
  // Hongrie : Tokaj-Hegyalja (nord-est) et les régions du lac Balaton.
  hongrie:      { latitude: 47.4,  longitude: 19.6,   baseZoom: 6 },
  // Grèce : la mer Égée, le Péloponnèse et le nord.
  grece:        { latitude: 38.2,  longitude: 23.6,   baseZoom: 6 },
  // Géorgie : Kakhétie à l'est, Karthlie au centre, Imérétie à l'ouest.
  georgie:      { latitude: 42.2,  longitude: 43.5,   baseZoom: 5 },
  usa_ouest:    { latitude: 38.5,  longitude: -121.0, baseZoom: 5 },
  amerique_sud: { latitude: -32.0, longitude: -66.0,  baseZoom: 4 },
  oceanie:      { latitude: -37.0, longitude: 157.0,  baseZoom: 4 },
};

// Compat : la carte native utilisait latitudeDelta — converti ici en zoom.
// (Conservé pour ne rien casser si du code référence encore ce type.)
export interface MapRegion {
  latitude: number;
  longitude: number;
  latitudeDelta: number;
  longitudeDelta: number;
}

// ── Zones GPS (toutes les zones utilisées par les leçons) ───────────────────

export const ZONE_COORDS: Record<string, ZoneCoord> = {
  // France — régions
  bourgogne:   { lat: 47.0,  lng: 4.85,  radiusKm: 150 },
  bordeaux:    { lat: 44.8,  lng: -0.57, radiusKm: 130 },
  alsace:      { lat: 48.35, lng: 7.45,  radiusKm: 80  },
  champagne:   { lat: 49.0,  lng: 4.0,   radiusKm: 100 },
  rhone:       { lat: 45.3,  lng: 4.8,   radiusKm: 120 },
  nord:        { lat: 49.2,  lng: 0.1,   radiusKm: 120 },
  loire:       { lat: 47.5,  lng: 0.5,   radiusKm: 120 },
  provence:    { lat: 43.6,  lng: 5.5,   radiusKm: 110 },
  beaujolais:  { lat: 46.15, lng: 4.72,  radiusKm: 45  },
  languedoc:   { lat: 43.6,  lng: 3.5,   radiusKm: 110 },
  sud_ouest:   { lat: 44.3,  lng: 0.6,   radiusKm: 130 },
  jura:        { lat: 46.75, lng: 5.65,  radiusKm: 35  },

  // Bourgogne — sous-zones
  chablis:     { lat: 47.82, lng: 3.8,   radiusKm: 40  },
  cote_nuits:  { lat: 47.22, lng: 4.95,  radiusKm: 30  },
  cote_beaune: { lat: 47.02, lng: 4.84,  radiusKm: 30  },
  chalonnaise: { lat: 46.75, lng: 4.75,  radiusKm: 32  },
  maconnais:   { lat: 46.3,  lng: 4.82,  radiusKm: 38  },

  // Italie
  piemont:  { lat: 44.7, lng: 8.0,  radiusKm: 70 },
  toscane:  { lat: 43.3, lng: 11.0, radiusKm: 80 },
  venetie:  { lat: 45.5, lng: 11.0, radiusKm: 70 },
  sicile:   { lat: 37.6, lng: 14.0, radiusKm: 90 },
  pouilles: { lat: 41.0, lng: 16.5, radiusKm: 90 },
  // Sicile — sous-régions (rayons serrés : ce sont des terroirs précis)
  etna:      { lat: 37.75, lng: 15.00, radiusKm: 28 },
  vittoria:  { lat: 36.95, lng: 14.53, radiusKm: 20 },
  marsala:   { lat: 37.80, lng: 12.44, radiusKm: 22 },
  // Piémont — crus
  barolo:     { lat: 44.61, lng: 7.94, radiusKm: 16 },
  barbaresco: { lat: 44.72, lng: 8.08, radiusKm: 12 },

  // Espagne
  rioja:        { lat: 42.45, lng: -2.6, radiusKm: 55 },
  priorat:      { lat: 41.2,  lng: 0.8,  radiusKm: 45 },
  ribera_duero: { lat: 41.7,  lng: -3.7, radiusKm: 60 },
  rias_baixas:  { lat: 42.5,  lng: -8.6, radiusKm: 55 },
  jerez:        { lat: 36.68, lng: -6.13, radiusKm: 45 },

  // Portugal
  douro:       { lat: 41.15, lng: -7.7, radiusKm: 45 },
  vinho_verde: { lat: 41.7,  lng: -8.4, radiusKm: 40 },
  alentejo:    { lat: 38.6,  lng: -7.9, radiusKm: 70 },
  dao:         { lat: 40.4,  lng: -7.9, radiusKm: 40 },
  // Lisbonne et ses appellations
  lisbonne:    { lat: 38.72, lng: -9.14, radiusKm: 40 },
  bucelas:     { lat: 38.90, lng: -9.12, radiusKm: 12 },
  colares:     { lat: 38.80, lng: -9.45, radiusKm: 10 },
  setubal:     { lat: 38.52, lng: -8.89, radiusKm: 25 },

  // Hongrie
  tokaj:     { lat: 48.13, lng: 21.40, radiusKm: 30 },
  eger:      { lat: 47.90, lng: 20.37, radiusKm: 25 },
  balaton:   { lat: 46.90, lng: 17.90, radiusKm: 50 },
  villany:   { lat: 45.85, lng: 18.35, radiusKm: 22 },
  szekszard: { lat: 46.35, lng: 18.70, radiusKm: 22 },

  // Grèce
  santorini: { lat: 36.40, lng: 25.43, radiusKm: 22 },
  nemea:     { lat: 37.82, lng: 22.66, radiusKm: 25 },
  naoussa:   { lat: 40.63, lng: 22.07, radiusKm: 20 },
  mantinia:  { lat: 37.55, lng: 22.40, radiusKm: 25 },

  // Géorgie
  kakheti:   { lat: 41.90, lng: 45.70, radiusKm: 60 },
  kartli:    { lat: 41.80, lng: 44.50, radiusKm: 55 },
  imereti:   { lat: 42.20, lng: 42.90, radiusKm: 55 },
  racha:     { lat: 42.55, lng: 43.00, radiusKm: 30 },

  // Allemagne
  moselle:   { lat: 49.9, lng: 7.0,  radiusKm: 50 },
  rheingau:  { lat: 50.05, lng: 8.05, radiusKm: 30 },
  pfalz:     { lat: 49.4, lng: 8.15, radiusKm: 45 },
  franconie: { lat: 49.8, lng: 10.2, radiusKm: 50 },

  // USA Ouest
  napa_sonoma:  { lat: 38.4,  lng: -122.4, radiusKm: 45 },
  willamette:   { lat: 45.1,  lng: -123.1, radiusKm: 60 },
  santa_barbara:{ lat: 34.6,  lng: -120.0, radiusKm: 60 },
  paso_robles:  { lat: 35.65, lng: -120.7, radiusKm: 50 },

  // Amérique du Sud
  mendoza:   { lat: -32.9,  lng: -68.85, radiusKm: 80 },
  maipo:     { lat: -33.65, lng: -70.6,  radiusKm: 60 },
  casablanca:{ lat: -33.3,  lng: -71.4,  radiusKm: 50 },
  salta:     { lat: -25.0,  lng: -65.8,  radiusKm: 90 },

  // Océanie
  barossa:         { lat: -34.55, lng: 138.95, radiusKm: 50  },
  marlborough:     { lat: -41.7,  lng: 173.9,  radiusKm: 60  },
  hunter:          { lat: -32.8,  lng: 151.3,  radiusKm: 60  },
  margaret_river:  { lat: -33.95, lng: 115.07, radiusKm: 60  },
};

// ── Listes de zones par carte (propositions + distracteurs) ─────────────────

export interface MapZoneDef {
  id: string;
  label: string;
}

export const ZONES_BY_MAP: Record<string, MapZoneDef[]> = {
  italie: [
    { id: 'piemont', label: 'Piémont' },
    { id: 'toscane', label: 'Toscane' },
    { id: 'venetie', label: 'Vénétie' },
    { id: 'sicile', label: 'Sicile' },
    { id: 'pouilles', label: 'Pouilles' },
  ],
  espagne: [
    { id: 'rioja', label: 'Rioja' },
    { id: 'priorat', label: 'Priorat' },
    { id: 'ribera_duero', label: 'Ribera del Duero' },
    { id: 'rias_baixas', label: 'Rías Baixas' },
  ],
  portugal: [
    { id: 'douro', label: 'Douro' },
    { id: 'vinho_verde', label: 'Vinho Verde' },
    { id: 'alentejo', label: 'Alentejo' },
    { id: 'dao', label: 'Dão' },
  ],
  allemagne: [
    { id: 'moselle', label: 'Moselle' },
    { id: 'rheingau', label: 'Rheingau' },
    { id: 'pfalz', label: 'Palatinat' },
    { id: 'franconie', label: 'Franconie' },
  ],
  usa_ouest: [
    { id: 'napa_sonoma', label: 'Napa & Sonoma' },
    { id: 'willamette', label: 'Willamette Valley' },
    { id: 'santa_barbara', label: 'Santa Barbara' },
    { id: 'paso_robles', label: 'Paso Robles' },
  ],
  amerique_sud: [
    { id: 'mendoza', label: 'Mendoza' },
    { id: 'maipo', label: 'Maipo (Chili)' },
    { id: 'casablanca', label: 'Casablanca (Chili)' },
    { id: 'salta', label: 'Salta' },
  ],
  oceanie: [
    { id: 'barossa', label: 'Barossa Valley' },
    { id: 'marlborough', label: 'Marlborough (NZ)' },
    { id: 'hunter', label: 'Hunter Valley' },
  ],
  hongrie: [
    { id: 'tokaj', label: 'Tokaj-Hegyalja' },
    { id: 'eger', label: 'Eger' },
    { id: 'balaton', label: 'Balaton' },
    { id: 'villany', label: 'Villány' },
    { id: 'szekszard', label: 'Szekszárd' },
  ],
  grece: [
    { id: 'santorini', label: 'Santorin' },
    { id: 'nemea', label: 'Némée' },
    { id: 'naoussa', label: 'Naoussa' },
    { id: 'mantinia', label: 'Mantinée' },
  ],
  georgie: [
    { id: 'kakheti', label: 'Kakhétie' },
    { id: 'kartli', label: 'Karthlie' },
    { id: 'imereti', label: 'Imérétie' },
    { id: 'racha', label: 'Ratcha' },
  ],
};

// ── Distance GPS ────────────────────────────────────────────────────────────

export function haversineKm(lat1: number, lng1: number, lat2: number, lng2: number): number {
  const R = 6371;
  const dLat = ((lat2 - lat1) * Math.PI) / 180;
  const dLng = ((lng2 - lng1) * Math.PI) / 180;
  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos((lat1 * Math.PI) / 180) *
      Math.cos((lat2 * Math.PI) / 180) *
      Math.sin(dLng / 2) ** 2;
  return R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
}
