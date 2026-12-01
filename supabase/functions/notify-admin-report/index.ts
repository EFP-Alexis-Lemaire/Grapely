// ============================================================
// Rovinna — notify-admin-report : email à l'admin lors d'un
// signalement. Nécessite le secret RESEND_API_KEY côté Supabase.
// Si la clé est absente, la fonction no-op (pas d'erreur).
// ============================================================
import { serve } from 'https://deno.land/std@0.177.0/http/server.ts';

const RESEND_KEY = Deno.env.get('RESEND_API_KEY') ?? '';
const ADMIN_EMAIL = Deno.env.get('ADMIN_EMAIL') ?? 'support@rovinna.be';
const FROM_EMAIL = Deno.env.get('FROM_EMAIL') ?? 'Rovinna <noreply@rovinna.app>';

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
    const body = await req.json();
    if (!RESEND_KEY) {
      // Pas de clé email configurée : on ne fait rien, pas d'erreur.
      return json({ sent: false, reason: 'no_resend_key' });
    }

    const subject = `[Rovinna] Nouveau signalement : ${body.target_type ?? '?'} (${body.reason ?? '?'})`;
    const html = `
      <h2>Nouveau signalement</h2>
      <p><strong>Cible :</strong> ${body.target_type} — ${body.target_id}</p>
      <p><strong>Motif :</strong> ${body.reason}</p>
      <p><strong>Signalé par :</strong> ${body.reporter_username ?? body.reporter_id ?? '?'}</p>
      <p><strong>Date :</strong> ${body.created_at ?? new Date().toISOString()}</p>
      ${body.target_body ? `<p><strong>Contenu :</strong> ${String(body.target_body).slice(0, 500)}</p>` : ''}
      <p><a href="https://rovinna.app/admin">Ouvrir le panneau de modération</a></p>
    `;

    const resp = await fetch('https://api.resend.com/emails', {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${RESEND_KEY}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        from: FROM_EMAIL,
        to: [ADMIN_EMAIL],
        subject,
        html,
      }),
    });

    if (!resp.ok) {
      const txt = await resp.text();
      console.error('Resend error:', txt.slice(0, 300));
      return json({ sent: false, reason: 'resend_error' });
    }
    return json({ sent: true });
  } catch (err) {
    console.error('notify-admin-report error:', err instanceof Error ? err.message : String(err));
    return json({ sent: false, reason: 'exception' });
  }
});