import { supabase } from '@/lib/supabase';

// ── Historique des dégustations ──────────────────────────────────────────────
// Lecture centralisée pour le profil et la page de détail.
// On utilise select('*') volontairement : les colonnes récentes (chat_transcript,
// vintage…) peuvent ne pas encore exister selon les migrations appliquées.

export type TastingTranscriptRole = 'user' | 'goutte';

export interface TastingTranscriptMessage {
  role: TastingTranscriptRole;
  text: string;
}

export interface TastingBottleRecord {
  id: string;
  session_id: string;
  wine_name: string | null;
  photo_url: string | null;
  stars: number | null;
  comment: string | null;
  overall_notes: string | null;
  ai_feedback: string | null;
  eye_notes: string | null;
  nose_notes: string | null;
  mouth_notes: string | null;
  ai_analysis: Record<string, any> | null;
  chat_transcript: TastingTranscriptMessage[] | null;
  created_at: string;
}

export interface TastingSessionRecord {
  id: string;
  course_id: string;
  status: string;
  created_at: string;
  completed_at: string | null;
  bottles: TastingBottleRecord[];
}

function normalizeTranscript(raw: any): TastingTranscriptMessage[] | null {
  if (!Array.isArray(raw)) return null;
  const messages: TastingTranscriptMessage[] = [];
  for (const item of raw) {
    if (!item || typeof item.text !== 'string' || !item.text.trim()) continue;
    const role: TastingTranscriptRole = item.role === 'goutte' ? 'goutte' : 'user';
    messages.push({ role, text: item.text.trim() });
  }
  return messages.length > 0 ? messages : null;
}

function normalizeBottle(row: any): TastingBottleRecord {
  return {
    id: row.id,
    session_id: row.session_id,
    wine_name: row.wine_name ?? null,
    photo_url: row.photo_url ?? null,
    stars: typeof row.stars === 'number' ? row.stars : null,
    comment: row.comment ?? null,
    overall_notes: row.overall_notes ?? null,
    ai_feedback: row.ai_feedback ?? null,
    eye_notes: row.eye_notes ?? null,
    nose_notes: row.nose_notes ?? null,
    mouth_notes: row.mouth_notes ?? null,
    ai_analysis: row.ai_analysis && typeof row.ai_analysis === 'object' ? row.ai_analysis : null,
    chat_transcript: normalizeTranscript(row.chat_transcript),
    created_at: row.created_at,
  };
}

function normalizeSession(row: any, bottles: TastingBottleRecord[]): TastingSessionRecord {
  return {
    id: row.id,
    course_id: row.course_id ?? 'libre',
    status: row.status ?? 'completed',
    created_at: row.created_at,
    completed_at: row.completed_at ?? null,
    bottles,
  };
}

// ── Toutes les dégustations guidées / libres de l'utilisateur ─────────────────
export async function fetchTastingHistory(userId: string): Promise<TastingSessionRecord[]> {
  const { data: sessions, error } = await supabase
    .from('tasting_sessions')
    .select('*')
    .eq('user_id', userId)
    .order('created_at', { ascending: false });
  if (error) throw error;

  const guided = (sessions ?? []).filter((s: any) => (s.course_id ?? '') !== 'manual');
  const ids = guided.map((s: any) => s.id as string);

  let bottles: TastingBottleRecord[] = [];
  if (ids.length > 0) {
    const { data } = await supabase
      .from('tasting_bottles')
      .select('*')
      .in('session_id', ids);
    bottles = (data ?? []).map(normalizeBottle);
  }

  const bySession = new Map<string, TastingBottleRecord[]>();
  for (const bottle of bottles) {
    const list = bySession.get(bottle.session_id) ?? [];
    list.push(bottle);
    bySession.set(bottle.session_id, list);
  }

  return guided
    .map((row: any) => {
      const list = (bySession.get(row.id) ?? []).sort(
        (a, b) => new Date(a.created_at).getTime() - new Date(b.created_at).getTime()
      );
      return normalizeSession(row, list);
    })
    .filter((s) => s.status === 'completed' || s.bottles.length > 0);
}

// ── Une dégustation précise (page de détail) ─────────────────────────────────
export async function fetchTastingSession(sessionId: string): Promise<TastingSessionRecord | null> {
  const { data: session, error } = await supabase
    .from('tasting_sessions')
    .select('*')
    .eq('id', sessionId)
    .maybeSingle();
  if (error) throw error;
  if (!session) return null;

  const { data: bottles } = await supabase
    .from('tasting_bottles')
    .select('*')
    .eq('session_id', sessionId)
    .order('position', { ascending: true });

  const normalized = (bottles ?? []).map(normalizeBottle);
  normalized.sort((a, b) => new Date(a.created_at).getTime() - new Date(b.created_at).getTime());
  return normalizeSession(session, normalized);
}

// ── Supprimer une dégustation (et son post de feed éventuel) ─────────────────
export async function deleteTastingSession(sessionId: string): Promise<void> {
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) throw new Error('Non connecté');

  // Le post partagé dans le feed référence la session : on le retire pour
  // éviter un lien mort. Les commentaires sont supprimés en cascade par la DB.
  try {
    const { error: postError } = await supabase
      .from('posts')
      .delete()
      .eq('user_id', user.id)
      .contains('metadata', { session_id: sessionId });
    if (postError) {
      console.warn('[tasting] suppression du post de feed ignorée:', postError.message);
    }
  } catch (err) {
    // Si le post ne peut pas être supprimé, la dégustation doit quand même
    // pouvoir l'être : on continue.
    console.warn('[tasting] suppression du post de feed ignorée:', err);
  }

  const { error } = await supabase
    .from('tasting_sessions')
    .delete()
    .eq('id', sessionId)
    .eq('user_id', user.id);
  if (error) throw error;
}

// ── Helpers d'affichage ───────────────────────────────────────────────────────
export function averageStars(session: TastingSessionRecord): number {
  const rated = session.bottles.filter((b) => (b.stars ?? 0) > 0);
  if (rated.length === 0) return 0;
  return Math.round(rated.reduce((sum, b) => sum + (b.stars ?? 0), 0) / rated.length);
}

export function tastingTitle(session: TastingSessionRecord): string {
  return session.bottles.find((b) => !!b.wine_name)?.wine_name ?? 'Dégustation sans nom';
}

export function sessionHaystack(session: TastingSessionRecord): string {
  const parts: string[] = [session.course_id];
  for (const bottle of session.bottles) {
    parts.push(
      bottle.wine_name ?? '',
      bottle.comment ?? '',
      bottle.overall_notes ?? '',
      bottle.ai_feedback ?? '',
      bottle.eye_notes ?? '',
      bottle.nose_notes ?? '',
      bottle.mouth_notes ?? ''
    );
  }
  return parts.join(' ').toLowerCase();
}
