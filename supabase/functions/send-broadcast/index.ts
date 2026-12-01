// ============================================================
// Rovinna — send-broadcast : envoi admin (commercial, événement)
// Protégé par ADMIN_NOTIFY_SECRET (jamais dans l'app).
// N'envoie qu'aux utilisateurs avec push_token + préférence activée.
//
// Usage (CLI, remplace TON_SECRET et TON_URL) :
//   supabase functions invoke send-broadcast --linked \
//     --body '{"secret":"TON_SECRET","title":"...","body":"..."}'
//
// Ou curl :
//   curl -X POST TON_URL/functions/v1/send-broadcast \
//     -H "apikey: TON_ANON_KEY" -H "Content-Type: application/json" \
//     -d '{"secret":"TON_SECRET","title":"...","body":"...","audience":"all"}'
//
// Champs : secret (requis), title (requis), body (requis),
//   audience: 'all' | 'premium' | 'free' (défaut 'all'),
//   type: 'commercial' | 'event_new' (défaut 'commercial'),
//   data: objet libre joint au push.
// ============================================================
import { serve } from 'https://deno.land/std@0.177.0/http/server.ts';
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2';

const SUPABASE_URL = Deno.env.get('SUPABASE_URL') ?? '';
const SERVICE_KEY = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') ?? '';
const ADMIN_SECRET = Deno.env.get('ADMIN_NOTIFY_SECRET') ?? '';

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

  try {
    const body = await req.json();
    if (!ADMIN_SECRET || body.secret !== ADMIN_SECRET) {
      return json({ error: 'Forbidden' }, 403);
    }

    const title = String(body.title ?? '').trim();
    const message = String(body.body ?? '').trim();
    if (!title || !message) return json({ error: 'title/body requis' }, 400);

    const audience = body.audience === 'premium' || body.audience === 'free' ? body.audience : 'all';
    const type = body.type === 'event_new' ? 'event_new' : 'commercial';

    const admin = createClient(SUPABASE_URL, SERVICE_KEY);
    const [{ data: toks, error: tokErr }, { data: profs, error: profErr }] = await Promise.all([
      admin.from('push_tokens').select('user_id, token').limit(10000),
      admin.from('profiles').select('id, notif_prefs, is_premium'),
    ]);
    if (tokErr) throw tokErr;
    if (profErr) throw profErr;

    const byId = new Map((profs ?? []).map((p: any) => [p.id, p]));
    const targets = ((toks ?? []) as any[]).filter((t) => {
      const p = byId.get(t.user_id);
      if (!p) return false;
      if (audience === 'premium' && !p.is_premium) return false;
      if (audience === 'free' && p.is_premium) return false;
      return p.notif_prefs?.[type] ?? true;
    });

    let sent = 0;
    for (let i = 0; i < targets.length; i += 100) {
      const chunk = targets.slice(i, i + 100).map((t: any) => ({
        to: t.token,
        title,
        body: message,
        sound: 'default' as const,
        data: { kind: type, ...(body.data ?? {}) },
      }));
      try {
        const resp = await fetch('https://exp.host/--/api/v2/push/send', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(chunk),
        });
        if (resp.ok) sent += chunk.length;
      } catch (_) {}
    }

    return json({ sent, audience: targets.length });
  } catch (err) {
    console.error('send-broadcast error:', err instanceof Error ? err.message : String(err));
    return json({ error: 'Service indisponible.' }, 500);
  }
});
