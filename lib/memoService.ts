import { supabase } from '@/lib/supabase';
import type { Course, Activity } from '@/data/courseTypes';
import type { MemoCard, MemoCardWithActivity } from '@/store/useMemoStore';
import { computeNextReview, updateScore } from '@/store/useMemoStore';
import { COURSE_REGISTRY } from '@/data/courses';

// Types d'activités éligibles au mémo (pas les slides — elles sont passives)
const MEMO_ELIGIBLE_TYPES = ['qcm', 'pair', 'sort', 'fill', 'spot', 'map', 'label'];

// ── Helpers ───────────────────────────────────────────────────────────────────

function flattenEligibleActivities(course: Course) {
  const result: { activity: Activity; moduleTitle: string; courseId: string; courseColor: string }[] = [];
  for (const mod of course.modules) {
    for (const act of mod.activities) {
      if (MEMO_ELIGIBLE_TYPES.includes(act.type)) {
        result.push({
          activity: act,
          moduleTitle: mod.title,
          courseId: course.id,
          courseColor: course.color,
        });
      }
    }
  }
  return result;
}

function dbRowToMemoCard(row: any): MemoCard {
  return {
    id: row.id,
    userId: row.user_id,
    courseId: row.course_id,
    activityId: row.activity_id,
    activityType: row.activity_type,
    score: row.score,
    timesSeen: row.times_seen,
    timesCorrect: row.times_correct,
    lastSeenAt: row.last_seen_at,
    nextReviewAt: row.next_review_at,
    pinned: row.pinned,
    mastered: row.mastered,
  };
}

// ── API publique ──────────────────────────────────────────────────────────────

/**
 * Charge toutes les cartes mémo de l'utilisateur avec les activités résolues.
 */
export async function loadMemoCards(userId: string): Promise<MemoCardWithActivity[]> {
  const { data, error } = await supabase
    .from('memo_cards')
    .select('*')
    .eq('user_id', userId)
    .order('next_review_at', { ascending: true });

  if (error) throw error;

  const result: MemoCardWithActivity[] = [];
  for (const row of data ?? []) {
    const course = COURSE_REGISTRY[row.course_id];
    if (!course) continue;

    let foundActivity: Activity | undefined;
    let moduleTitle = '';
    for (const mod of course.modules) {
      const act = mod.activities.find((a) => a.id === row.activity_id);
      if (act) { foundActivity = act; moduleTitle = mod.title; break; }
    }
    if (!foundActivity) continue;

    result.push({
      ...dbRowToMemoCard(row),
      activity: foundActivity,
      courseColor: course.color,
      moduleTitle,
    });
  }
  return result;
}

/**
 * Ajoute au mémo toutes les activités éligibles d'un cours complété.
 * Utilise upsert pour ne pas dupliquer.
 */
export async function seedMemoFromCourse(userId: string, courseId: string): Promise<void> {
  const course = COURSE_REGISTRY[courseId];
  if (!course) return;

  const eligible = flattenEligibleActivities(course);

  const rows = eligible.map(({ activity, courseId }) => ({
    user_id: userId,
    course_id: courseId,
    activity_id: activity.id,
    activity_type: activity.type,
    score: 0,
    times_seen: 0,
    times_correct: 0,
    next_review_at: new Date().toISOString(),
    pinned: false,
    mastered: false,
  }));

  const { error } = await supabase
    .from('memo_cards')
    .upsert(rows, { onConflict: 'user_id,activity_id', ignoreDuplicates: true });

  if (error) throw error;
}

/**
 * Met à jour le score d'une carte après une réponse.
 */
export async function updateMemoCard(
  cardId: string,
  correct: boolean,
  rawScore: number,
  currentCard: MemoCard
): Promise<Partial<MemoCard>> {
  const newScore = updateScore(currentCard.score, correct, rawScore);
  const newTimesSeen = currentCard.timesSeen + 1;
  const newTimesCorrect = currentCard.timesCorrect + (correct ? 1 : 0);
  const nextReview = computeNextReview(newScore, newTimesSeen);
  const mastered = newScore >= 9 && newTimesSeen >= 3;

  const updates = {
    score: newScore,
    times_seen: newTimesSeen,
    times_correct: newTimesCorrect,
    last_seen_at: new Date().toISOString(),
    next_review_at: nextReview.toISOString(),
    mastered,
  };

  const { error } = await supabase
    .from('memo_cards')
    .update(updates)
    .eq('id', cardId);

  if (error) throw error;

  return {
    score: newScore,
    timesSeen: newTimesSeen,
    timesCorrect: newTimesCorrect,
    lastSeenAt: updates.last_seen_at,
    nextReviewAt: updates.next_review_at,
    mastered,
  };
}

/**
 * Toggle l'épinglage d'une carte.
 */
export async function togglePin(cardId: string, pinned: boolean): Promise<void> {
  const { error } = await supabase
    .from('memo_cards')
    .update({ pinned })
    .eq('id', cardId);
  if (error) throw error;
}

/**
 * Expulse une carte maîtrisée (mastered = true, score forcé à 10).
 */
export async function masterCard(cardId: string): Promise<void> {
  const far = new Date();
  far.setDate(far.getDate() + 30);
  const { error } = await supabase
    .from('memo_cards')
    .update({ mastered: true, score: 10, next_review_at: far.toISOString() })
    .eq('id', cardId);
  if (error) throw error;
}

export interface MemoSessionLog {
  total: number;
  correct: number;
}

/**
 * Enregistre une session terminée (graphique 7 jours).
 * Fire-and-forget : ne jamais bloquer l'UI.
 */
export async function logMemoSession(
  userId: string,
  result: MemoSessionLog
): Promise<void> {
  try {
    await supabase.from('memo_sessions').insert({
      user_id: userId,
      total: result.total,
      correct: result.correct,
    });
  } catch (_) {}
}

/**
 * Sessions des 7 derniers jours (pour le graphique).
 */
export async function loadWeeklySessions(
  userId: string
): Promise<{ date: string; total: number; correct: number }[]> {
  const since = new Date();
  since.setDate(since.getDate() - 6);
  since.setHours(0, 0, 0, 0);
  const { data, error } = await supabase
    .from('memo_sessions')
    .select('total, correct, created_at')
    .eq('user_id', userId)
    .gte('created_at', since.toISOString())
    .order('created_at', { ascending: true });
  if (error) throw error;
  return ((data ?? []) as any[]).map((r) => ({
    date: r.created_at,
    total: r.total ?? 0,
    correct: r.correct ?? 0,
  }));
}
