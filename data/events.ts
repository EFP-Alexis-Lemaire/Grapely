// ============================================================
// Grapely — Leçons événement (éphémères, par thème)
// Une leçon mise en avant, dispo un temps limité, avec un
// badge exclusif à débloquer. Pas de table en plus : la
// complétion passe par lessons_completed, le badge se déduit.
// ============================================================

export interface EventLesson {
  id: string;            // clé stable (ex. 'halloween_2026')
  courseId: string;      // id du Course
  title: string;
  subtitle: string;      // accroche : le vin + la fête
  emoji: string;
  color: string;
  colorLight: string;
  availableFrom: string;  // ISO
  availableUntil: string; // ISO (inclus)
  badgeEmoji: string;
  badgeLabel: string;     // ex. 'Halloween 2026'
}

export const EVENT_LESSONS: EventLesson[] = [
  {
    id: 'halloween_2026',
    courseId: 'halloween_2026',
    title: 'Cahors, le vin noir ensorcelé',
    subtitle: 'Malbec d\u2019encre, diable du Pont Valentré — le vin d\u2019Halloween',
    emoji: '🎃',
    color: '#E65100',
    colorLight: '#FFF3E0',
    availableFrom: '2026-09-15T00:00:00',
    availableUntil: '2026-11-02T23:59:59',
    badgeEmoji: '🎃',
    badgeLabel: 'Halloween 2026',
  },
];

/** Événements en cours (à mettre en avant sur l'accueil). */
export function getActiveEvents(now: Date = new Date()): EventLesson[] {
  const t = now.getTime();
  return EVENT_LESSONS.filter(
    (e) => new Date(e.availableFrom).getTime() <= t && t <= new Date(e.availableUntil).getTime()
  );
}

/** Jours restants (arrondi sup) avant la fin de l'événement. */
export function daysLeft(event: EventLesson, now: Date = new Date()): number {
  const diff = new Date(event.availableUntil).getTime() - now.getTime();
  return Math.max(0, Math.ceil(diff / 86400000));
}

export function formatEventDate(iso: string): string {
  return new Date(iso).toLocaleDateString('fr-FR', { day: 'numeric', month: 'short' });
}
