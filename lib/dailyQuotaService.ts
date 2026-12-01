import { supabase } from '@/lib/supabase';

// ============================================================
// Rovinna — Quotas IA gratuits (1 par jour, par fonction)
// ============================================================

export type DailyQuotaKind = 'scan' | 'search';

/** Date locale au format YYYY-MM-DD (le jour de l'utilisateur, pas UTC). */
export function localDay(date = new Date()): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

/** Le quota du jour a-t-il déjà été consommé ? */
export async function hasUsedDailyQuota(
  userId: string,
  kind: DailyQuotaKind,
): Promise<boolean> {
  const { count, error } = await supabase
    .from('ai_daily_quotas')
    .select('user_id', { count: 'exact', head: true })
    .eq('user_id', userId)
    .eq('kind', kind)
    .eq('day', localDay());
  if (error) throw error;
  return (count ?? 0) > 0;
}

/**
 * Tente de consommer le quota gratuit du jour.
 * La clé primaire (user_id, kind, day) rend l'opération anti-course :
 * si deux appels partent en même temps, le second reçoit un 23505.
 */
export async function consumeDailyQuota(
  userId: string,
  kind: DailyQuotaKind,
): Promise<{ allowed: boolean }> {
  if (await hasUsedDailyQuota(userId, kind)) return { allowed: false };

  const { error } = await supabase
    .from('ai_daily_quotas')
    .insert({ user_id: userId, kind, day: localDay() });

  if (error) {
    if ((error as any)?.code === '23505') return { allowed: false };
    throw error;
  }
  return { allowed: true };
}
