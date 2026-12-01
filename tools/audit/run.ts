import { COURSE_REGISTRY } from '../../data/courses/index';
import { LESSONS } from '../../data/lessons';
import { WINE_SUGGESTIONS } from '../../data/wineSuggestions';
import { ZONE_COORDS, MAP_REGIONS } from '../../data/mapData';

// â”€â”€ Viewport maths (replicated from MapActivity) â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€
const CONTAINER_W = 390 - 48;
const CONTAINER_H = 300;
const SCALE = 2;
const SIZE_W = Math.round(CONTAINER_W * SCALE);
const SIZE_H = Math.round(CONTAINER_H * SCALE);

function viewBounds(cfg: { latitude: number; longitude: number; baseZoom: number }) {
  const zoom = cfg.baseZoom;
  const scale = 256 * Math.pow(2, zoom);
  const cx = ((cfg.longitude + 180) / 360) * scale;
  const sinLat = Math.sin((cfg.latitude * Math.PI) / 180);
  const cy = (0.5 - Math.log((1 + sinLat) / (1 - sinLat)) / (4 * Math.PI)) * scale;
  const wx2lng = (x: number) => (x / scale) * 360 - 180;
  const wy2lat = (y: number) => {
    const n = Math.PI - ((2 * Math.PI * y) / scale);
    return (180 / Math.PI) * Math.atan(0.5 * (Math.exp(n) - Math.exp(-n)));
  };
  return {
    north: wy2lat(cy - SIZE_H / 2),
    south: wy2lat(cy + SIZE_H / 2),
    west: wx2lng(cx - SIZE_W / 2),
    east: wx2lng(cx + SIZE_W / 2),
  };
}

const problems: string[] = [];
const notes: string[] = [];

// â”€â”€ 1. Map activities: zone exists + inside viewport â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€
const mapActivities: Array<{ course: string; act: string; mapKey: string; correctId: string; zones: Array<{ id: string; label?: string }> }> = [];
for (const [courseId, course] of Object.entries(COURSE_REGISTRY as any)) {
  for (const mod of (course as any).modules ?? []) {
    for (const act of mod.activities ?? []) {
      if (act.type !== 'map') continue;
      mapActivities.push({ course: courseId, act: act.id, mapKey: act.mapKey, correctId: act.correctId, zones: act.zones ?? [] });
    }
  }
}

for (const m of mapActivities) {
  const cfg = MAP_REGIONS[m.mapKey];
  if (!cfg) { problems.push(`[MAP] ${m.course}/${m.act}: mapKey inconnu "${m.mapKey}"`); continue; }
  const z = ZONE_COORDS[m.correctId];
  if (!z) { problems.push(`[MAP] ${m.course}/${m.act}: correctId "${m.correctId}" absent de ZONE_COORDS`); continue; }
  if (!m.zones.some((zz) => zz.id === m.correctId)) {
    problems.push(`[MAP] ${m.course}/${m.act}: la bonne rÃ©ponse "${m.correctId}" n'est pas dans zones[]`);
  }
  for (const zz of m.zones) {
    if (!ZONE_COORDS[zz.id]) problems.push(`[MAP] ${m.course}/${m.act}: zone "${zz.id}" absente de ZONE_COORDS`);
  }
  const b = viewBounds(cfg);
  if (!(z.lat <= b.north && z.lat >= b.south && z.lng >= b.west && z.lng <= b.east)) {
    problems.push(`[MAP] ${m.course}/${m.act}: rÃ©ponse "${m.correctId}" HORS de la vue (${m.mapKey})`);
  }
  // check every offered zone visible (a distractor outside view is useless)
  for (const zz of m.zones) {
    const zc = ZONE_COORDS[zz.id];
    if (!zc) continue;
    const inside = zc.lat <= b.north && zc.lat >= b.south && zc.lng >= b.west && zc.lng <= b.east;
    if (!inside) notes.push(`[MAP] ${m.course}/${m.act}: distracteur "${zz.id}" hors vue (${m.mapKey})`);
  }
}

// â”€â”€ 2. Courses vs lessons registry â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€
const EVENT_COURSE_IDS = new Set(['halloween_2026', 'christmas_2026']);
const courseIds = new Set(Object.keys(COURSE_REGISTRY).filter((id) => !EVENT_COURSE_IDS.has(id)));
const lessonIds = new Set(LESSONS.map((l) => l.id));
for (const id of courseIds) if (!lessonIds.has(id as any)) problems.push(`[REGISTRE] cours "${id}" sans leÃ§on dans LESSONS`);
for (const id of lessonIds) if (!courseIds.has(id)) problems.push(`[REGISTRE] leÃ§on "${id}" sans cours`);

// â”€â”€ 3. Wine suggestions â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€
for (const l of LESSONS) {
  const s = (WINE_SUGGESTIONS as any)[l.id];
  if (!s) problems.push(`[VINS] leÃ§on "${l.id}" sans suggestion de vins`);
  else if (s.length < 3) notes.push(`[VINS] leÃ§on "${l.id}" : ${s.length} vin(s) seulement`);
  if (l.available === true && !s) problems.push(`[VINS] leÃ§on dispo "${l.id}" sans vins`);
}

// â”€â”€ 4. Activities sanity â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€
for (const [courseId, course] of Object.entries(COURSE_REGISTRY as any)) {
  const c: any = course;
  if (!c.title) problems.push(`[COURS] ${courseId}: pas de titre`);
  const acts = (c.modules ?? []).flatMap((m: any) => m.activities ?? []);
  if (!acts.length) problems.push(`[COURS] ${courseId}: aucune activitÃ©`);
  const ids = new Set<string>();
  for (const a of acts) {
    if (ids.has(a.id)) problems.push(`[COURS] ${courseId}: id d'activitÃ© dupliquÃ© "${a.id}"`);
    ids.add(a.id);
    if (a.type === 'qcm' || a.type === 'spot') {
      const choices = a.choices ?? a.cards ?? [];
      if (!choices.some((ch: any) => ch.id === a.correctId)) problems.push(`[QCM] ${courseId}/${a.id}: correctId "${a.correctId}" absent des choix`);
      if (choices.length < 2) problems.push(`[QCM] ${courseId}/${a.id}: moins de 2 choix`);
    }
    if (a.type === 'pair') {
      const pairs = a.pairs ?? [];
      if (pairs.length < 2) problems.push(`[PAIR] ${courseId}/${a.id}: moins de 2 paires`);
    }
    if (a.type === 'sort') {
      const cards = a.cards ?? [];
      if (!cards.length) problems.push(`[SORT] ${courseId}/${a.id}: aucune carte`);
    }
    if (a.type === 'slide') {
      if (!a.body || a.body.length < 40) problems.push(`[SLIDE] ${courseId}/${a.id}: corps trop court`);
    }
  }
}

console.log('=== PROBLÃˆMES (' + problems.length + ') ===');
problems.forEach((p) => console.log(' â€¢', p));
console.log('\n=== REMARQUES (' + notes.length + ') ===');
notes.forEach((p) => console.log(' Â·', p));
console.log(`\nCours: ${courseIds.size} | LeÃ§ons: ${lessonIds.size} | ActivitÃ©s carte: ${mapActivities.length}`);

