// ============================================================
// Rovinna — delete-account : suppression COMPLÈTE de compte (RGPD +
// exigence Apple Guideline 5.1.1 pour Sign in with Apple).
// Supprime : fichiers storage, private_profiles, ligne profiles
// (cascade → tout le reste), puis l'utilisateur auth.
// ============================================================
import { serve } from 'https://deno.land/std@0.177.0/http/server.ts';
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2';

const SUPABASE_URL = Deno.env.get('SUPABASE_URL') ?? '';
const SERVICE_KEY = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') ?? '';
const ANON_KEY = Deno.env.get('SUPABASE_ANON_KEY') ?? '';

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
};

function json(body: unknown, status = 200) {
  return new Response(JSON.stringify(body), {
    status,
    headers: { ...corsHeaders, 'Content-Type': 'application/json' },
  });
}

serve(async (req) => {
  if (req.method === 'OPTIONS') return new Response('ok', { headers: corsHeaders });
  if (req.method !== 'POST') return new Response('method not allowed', { status: 405 });

  try {
    if (!SUPABASE_URL || !SERVICE_KEY || !ANON_KEY) {
      console.error('delete-account: missing env vars');
      return json({ error: 'Configuration serveur manquante.' }, 500);
    }

    const authorization = req.headers.get('authorization') ?? '';
    if (!authorization.startsWith('Bearer ')) return json({ error: 'Non autorisé.' }, 401);

    const meResp = await fetch(`${SUPABASE_URL}/auth/v1/user`, {
      headers: { Authorization: authorization, apikey: ANON_KEY },
    });
    if (!meResp.ok) {
      console.error('delete-account: /auth/v1/user failed', meResp.status, await meResp.text().catch(() => ''));
      return json({ error: 'Session invalide.' }, 401);
    }
    const me = await meResp.json();
    const userId = me.id as string;
    if (!userId) return json({ error: 'Non autorisé.' }, 401);

    const admin = createClient(SUPABASE_URL, SERVICE_KEY);

    // 0. Contournement Apple Sign-In : les comptes créés via Apple peuvent
    //    avoir un email null dans auth.users, ce qui fait échouer la
    //    suppression côté GoTrue sur certaines versions. On force un email
    //    placeholder avant suppression (idempotent).
    try {
      if (!me.email) {
        await admin.auth.admin.updateUserById(userId, {
          email: `deleted-${userId}@deleted.local`,
          email_confirm: true,
        });
      }
    } catch (e) {
      console.warn('delete-account: updateUserById failed (non-bloquant)', e instanceof Error ? e.message : String(e));
    }

    // 1. Fichiers storage (avatars + photos, dossier = uid) — non bloquant
    for (const bucket of ['avatars', 'tasting-photos']) {
      try {
        const { data: files } = await admin.storage.from(bucket).list(userId);
        if (files && files.length > 0) {
          const paths = files.map((f: any) => `${userId}/${f.name}`);
          for (let i = 0; i < paths.length; i += 50) {
            await admin.storage.from(bucket).remove(paths.slice(i, i + 50));
          }
        }
      } catch (e) {
        console.warn(`delete-account: storage ${bucket} failed (non-bloquant)`, e instanceof Error ? e.message : String(e));
      }
    }

    // 2. Profil privé — non bloquant (cascade de toute façon)
    try {
      await admin.from('private_profiles').delete().eq('id', userId);
    } catch (e) {
      console.warn('delete-account: private_profiles delete failed (non-bloquant)', e instanceof Error ? e.message : String(e));
    }

    // 3. Profil public → cascade vers TOUTES les tables métier
    const { error: profErr } = await admin.from('profiles').delete().eq('id', userId);
    if (profErr) {
      console.error('delete-account: profiles delete failed', profErr.message);
      return json({ error: `Suppression du profil impossible : ${profErr.message}` }, 500);
    }

    // 4. Compte auth
    const { error: authErr } = await admin.auth.admin.deleteUser(userId);
    if (authErr) {
      console.error('delete-account: auth deleteUser failed', authErr.message);
      // On tente une seconde fois après un court délai (race condition possible)
      await new Promise((r) => setTimeout(r, 500));
      const retry = await admin.auth.admin.deleteUser(userId);
      if (retry.error) {
        console.error('delete-account: auth deleteUser retry failed', retry.error.message);
        return json({ error: `Suppression du compte auth impossible : ${retry.error.message}` }, 500);
      }
    }

    return json({ deleted: true });
  } catch (err) {
    console.error('delete-account error:', err instanceof Error ? err.message : String(err));
    return json({ error: err instanceof Error ? err.message : 'Suppression impossible pour le moment.' }, 500);
  }
});