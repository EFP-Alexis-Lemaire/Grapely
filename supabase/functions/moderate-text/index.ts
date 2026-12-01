// ============================================================
// Rovinna — moderate-text : modération IA avant publication
// Utilise le modèle omni-moderation (quelques centimes/1000 textes),
// clé OpenAI côté serveur uniquement. Fail-open côté client :
// si l'edge est injoignable, on laisse publier.
// ============================================================
import { serve } from 'https://deno.land/std@0.177.0/http/server.ts';

const OPENAI_KEY = Deno.env.get('OPENAI_API_KEY') ?? '';
const SUPABASE_URL = Deno.env.get('SUPABASE_URL') ?? '';
const SUPABASE_ANON_KEY = Deno.env.get('SUPABASE_ANON_KEY') ?? '';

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
    // Authentifié uniquement (anti-spam du service lui-même)
    const authorization = req.headers.get('authorization') ?? '';
    if (!authorization.startsWith('Bearer ')) return json({ error: 'Non autorisé.' }, 401);
    const meResp = await fetch(`${SUPABASE_URL}/auth/v1/user`, {
      headers: { Authorization: authorization, apikey: SUPABASE_ANON_KEY },
    });
    if (!meResp.ok) return json({ error: 'Session invalide.' }, 401);

    const body = await req.json();
    const text = String(body.text ?? '').slice(0, 2000);
    if (!text.trim()) return json({ flagged: false, categories: {} });
    if (!OPENAI_KEY) return json({ flagged: false, categories: {} });

    const resp = await fetch('https://api.openai.com/v1/moderations', {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${OPENAI_KEY}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ model: 'omni-moderation-latest', input: text }),
    });
    if (!resp.ok) {
      console.error('moderation API error:', resp.status);
      return json({ flagged: false, categories: {} });
    }
    const data = await resp.json();
    const result = data?.results?.[0];
    return json({ flagged: result?.flagged === true, categories: result?.categories ?? {} });
  } catch (err) {
    console.error('moderate-text error:', err instanceof Error ? err.message : String(err));
    return json({ flagged: false, categories: {} });
  }
});
