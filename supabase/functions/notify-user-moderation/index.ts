// ============================================================
// Rovinna — notify-user-moderation : email à l'utilisateur
// lors d'un bannissement ou d'une restriction temporaire
// (chat / publication). Lien vers le site pour contestation.
// ============================================================
import { serve } from 'https://deno.land/std@0.177.0/http/server.ts';
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2';

const RESEND_KEY = Deno.env.get('RESEND_API_KEY') ?? '';
const SUPABASE_URL = Deno.env.get('SUPABASE_URL') ?? '';
const SERVICE_KEY = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') ?? '';
const ADMIN_EMAIL = Deno.env.get('ADMIN_EMAIL') ?? 'support@rovinna.be';
const FROM_EMAIL = Deno.env.get('FROM_EMAIL') ?? 'Rovinna <noreply@rovinna.app>';
const SITE_URL = 'https://www.rovinna.be';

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
    const userId = body.user_id as string;
    const kind = body.kind as string; // 'ban' | 'restrict' | 'unban' | 'unrestrict'
    const until = body.until as string | null;
    const reason = body.reason as string | null;

    if (!userId || !kind) return json({ sent: false, reason: 'missing_params' });

    if (!RESEND_KEY || !SUPABASE_URL || !SERVICE_KEY) {
      return json({ sent: false, reason: 'no_config' });
    }

    const admin = createClient(SUPABASE_URL, SERVICE_KEY);
    const { data: u } = await admin.auth.admin.getUserById(userId);
    const email = u?.user?.email;
    if (!email) return json({ sent: false, reason: 'no_email' });

    const { data: prof } = await admin.from('profiles').select('username').eq('id', userId).maybeSingle();
    const username = prof?.username ?? 'toi';

    let subject = '';
    let bodyHtml = '';
    if (kind === 'ban') {
      subject = '[Rovinna] Ton compte a été suspendu';
      bodyHtml = `
        <p>Bonjour @${username},</p>
        <p>Ton compte Rovinna a été suspendu pour non-respect des règles de la communauté.</p>
        ${reason ? `<p><strong>Motif :</strong> ${reason}</p>` : ''}
        <p>Tu ne peux plus publier ni commenter. Si tu penses qu'il s'agit d'une erreur, tu peux contester via notre site :</p>
        <p><a href="${SITE_URL}/support">Contester / nous contacter</a></p>
        <p>L'équipe Rovinna</p>
      `;
    } else if (kind === 'restrict') {
      subject = '[Rovinna] Restriction temporaire de ton compte';
      bodyHtml = `
        <p>Bonjour @${username},</p>
        <p>Ton compte Rovinna a été temporairement restreint : tu ne peux plus publier ni commenter jusqu'au ${until ? new Date(until).toLocaleDateString('fr-FR') : 'nouvel ordre'}.</p>
        ${reason ? `<p><strong>Motif :</strong> ${reason}</p>` : ''}
        <p>Si tu penses qu'il s'agit d'une erreur, tu peux contester via notre site :</p>
        <p><a href="${SITE_URL}/support">Contester / nous contacter</a></p>
        <p>L'équipe Rovinna</p>
      `;
    } else {
      subject = '[Rovinna] Mise à jour de ton compte';
      bodyHtml = `<p>Bonjour @${username}, ta situation a été mise à jour. Tu peux de nouveau utiliser Rovinna.</p><p><a href="${SITE_URL}">Ouvrir Rovinna</a></p>`;
    }

    const resp = await fetch('https://api.resend.com/emails', {
      method: 'POST',
      headers: { Authorization: `Bearer ${RESEND_KEY}`, 'Content-Type': 'application/json' },
      body: JSON.stringify({ from: FROM_EMAIL, to: [email], subject, html: bodyHtml }),
    });
    if (!resp.ok) {
      console.error('Resend error:', (await resp.text()).slice(0, 300));
      return json({ sent: false, reason: 'resend_error' });
    }
    return json({ sent: true });
  } catch (err) {
    console.error('notify-user-moderation error:', err instanceof Error ? err.message : String(err));
    return json({ sent: false, reason: 'exception' });
  }
});