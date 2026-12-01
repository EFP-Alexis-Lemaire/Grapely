import type { Course } from '@/data/courseTypes';
import { BASES_COURSE } from '@/data/courses/bases';
import { DEGUSTATION_COURSE } from '@/data/courses/degustation';
import { ACCORDS_COURSE } from '@/data/courses/accords';
import { BOURGOGNE_COURSE } from '@/data/courses/bourgogne';
import { BORDEAUX_COURSE } from '@/data/courses/bordeaux';
import { CHAMPAGNE_COURSE } from '@/data/courses/champagne';
import { ALSACE_COURSE } from '@/data/courses/alsace';
import { LOIRE_COURSE } from '@/data/courses/loire';
import { RHONE_COURSE } from '@/data/courses/rhone';
import {
  BEAUJOLAIS_COURSE, PROVENCE_COURSE, LANGUEDOC_COURSE,
  SUD_OUEST_COURSE, JURA_COURSE,
} from '@/data/courses/extraFrance';
import {
  ITALIE_COURSE, TOSCANE_COURSE, VENETIE_COURSE,
  ESPAGNE_COURSE, PRIORAT_COURSE,
  PORTUGAL_COURSE, VINHO_VERDE_COURSE,
  ALLEMAGNE_COURSE, RHEINGAU_COURSE,
  CALIFORNIE_COURSE, OREGON_COURSE,
  ARGENTINE_CHILI_COURSE, AUSTRALIE_NZ_COURSE,
} from '@/data/courses/extraWorld';
import { HALLOWEEN_2026_COURSE } from '@/data/courses/halloween2026';
import { CHRISTMAS_2026_COURSE } from '@/data/courses/christmas2026';
import { SICILE_COURSE, LISBONNE_COURSE, JEREZ_COURSE } from '@/data/courses/extraWorld2';
import { TOKAJ_COURSE, SANTORIN_COURSE, GEORGIE_COURSE } from '@/data/courses/extraWorld3';

export const COURSE_REGISTRY: Record<string, Course> = {
  bases: BASES_COURSE,
  degustation: DEGUSTATION_COURSE,
  accords: ACCORDS_COURSE,
  bourgogne: BOURGOGNE_COURSE,
  bordeaux: BORDEAUX_COURSE,
  champagne: CHAMPAGNE_COURSE,
  alsace: ALSACE_COURSE,
  loire: LOIRE_COURSE,
  rhone: RHONE_COURSE,
  beaujolais: BEAUJOLAIS_COURSE,
  provence: PROVENCE_COURSE,
  languedoc: LANGUEDOC_COURSE,
  sud_ouest: SUD_OUEST_COURSE,
  jura: JURA_COURSE,
  italie: ITALIE_COURSE,
  toscane: TOSCANE_COURSE,
  venetie: VENETIE_COURSE,
  espagne: ESPAGNE_COURSE,
  priorat: PRIORAT_COURSE,
  portugal: PORTUGAL_COURSE,
  vinho_verde: VINHO_VERDE_COURSE,
  allemagne: ALLEMAGNE_COURSE,
  rheingau: RHEINGAU_COURSE,
  californie: CALIFORNIE_COURSE,
  oregon: OREGON_COURSE,
  argentine_chili: ARGENTINE_CHILI_COURSE,
  australie_nz: AUSTRALIE_NZ_COURSE,
  // Ã‰vÃ©nements Ã©phÃ©mÃ¨res
  halloween_2026: HALLOWEEN_2026_COURSE,
  christmas_2026: CHRISTMAS_2026_COURSE,
  // Nouvelles rÃ©gions
  sicile: SICILE_COURSE,
  lisbonne: LISBONNE_COURSE,
  jerez: JEREZ_COURSE,
  tokaj: TOKAJ_COURSE,
  santorin: SANTORIN_COURSE,
  georgie: GEORGIE_COURSE,
};

export function getCourse(id: string | undefined | null): Course | null {
  if (!id) return null;
  return COURSE_REGISTRY[id] ?? null;
}

export function courseActivityCount(id: string): number {
  const course = getCourse(id);
  if (!course) return 10;
  return course.modules.reduce((sum, mod) => sum + mod.activities.length, 0);
}

