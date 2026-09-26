import { create } from 'zustand';
import type { Activity } from '@/data/courseTypes';

// ── Types ─────────────────────────────────────────────────────────────────────

export interface MemoCard {
  id: string;              // UUID Supabase
  userId: string;
  courseId: string;
  activityId: string;
  activityType: string;
  score: number;           // 0-10
  timesSeen: number;
  timesCorrect: number;
  lastSeenAt: string | null;
  nextReviewAt: string;
  pinned: boolean;
  mastered: boolean;
}

export interface MemoCardWithActivity extends MemoCard {
  activity: Activity;
  courseColor: string;
  moduleTitle: string;
}

export interface MemoStats {
  total: number;
  mastered: number;        // score >= 9, 3+ essais
  pinned: number;
  struggling: number;      // score <= 4
  successRate: number;     // % de réponses correctes
}

// ── SRS Algorithm ─────────────────────────────────────────────────────────────

/**
 * Calcule la prochaine date de révision selon le score.
 * Inspiré de SM-2 simplifié.
 */
export function computeNextReview(score: number, timesSeen: number): Date {
  const now = new Date();
  if (score <= 3) {
    // Difficile → revoir dans la même session (0 délai)
    return now;
  }
  if (score <= 6) {
    // Moyen → revoir dans 1 jour
    now.setDate(now.getDate() + 1);
    return now;
  }
  if (score <= 8) {
    // Bien → revoir dans 3 jours
    now.setDate(now.getDate() + 3);
    return now;
  }
  // Excellent → revoir dans 7+ jours (selon nb d'essais)
  const days = Math.min(7 * Math.ceil(timesSeen / 3), 30);
  now.setDate(now.getDate() + days);
  return now;
}

/**
 * Nouveau score glissant après une réponse.
 */
export function updateScore(currentScore: number, correct: boolean, rawScore: number): number {
  // 70% ancien score + 30% nouveau résultat
  const newResult = correct ? rawScore : Math.max(0, rawScore);
  return Math.round(currentScore * 0.7 + newResult * 0.3);
}

/**
 * Sélectionne les cartes pour une session mémo.
 * Ordre : épinglées → dues (les plus en retard d'abord) → difficiles → autres
 * Max sessionSize cartes.
 */
export function selectSessionCards(
  cards: MemoCardWithActivity[],
  sessionSize = 10
): MemoCardWithActivity[] {
  const now = new Date();

  const pinned    = cards.filter((c) => c.pinned && !c.mastered);
  // Dues triées par ancienneté (les plus en retard d'abord — SRS)
  const due       = cards
    .filter((c) => !c.pinned && !c.mastered && new Date(c.nextReviewAt) <= now)
    .sort((a, b) => new Date(a.nextReviewAt).getTime() - new Date(b.nextReviewAt).getTime());
  const struggling = cards.filter((c) => !c.pinned && !c.mastered && c.score <= 4 && new Date(c.nextReviewAt) > now);
  const rest      = cards.filter((c) => !c.pinned && !c.mastered && c.score > 4 && new Date(c.nextReviewAt) > now);

  // Mélanger sauf épinglées (toujours en tête) et dues (ordre SRS)
  const shuffle = <T>(arr: T[]) => [...arr].sort(() => Math.random() - 0.5);

  const pool = [
    ...pinned,
    ...due,
    ...shuffle(struggling),
    ...shuffle(rest),
  ];

  return pool.slice(0, sessionSize);
}

// ── Store ─────────────────────────────────────────────────────────────────────

interface MemoState {
  cards: MemoCardWithActivity[];
  sessionCards: MemoCardWithActivity[];
  loading: boolean;

  setCards: (cards: MemoCardWithActivity[]) => void;
  addCards: (cards: MemoCardWithActivity[]) => void;
  updateCard: (activityId: string, updates: Partial<MemoCard>) => void;
  startSession: (size?: number) => void;
  startSessionWith: (cards: MemoCardWithActivity[]) => void;
  setLoading: (v: boolean) => void;
  reset: () => void;
}

export const useMemoStore = create<MemoState>((set, get) => ({
  cards: [],
  sessionCards: [],
  loading: false,

  setCards: (cards) => set({ cards }),

  addCards: (newCards) =>
    set((state) => {
      const existing = new Set(state.cards.map((c) => c.activityId));
      const toAdd = newCards.filter((c) => !existing.has(c.activityId));
      return { cards: [...state.cards, ...toAdd] };
    }),

  updateCard: (activityId, updates) =>
    set((state) => ({
      cards: state.cards.map((c) =>
        c.activityId === activityId ? { ...c, ...updates } : c
      ),
      sessionCards: state.sessionCards.map((c) =>
        c.activityId === activityId ? { ...c, ...updates } : c
      ),
    })),

  startSession: (size = 10) => {
    const session = selectSessionCards(get().cards, size);
    set({ sessionCards: session });
  },

  startSessionWith: (cards) => {
    set({ sessionCards: [...cards].sort(() => Math.random() - 0.5) });
  },

  setLoading: (v) => set({ loading: v }),

  reset: () => set({ cards: [], sessionCards: [], loading: false }),
}));
