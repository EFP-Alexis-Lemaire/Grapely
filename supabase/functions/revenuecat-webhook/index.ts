import { serve } from 'https://deno.land/std@0.177.0/http/server.ts';
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2';

// Secret partagé configuré dans RevenueCat Dashboard → Integrations → Webhooks
// (header Authorization: Bearer <secret>). À définir via `supabase secrets set`.
const WEBHOOK_SECRET = Deno.env.get('REVENUECAT_WEBHOOK_SECRET') ?? '';

const supabase = createClient(
  Deno.env.get('SUPABASE_URL') ?? '',
  Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') ?? '',
);

// L'app fait logIn RevenueCat avec le supabase user id → event.app_user_id = profiles.id.
// Seul ce webhook (service_role) peut modifier is_premium, verrouillé côté
// clients par la migration 011 (trigger prevent_client_premium_update).

function json(body: unknown, status = 200) {
  return new Response(JSON.stringify(body), {
    status,
    headers: { 'Content-Type': 'application/json' },
  });
}

serve(async (req) => {
  if (req.method !== 'POST') return new Response('method not allowed', { status: 405 });

  const auth = req.headers.get('authorization') ?? '';
  if (!WEBHOOK_SECRET || auth !== `Bearer ${WEBHOOK_SECRET}`) {
    return new Response('unauthorized', { status: 401 });
  }

  try {
    const body = await req.json();
    const event = body?.event ?? {};
    const userId = event.app_user_id as string | undefined;
    const type = String(event.type ?? '').toUpperCase();

    if (!userId) return json({ received: true, skipped: 'no app_user_id' });

    if (type === 'INITIAL_PURCHASE' || type === 'RENEWAL' || type === 'UNCANCELLATION') {
      await supabase
        .from('profiles')
        .update({ is_premium: true, premium_since: new Date().toISOString() })
        .eq('id', userId);
    } else if (type === 'EXPIRATION') {
      // Fin réelle d'accès. CANCELLATION seule = fin de période : on attend EXPIRATION.
      await supabase.from('profiles').update({ is_premium: false }).eq('id', userId);
    }
    // Autres events (BILLING_ISSUE, TRIAL_STARTED, etc.) : aucune action, le
    // client iOS revalide l'entitlement directement auprès de RevenueCat.

    return json({ received: true });
  } catch (err) {
    return json({ error: String(err) }, 500);
  }
});
