// ============================================================
// Grapely — Données géographiques des activités carte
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
  italie:       { latitude: 42.9,  longitude: 12.5,   baseZoom: 6 },
  espagne:      { latitude: 40.3,  longitude: -3.7,   baseZoom: 6 },
  portugal:     { latitude: 39.6,  longitude: -8.0,   baseZoom: 7 },
  allemagne:    { latitude: 51.0,  longitude: 10.3,   baseZoom: 6 },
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

  // Espagne
  rioja:        { lat: 42.45, lng: -2.6, radiusKm: 55 },
  priorat:      { lat: 41.2,  lng: 0.8,  radiusKm: 45 },
  ribera_duero: { lat: 41.7,  lng: -3.7, radiusKm: 60 },
  rias_baixas:  { lat: 42.5,  lng: -8.6, radiusKm: 55 },

  // Portugal
  douro:       { lat: 41.15, lng: -7.7, radiusKm: 45 },
  vinho_verde: { lat: 41.7,  lng: -8.4, radiusKm: 40 },
  alentejo:    { lat: 38.6,  lng: -7.9, radiusKm: 70 },
  dao:         { lat: 40.4,  lng: -7.9, radiusKm: 40 },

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
    { id: 'margaret_river', label: 'Margaret River' },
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
