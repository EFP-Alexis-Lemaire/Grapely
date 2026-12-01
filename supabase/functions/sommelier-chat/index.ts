import { serve } from 'https://deno.land/std@0.177.0/http/server.ts';
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2';

const OPENAI_KEY = Deno.env.get('OPENAI_API_KEY') ?? '';
const SUPABASE_URL = Deno.env.get('SUPABASE_URL') ?? '';
const SUPABASE_ANON_KEY = Deno.env.get('SUPABASE_ANON_KEY') ?? '';

// ── Garde-fous anti-abus (relais IA) ────────────────────────────────────────
// La fonction est appelable par tout utilisateur authentifié : on verrouille
// le modèle, on plafonne les tokens et on refuse le streaming. Les limites
// métier (quotas gratuits) restent vérifiées côté app, mais le coût OpenAI
// par appel est désormais borné quoi que l'appelant envoie.
// ── Modèles : full pour la qualité, mini (17x moins cher) pour l'extraction ──
const FULL_MODEL = 'gpt-4o';
const MINI_MODEL = 'gpt-4o-mini';
const MAX_OUTPUT_TOKENS = 600;
const MAX_INPUT_CHARS = 20000;

function sanitizeChatRequest(raw: unknown): Record<string, unknown> {
  const req = (raw ?? {}) as Record<string, unknown>;
  const messages = Array.isArray(req.messages) ? req.messages.slice(-12) : [];
  // Tronquer les contenus trop longs (bombes à tokens)
  const trimmed = messages.map((m: any) => {
    if (typeof m?.content === 'string' && m.content.length > MAX_INPUT_CHARS) {
      return { ...m, content: m.content.slice(0, MAX_INPUT_CHARS) };
    }
    return m;
  });
  const maxTokens = Math.min(
    Number(req.max_tokens) > 0 ? Number(req.max_tokens) : 350,
    MAX_OUTPUT_TOKENS
  );
  const temperature =
    typeof req.temperature === 'number'
      ? Math.min(Math.max(req.temperature, 0), 1)
      : 0.7;
  return {
    messages: trimmed,
    max_tokens: maxTokens,
    temperature,
    ...(req.response_format != null ? { response_format: req.response_format } : {}),
  };
}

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

async function requireAuthenticatedUser(req: Request) {
  const authorization = req.headers.get('authorization') ?? '';
  if (!authorization.startsWith('Bearer ')) throw new Error('Missing bearer token');
  if (!SUPABASE_URL || !SUPABASE_ANON_KEY) throw new Error('Supabase env missing');

  const resp = await fetch(`${SUPABASE_URL}/auth/v1/user`, {
    headers: {
      Authorization: authorization,
      apikey: SUPABASE_ANON_KEY,
    },
  });
  if (!resp.ok) throw new Error('Invalid user token');
  return await resp.json();
}

// ── Quota IA journalier anti-spam ───────────────────────────────────────────
// 30 appels/jour en gratuit, 150 en premium. Compteur atomique côté serveur
// (la limite ne peut pas être contournée depuis l'app).

const FREE_DAILY_AI = 30;
const PREMIUM_DAILY_AI = 150;
const QUOTA_MESSAGE =
  'Quota IA du jour atteint. Reviens demain — ou passe à Premium pour continuer sans compter.';

async function checkAiQuota(admin: any, userId: string): Promise<boolean> {
  const { data: prof } = await admin
    .from('profiles')
    .select('is_premium')
    .eq('id', userId)
    .maybeSingle();
  const limit = prof?.is_premium ? PREMIUM_DAILY_AI : FREE_DAILY_AI;
  const today = new Date().toISOString().slice(0, 10);
  const { data, error } = await admin.rpc('bump_ai_usage', {
    p_user_id: userId,
    p_day: today,
    p_limit: limit,
  });
  if (error) {
    console.error('bump_ai_usage error:', error.message);
    return true; // fail-open : ne jamais bloquer sur une erreur technique
  }
  return data === true;
}

async function openAiChat(body: Record<string, unknown>, model: string = FULL_MODEL) {
  if (!OPENAI_KEY) throw new Error('OPENAI_API_KEY missing');

  const response = await fetch('https://api.openai.com/v1/chat/completions', {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${OPENAI_KEY}`,
      'Content-Type': 'application/json',
    },
    // Modèle choisi serveur (le client suggère un tier, jamais un modèle) :
    // impossible de forcer un modèle plus cher depuis l'app.
    body: JSON.stringify({ ...body, model, stream: false }),
  });

  const data = await response.json();
  if (!response.ok) {
    // Ne pas fuiter les détails OpenAI côté client
    console.error('OpenAI error:', JSON.stringify(data).slice(0, 500));
    throw new Error('AI provider error');
  }
  return data;
}

serve(async (req) => {
  if (req.method === 'OPTIONS') return new Response('ok', { headers: corsHeaders });

  try {
    const user = await requireAuthenticatedUser(req);
    const body = await req.json();
    const action = body.action ?? 'tasting-feedback';

    if (action === 'chat-completion' || action === 'tasting-feedback') {
      const admin = createClient(
        SUPABASE_URL,
        Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') ?? ''
      );
      if (!(await checkAiQuota(admin, user.id))) {
        return json({ error: QUOTA_MESSAGE });
      }
    }

    if (action === 'chat-completion') {
      const model = body.tier === 'mini' ? MINI_MODEL : FULL_MODEL;
      const data = await openAiChat(sanitizeChatRequest(body.request), model);
      return json({ data });
    }

    if (action === 'tasting-feedback') {
      const { wineName, courseId, eyeNotes, noseNotes, mouthNotes, aiAnalysis } = body;
      const regionContext: Record<string, string> = {
        bourgogne: 'Bourgogne - cepages : Pinot Noir (rouge) et Chardonnay (blanc)',
        bordeaux: 'Bordeaux - cepages : Cabernet Sauvignon, Merlot, Cabernet Franc',
        champagne: 'Champagne - methode traditionnelle, assemblage Pinot Noir / Chardonnay / Meunier',
        alsace: 'Alsace - cepages aromatiques : Riesling, Gewurztraminer, Pinot Gris',
        rhone: 'Vallee du Rhone - cepages : Grenache, Syrah, Mourvedre',
        bases: 'France toutes regions',
      };
      const region = regionContext[courseId] ?? 'France';
      const wineInfo = aiAnalysis
        ? `Vin identifie : ${aiAnalysis.wine_name ?? wineName}\nAppellation detectee : ${aiAnalysis.detected_appellation ?? 'inconnue'}\nMillesime : ${aiAnalysis.detected_vintage ?? 'inconnu'}\nAromes attendus : ${(aiAnalysis.expected_aromas ?? []).join(', ')}`
        : `Vin : ${wineName ?? 'non identifie'}`;

      const userMessage = [
        eyeNotes ? `Oeil : ${eyeNotes}` : null,
        noseNotes ? `Nez : ${noseNotes}` : null,
        mouthNotes ? `Bouche : ${mouthNotes}` : null,
      ].filter(Boolean).join('\n') || 'Je commence ma degustation, guide-moi !';

      const data = await openAiChat({
        messages: [
          {
            role: 'system',
            content: `Tu es Goutte, le sommelier IA de Rovinna. Tu guides l'utilisateur dans sa degustation avec bienveillance et pedagogie.\nContexte de la lecon : ${region}.\n${wineInfo}\nReponds en francais, maximum 150 mots, et termine par une question ou une invitation a continuer.\nMise en forme : jamais de titres avec # ou ###, gras parcimonieux, listes courtes, 2 emojis max.`,
          },
          { role: 'user', content: userMessage },
        ],
        max_tokens: 300,
        temperature: 0.7,
      });
      return json({ feedback: data.choices?.[0]?.message?.content ?? '' });
    }

    return json({ error: `Unknown action: ${action}` }, 400);
  } catch (err) {
    // Message générique : pas de fuite de détails internes/OpenAI
    console.error('sommelier-chat error:', err instanceof Error ? err.message : String(err));
    return json({ error: 'Service IA indisponible, réessaie dans un instant.' }, 500);
  }
});
