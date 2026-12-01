import { supabase } from '@/lib/supabase';
import { getChatJson, getChatText } from '@/lib/aiService';

export interface BottleAnalysis {
  is_valid: boolean;
  is_region_match: boolean;
  wine_name: string | null;
  detected_region: string | null;
  detected_appellation: string | null;
  detected_vintage: string | null;
  price_range: string | null;
  recommendation: string;
  expected_aromas: string[];
  serving_temp: string;
  food_pairings: string[];
}

export interface TastingChatMessage {
  role: 'user' | 'goutte';
  text: string;
}

export interface TastingBottle {
  id?: string;
  position: number;
  photoUrl?: string;
  wineName?: string;
  aiAnalysis?: BottleAnalysis;
  eyeNotes?: string;
  noseNotes?: string;
  mouthNotes?: string;
  overallNotes?: string;
  aiFeedback?: string;
  stars?: number;
  buyAgain?: boolean;
  comment?: string;
  chatTranscript?: TastingChatMessage[];
}

// ── Appel direct OpenAI : analyser une photo ──────────────────────────────────

export async function analyzeBottlePhoto(
  imageBase64: string,
  courseId: string
): Promise<BottleAnalysis> {
  const regionContext: Record<string, string> = {
    bourgogne: 'Bourgogne (Chablis, Côte de Nuits, Côte de Beaune, Mâconnais)',
    bordeaux:  'Bordeaux (Médoc, Saint-Émilion, Pomerol)',
    champagne: 'Champagne',
    alsace:    'Alsace',
    rhone:     'Vallée du Rhône',
    bases:     'France (toutes régions)',
  };
  const region = regionContext[courseId] ?? 'France';

  const prompt = `Tu es un sommelier expert. Identifie le vin sur cette étiquette de bouteille.
Région étudiée : ${region}.
Réponds uniquement en JSON avec cette structure :
{"is_valid":true,"is_region_match":true,"wine_name":"Nom complet","detected_region":"Région","detected_appellation":"Appellation","detected_vintage":"2022","price_range":"moyen","recommendation":"Excellent choix pour cette leçon !","expected_aromas":["citron","pomme verte","minéral"],"serving_temp":"10-12°C","food_pairings":["huîtres","fruits de mer","chèvre"]}
is_valid=false si ce n'est pas du vin. is_region_match=false si ce n'est pas de la région ${region}.`;

  const parsed = await getChatJson<any>({
      messages: [{
        role: 'user',
        content: [
          { type: 'text', text: prompt },
          { type: 'image_url', image_url: { url: `data:image/jpeg;base64,${imageBase64}`, detail: 'auto' } },
        ],
      }],
      max_tokens: 500,
      response_format: { type: 'json_object' },
  });

  // Normaliser — garantir que tous les champs existent
  return {
    is_valid:               parsed.is_valid              ?? true,
    is_region_match:        parsed.is_region_match        ?? true,
    wine_name:              parsed.wine_name              ?? null,
    detected_region:        parsed.detected_region        ?? null,
    detected_appellation:   parsed.detected_appellation   ?? null,
    detected_vintage:       parsed.detected_vintage       ?? null,
    price_range:            parsed.price_range            ?? null,
    recommendation:         parsed.recommendation         ?? 'Vin identifié.',
    expected_aromas:        Array.isArray(parsed.expected_aromas) ? parsed.expected_aromas : [],
    serving_temp:           parsed.serving_temp           ?? '14-16°C',
    food_pairings:          Array.isArray(parsed.food_pairings) ? parsed.food_pairings : [],
  } as BottleAnalysis;
}

// ── Appel direct OpenAI : feedback sommelier ──────────────────────────────────

export async function getSommelierFeedback(params: {
  wineName?: string;
  courseId: string;
  eyeNotes?: string;
  noseNotes?: string;
  mouthNotes?: string;
  aiAnalysis?: BottleAnalysis;
}): Promise<string> {
  const regionContext: Record<string, string> = {
    bourgogne: 'Bourgogne — cépages : Pinot Noir (rouge) et Chardonnay (blanc)',
    bordeaux:  'Bordeaux — cépages : Cabernet Sauvignon, Merlot, Cabernet Franc',
    champagne: 'Champagne — méthode traditionnelle',
    alsace:    'Alsace — Riesling, Gewurztraminer, Pinot Gris',
    rhone:     'Vallée du Rhône — Grenache, Syrah, Mourvèdre',
    bases:     'France toutes régions',
  };
  const region = regionContext[params.courseId] ?? 'France';

  const wineInfo = params.aiAnalysis
    ? `Vin : ${params.aiAnalysis.wine_name ?? params.wineName}, Appellation : ${params.aiAnalysis.detected_appellation ?? 'inconnue'}, Arômes attendus : ${(params.aiAnalysis.expected_aromas ?? []).join(', ')}`
    : `Vin : ${params.wineName ?? 'non identifié'}`;

  const systemPrompt = `Tu es Goutte, le sommelier IA de Rovinna. Tu guides avec bienveillance et pédagogie.
Contexte : ${region}. ${wineInfo}
Réponds en français, max 150 mots, encourage et explique simplement.`;

  const userMessage = [
    params.eyeNotes   ? `👁️ Œil : ${params.eyeNotes}`   : null,
    params.noseNotes  ? `👃 Nez : ${params.noseNotes}`   : null,
    params.mouthNotes ? `👄 Bouche : ${params.mouthNotes}` : null,
  ].filter(Boolean).join('\n') || 'Guide-moi pour commencer ma dégustation !';

  return await getChatText({
      messages: [
        { role: 'system', content: systemPrompt },
        { role: 'user', content: userMessage },
      ],
      max_tokens: 300,
      temperature: 0.7,
  });
}

// ── Analyser un vin par son nom (sans photo) ──────────────────────────────────

export async function analyzeBottleByName(
  wineName: string,
  courseId: string
): Promise<BottleAnalysis> {
  const regionContext: Record<string, string> = {
    bourgogne: 'Bourgogne (Chablis, Côte de Nuits, Côte de Beaune, Mâconnais)',
    bordeaux: 'Bordeaux', champagne: 'Champagne', alsace: 'Alsace',
    rhone: 'Vallée du Rhône', bases: 'France',
  };
  const region = regionContext[courseId] ?? 'France';

  const prompt = `Tu es un expert en vins. L'utilisateur fait une dégustation sur la région : ${region}.
Il a saisi le nom de vin suivant : "${wineName}"
Réponds UNIQUEMENT en JSON avec cette structure :
{"is_valid":true,"is_region_match":true,"wine_name":"Nom complet normalisé","detected_region":"Région","detected_appellation":"Appellation","detected_vintage":"Millésime ou null","price_range":"budget/moyen/premium/prestige","recommendation":"Phrase d'encouragement","expected_aromas":["arôme1","arôme2","arôme3"],"serving_temp":"Température","food_pairings":["accord1","accord2","accord3"]}
Si le vin n'existe pas : is_valid=false. Si pas de la région ${region} : is_region_match=false.`;

  const parsed = await getChatJson<any>({
    messages: [{ role: 'user', content: prompt }],
    max_tokens: 400,
    response_format: { type: 'json_object' },
  });

  return {
    is_valid:             parsed.is_valid             ?? true,
    is_region_match:      parsed.is_region_match      ?? true,
    wine_name:            parsed.wine_name            ?? wineName,
    detected_region:      parsed.detected_region      ?? null,
    detected_appellation: parsed.detected_appellation ?? null,
    detected_vintage:     parsed.detected_vintage     ?? null,
    price_range:          parsed.price_range          ?? null,
    recommendation:       parsed.recommendation       ?? '',
    expected_aromas:      Array.isArray(parsed.expected_aromas) ? parsed.expected_aromas : [],
    serving_temp:         parsed.serving_temp         ?? '14-16°C',
    food_pairings:        Array.isArray(parsed.food_pairings) ? parsed.food_pairings : [],
  } as BottleAnalysis;
}

export async function uploadBottlePhoto(
  userId: string,
  sessionId: string,
  position: number,
  base64: string,
  ext = 'jpg'
): Promise<string> {
  const path = `${userId}/${sessionId}/bottle_${position}.${ext}`;
  const blob = await (await fetch(`data:image/${ext};base64,${base64}`)).blob();
  const { error } = await supabase.storage
    .from('tasting-photos')
    .upload(path, blob, { upsert: true, contentType: `image/${ext}` });
  if (error) throw error;
  const { data: { publicUrl } } = supabase.storage
    .from('tasting-photos')
    .getPublicUrl(path);
  return `${publicUrl}?t=${Date.now()}`;
}

// ── Créer/récupérer une session ───────────────────────────────────────────────

export async function createTastingSession(
  userId: string,
  courseId: string,
  bottleCount: number
): Promise<string> {
  const { data, error } = await supabase
    .from('tasting_sessions')
    .insert({ user_id: userId, course_id: courseId, bottle_count: bottleCount })
    .select('id')
    .single();
  if (error) throw error;
  return data.id;
}

// ── Sauvegarder une bouteille ─────────────────────────────────────────────────

export async function saveTastingBottle(
  sessionId: string,
  userId: string,
  bottle: TastingBottle
): Promise<string> {
  const payload = {
    session_id: sessionId,
    user_id: userId,
    position: bottle.position,
    photo_url: bottle.photoUrl ?? null,
    wine_name: bottle.wineName ?? null,
    ai_analysis: bottle.aiAnalysis ?? null,
    eye_notes: bottle.eyeNotes ?? null,
    nose_notes: bottle.noseNotes ?? null,
    mouth_notes: bottle.mouthNotes ?? null,
    overall_notes: bottle.overallNotes ?? null,
    ai_feedback: bottle.aiFeedback ?? null,
    stars: bottle.stars ?? null,
    buy_again: bottle.buyAgain ?? null,
    comment: bottle.comment ?? null,
    chat_transcript: bottle.chatTranscript && bottle.chatTranscript.length > 0
      ? bottle.chatTranscript
      : null,
  };
  // Migration 031 pas encore appliquée : on sauvegarde quand même le reste.
  const isMissingTranscriptColumn = (message?: string) =>
    !!message && /chat_transcript/i.test(message);

  if (bottle.id) {
    let { error } = await supabase
      .from('tasting_bottles')
      .update(payload)
      .eq('id', bottle.id);
    if (error && isMissingTranscriptColumn(error.message)) {
      console.warn('[tasting] colonne chat_transcript absente (appliquer 031_tasting_transcript.sql)');
      const { chat_transcript: _dropped, ...legacy } = payload;
      ({ error } = await supabase
        .from('tasting_bottles')
        .update(legacy)
        .eq('id', bottle.id));
    }
    if (error) throw error;
    return bottle.id;
  }

  let result = await supabase
    .from('tasting_bottles')
    .insert(payload)
    .select('id')
    .single();
  if (result.error && isMissingTranscriptColumn(result.error.message)) {
    console.warn('[tasting] colonne chat_transcript absente (appliquer 031_tasting_transcript.sql)');
    const { chat_transcript: _dropped, ...legacy } = payload;
    result = await supabase
      .from('tasting_bottles')
      .insert(legacy)
      .select('id')
      .single();
  }
  if (result.error) throw result.error;
  return result.data.id;
}

// ── Compléter la session + incrémenter compteur free ─────────────────────────

export async function completeTastingSession(
  sessionId: string,
  userId: string,
  isFirstFree: boolean
): Promise<void> {
  await supabase
    .from('tasting_sessions')
    .update({ status: 'completed', completed_at: new Date().toISOString() })
    .eq('id', sessionId);

  if (isFirstFree) {
    await supabase.rpc('increment_free_tastings', { p_user_id: userId });
  }
}

// ── Ajout rapide d'un vin déjà dégusté (sans leçon) ──────────────────────────
// Crée une session "libre" complétée avec une seule bouteille notée.
export async function quickAddTastedWine(
  userId: string,
  wineName: string,
  stars: number,
  comment?: string
): Promise<string> {
  const sessionId = await createTastingSession(userId, 'libre', 1);
  await saveTastingBottle(sessionId, userId, {
    position: 1,
    wineName,
    stars,
    comment: comment ?? undefined,
  });
  await completeTastingSession(sessionId, userId, false);
  return sessionId;
}

// ── Ajout rapide d'un vin dans la cave (sans photo) ───────────────────────────
export async function quickAddToCave(
  userId: string,
  wineName: string,
  opts?: { color?: string | null; region?: string | null; stars?: number; comment?: string; quantity?: number }
): Promise<void> {
  const qty = Math.max(1, opts?.quantity ?? 1);
  const { data: sess, error: se } = await supabase
    .from('tasting_sessions')
    .insert({ user_id: userId, course_id: 'manual', bottle_count: qty, status: 'completed' })
    .select('id').single();
  if (se) throw se;
  const { error: be } = await supabase.from('tasting_bottles').insert({
    session_id: sess.id,
    user_id: userId,
    position: 1,
    wine_name: wineName,
    wine_color: opts?.color || null,
    wine_region: opts?.region || null,
    stars: opts?.stars ?? null,
    comment: opts?.comment ?? null,
    quantity: qty,
  });
  if (be) throw be;
}

// ── Vérifier si le user peut faire une dégustation gratuite ──────────────────

export async function canTasteForFree(userId: string): Promise<boolean> {
  const { data } = await supabase
    .from('profiles')
    .select('free_tastings_used, is_premium')
    .eq('id', userId)
    .maybeSingle();

  if (!data) return true; // fallback permissif si profil non chargé
  if (data.is_premium) return true;
  // Si la colonne n'existe pas encore (migration pas exécutée) → null → autorisé
  const used = data.free_tastings_used ?? 0;
  return used < 1;
}
