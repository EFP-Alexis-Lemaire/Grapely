// ============================================================
// Grapely — Types du système de leçons
// ============================================================

// ── Types d'activités disponibles ────────────────────────────────────────────

export type ActivityType =
  | 'slide'
  | 'qcm'
  | 'pair'
  | 'sort'
  | 'fill'
  | 'spot'
  | 'map'     // Carte géographique — tapper la bonne zone
  | 'label';  // Associer des étiquettes à des positions numérotées

// ── Activité SLIDE ────────────────────────────────────────────────────────────
export interface SlideActivity {
  type: 'slide';
  id: string;
  emoji: string;
  title: string;
  body: string;          // Texte principal (supporte \n)
  highlight?: string;    // Phrase mise en évidence (encadrée)
  tip?: string;          // Astuce optionnelle en bas
}

// ── Activité QCM ──────────────────────────────────────────────────────────────
export interface QCMChoice {
  id: string;
  label: string;
}

export interface QCMActivity {
  type: 'qcm';
  id: string;
  question: string;
  choices: QCMChoice[];
  correctId: string;
  explanation: string;   // Affiché après la réponse
  hint?: string;
}

// ── Activité PAIR ─────────────────────────────────────────────────────────────
export interface PairItem {
  id: string;
  left: string;          // Ex: un cépage
  right: string;         // Ex: son arôme / sa région
}

export interface PairActivity {
  type: 'pair';
  id: string;
  instruction: string;
  pairs: PairItem[];     // 3 à 5 paires
}

// ── Activité SORT (vrai / faux swipe) ────────────────────────────────────────
export interface SortCard {
  id: string;
  statement: string;
  isTrue: boolean;
  explanation: string;
}

export interface SortActivity {
  type: 'sort';
  id: string;
  instruction: string;
  cards: SortCard[];     // 4 à 6 cartes
}

// ── Activité FILL (phrase à trous) ───────────────────────────────────────────
export interface FillActivity {
  type: 'fill';
  id: string;
  instruction: string;
  sentence: string;      // Utilise ___ pour le trou
  options: string[];     // 4 options dont 1 correcte
  correctAnswer: string;
  explanation: string;
}

// ── Activité SPOT (trouver la bonne carte) ───────────────────────────────────
export interface SpotCard {
  id: string;
  emoji: string;
  label: string;
}

export interface SpotActivity {
  type: 'spot';
  id: string;
  question: string;
  cards: SpotCard[];
  correctId: string;
  explanation: string;
}

// ── Activité MAP (carte géographique interactive) ─────────────────────────────
export interface MapZone {
  id: string;
  label: string;        // Nom affiché au tap
  // Position relative legacy (0-1) — inutilisée par la carte native,
  // conservée pour compatibilité des anciennes données.
  x?: number;
  y?: number;
  radius?: number;      // Zone cliquable en px (défaut 36)
}

export interface MapActivity {
  type: 'map';
  id: string;
  question: string;
  mapKey: string;       // Clé de la carte à afficher : 'france' | 'bourgogne'
  zones: MapZone[];     // Toutes les zones affichées
  correctId: string;    // ID de la zone correcte
  explanation: string;
}

// ── Activité LABEL (placer des étiquettes sur des numéros) ────────────────────
export interface LabelItem {
  number: number;       // Numéro affiché sur la carte (1, 2, 3...)
  correctLabel: string; // La bonne étiquette pour ce numéro
  hint: string;         // Indice affiché : localisation, direction, description courte
}

export interface LabelActivity {
  type: 'label';
  id: string;
  instruction: string;
  mapKey: string;       // Carte de fond : 'bourgogne_appellations'
  items: LabelItem[];   // Numéros à identifier
  options: string[];    // Pool d'étiquettes (inclut les bonnes + des distracteurs)
}

// ── Union type de toutes les activités ───────────────────────────────────────
export type Activity =
  | SlideActivity
  | QCMActivity
  | PairActivity
  | SortActivity
  | FillActivity
  | SpotActivity
  | MapActivity
  | LabelActivity;

// ── Module ────────────────────────────────────────────────────────────────────
export interface CourseModule {
  id: string;
  title: string;
  emoji: string;
  activities: Activity[];
}

// ── Cours complet ─────────────────────────────────────────────────────────────
export interface Course {
  id: string;            // Correspond au LessonId
  title: string;
  color: string;
  modules: CourseModule[];
}

// ── Résultat d'une activité ───────────────────────────────────────────────────
export interface ActivityResult {
  activityId: string;
  correct: boolean;
  score: number;         // 0 à 10
  timeMs?: number;
}
