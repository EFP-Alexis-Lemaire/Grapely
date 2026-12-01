// ============================================================
// Rovinna — Paliers de niveau (partagés entre le fil, les leçons
// et les profils d'amis).
// ============================================================

export const LEVEL_THRESHOLDS = [
  { level: 'debutant',  label: 'Débutant',  min: 0,    max: 500  },
  { level: 'amateur',   label: 'Amateur',   min: 500,  max: 1500 },
  { level: 'passionne', label: 'Passionné', min: 1500, max: 3500 },
  { level: 'expert',    label: 'Expert',    min: 3500, max: 7000 },
];

export function getLevelInfo(xp: number) {
  const reversed = [...LEVEL_THRESHOLDS].reverse();
  const idx = reversed.findIndex((l) => xp >= l.min);
  const current = reversed[idx] ?? LEVEL_THRESHOLDS[0];
  const next = LEVEL_THRESHOLDS[LEVEL_THRESHOLDS.indexOf(current) + 1];
  const progress = next ? (xp - current.min) / (next.min - current.min) : 1;
  return { current, next, progress: Math.min(Math.max(progress, 0), 1) };
}

export function formatXP(xp: number | undefined | null): string {
  return `${(xp ?? 0).toLocaleString('fr-FR')} XP`;
}
