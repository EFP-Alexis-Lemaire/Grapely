import { supabase } from '@/lib/supabase';
import { useUserStore } from '@/store/useUserStore';
import { shareStreakMilestone } from '@/lib/feedService';
import { scheduleDropsReminder, scheduleStreakDanger } from '@/lib/notifications';

// ── Paliers de série fêtés (jours consécutifs) ──────────────────────────────

export const STREAK_MILESTONES = [5, 10, 100, 1000];

/**
 * Tente d'attribuer une goutte à l'utilisateur.
 * Retourne le nombre de gouttes gagnées (0 ou 1) et le total actuel.
 */
export async function awardDrop(userId: string): Promise<{ gained: number; total: number }> {
  const { data, error } = await supabase.rpc('award_drop', { p_user_id: userId });
  if (error) throw error;

  const { data: profile } = await supabase
    .from('profiles')
    .select('drops, streak')
    .eq('id', userId)
    .maybeSingle();

  return {
    gained: data as number,
    total: profile?.drops ?? 0,
  };
}

/**
 * Attribue une goutte ET déclenche l'animation globale si gagné.
 * Détecte aussi les nouveaux paliers de série (5/10/100/1000 j) :
 * publication mur + badge persisté (une seule fois par palier).
 * À utiliser dans les écrans — pas besoin de gérer l'état localement.
 */
export async function triggerDropReward(userId: string): Promise<void> {
  try {
    const { gained, total } = await awardDrop(userId);
    const now = new Date();
    const todayStr = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')}`;
    const store = useUserStore.getState();
    // L'activité vient d'avoir lieu : on met à jour la date locale pour que
    // les rappels "série en danger / gouttes" ne se replanifient pas à tort.
    store.updateProfile({ lastActivityDate: todayStr });
    if (gained > 0) {
      store.updateProfile({ drops: total, lastActivityDate: todayStr });
      store.showDropAnim(total);
    }
    // Annule/reprogramme les rappels locaux immédiatement, même si l'utilisateur
    // ne repasse pas par l'accueil (les notifs étaient peut-être déjà planifiées).
    try {
      const expiry = new Date(now.getFullYear(), now.getMonth(), now.getDate());
      expiry.setDate(expiry.getDate() + 2);
      void scheduleDropsReminder(expiry);
      void scheduleStreakDanger(true, useUserStore.getState().profile?.streak ?? 0);
    } catch (_) {}
    // Paliers de série (même sans goutte gagnée : la série a pu monter)
    try {
      const { data: prof } = await supabase
        .from('profiles')
        .select('streak, streak_milestones')
        .eq('id', userId)
        .maybeSingle();
      const streak: number = prof?.streak ?? 0;
      const have: number[] = prof?.streak_milestones ?? [];
      const newly = STREAK_MILESTONES.filter((m) => streak >= m && !have.includes(m));
      if (newly.length > 0) {
        const updated = [...have, ...newly];
        await supabase
          .from('profiles')
          .update({ streak_milestones: updated })
          .eq('id', userId);
        newly.forEach((m) => shareStreakMilestone(m));
        store.updateProfile({ streak, streakMilestones: updated, lastActivityDate: todayStr });
      } else if (typeof streak === 'number') {
        store.updateProfile({ streak, lastActivityDate: todayStr });
      }
    } catch (_) {}
  } catch (err) {
    console.error('triggerDropReward error:', err);
  }
}

/**
 * Vérifie l'expiration des gouttes au démarrage de l'app.
 * Retourne le nombre de gouttes restantes (0 si expirées).
 */
export async function checkDropsExpiry(userId: string): Promise<{ drops: number; streak: number }> {
  const { data, error } = await supabase.rpc('check_drops_expiry', { p_user_id: userId });
  if (error) throw error;

  const { data: profile } = await supabase
    .from('profiles')
    .select('drops, streak')
    .eq('id', userId)
    .maybeSingle();

  return {
    drops: profile?.drops ?? 0,
    streak: profile?.streak ?? 0,
  };
}
