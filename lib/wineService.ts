import { supabase } from '@/lib/supabase';
import { getChatJson } from '@/lib/aiService';
import { consumeDailyQuota } from '@/lib/dailyQuotaService';

// ── Recherche de vins par IA (sans base de vins) ────────────────────────────
// Suggestions pendant la frappe + fiche complète mise en cache par user.
// Comptes gratuits : 1 recherche IA par jour (le scan a son propre quota).
// Revoir ses lignes et favoris : illimité.

export interface WineFiche {
  display_name: string;
  region: string | null;
  country: string | null;
  color: 'rouge' | 'blanc' | 'rosé' | 'bulles' | 'autre';
  grapes: string[];
  description: string;
  aromas: string[];
  pairings: string[];
  serving_temp: string | null;
  price_range: string | null;
  aging: string | null;
  fun_fact: string | null;
}

export interface WineLookup {
  id: string;
  wine_name: string;
  wine_data: WineFiche;
  is_favorite: boolean;
  created_at: string;
}

export function normalizeKey(name: string): string {
  return name.trim().toLowerCase().replace(/\s+/g, ' ');
}

// ── Image d'étiquette en attente (après un scan) ─────────────────────────────
// Stockée en mémoire le temps de la navigation scan → recherche.
let _pendingLabelImage: string | null = null;
export function setPendingLabelImage(b64: string | null) { _pendingLabelImage = b64; }
export function getPendingLabelImage(): string | null { return _pendingLabelImage; }
export function clearPendingLabelImage() { _pendingLabelImage = null; }
 
// ── Photo scannée pour améliorer la fiche IA ────────────────────────────────
// Même mécanisme que pendingLabelImage, mais utilisée pour la génération de
// la fiche (vision) plutôt que pour la publication d'étiquette.
let _scanPhoto: string | null = null;
export function setScanPhoto(b64: string | null) { _scanPhoto = b64; }
export function getScanPhoto(): string | null { return _scanPhoto; }
export function clearScanPhoto() { _scanPhoto = null; }

// ── Étiquette partagée (photo de la bouteille) ──────────────────────────────

export async function getWineLabel(name: string): Promise<string | null> {
  const key = normalizeKey(name);
  if (!key) return null;
  try {
    const { data } = await supabase
      .from('wine_labels')
      .select('photo_url')
      .eq('wine_name_key', key)
      .maybeSingle();
    return (data?.photo_url as string) ?? null;
  } catch {
    return null;
  }
}

export async function uploadWineLabel(userId: string, name: string, base64: string): Promise<string | null> {
  const key = normalizeKey(name);
  if (!key || !base64) return null;
  try {
    const path = `${userId}/labels/${Date.now()}.jpg`;
    const binary = atob(base64);
    const bytes = new Uint8Array(binary.length);
    for (let i = 0; i < binary.length; i++) bytes[i] = binary.charCodeAt(i);
    const { error: upErr } = await supabase.storage
      .from('tasting-photos')
      .upload(path, bytes, { upsert: true, contentType: 'image/jpeg' });
    if (upErr) return null;
    const { data: { publicUrl } } = supabase.storage.from('tasting-photos').getPublicUrl(path);
    const url = `${publicUrl}?t=${Date.now()}`;
    await supabase.from('wine_labels').upsert(
      { wine_name: name.trim(), wine_name_key: key, photo_url: url, uploaded_by: userId },
      { onConflict: 'wine_name_key' }
    );
    return url;
  } catch {
    return null;
  }
}

// ── Autocomplétion (5 noms réels, léger) ────────────────────────────────────

export async function suggestWines(query: string): Promise<string[]> {
  const q = query.trim();
  if (q.length < 2) return [];
  try {
    const parsed = await getChatJson<{ suggestions?: string[] }>({
      tier: 'mini',
      messages: [{
        role: 'user',
        content: `L'utilisateur tape « ${q} » dans une recherche de vins. Propose 5 noms de vins RÉELS (domaine et/ou appellation, avec millésime seulement si pertinent) correspondant à cette saisie. Réponds UNIQUEMENT en JSON : {"suggestions":["nom 1","nom 2","nom 3","nom 4","nom 5"]}. Si rien ne correspond, propose 5 vins connus proches.`,
      }],
      max_tokens: 150,
      temperature: 0.3,
      response_format: { type: 'json_object' },
    });
    const list = Array.isArray(parsed.suggestions) ? parsed.suggestions : [];
    return list.filter((s) => typeof s === 'string' && s.trim()).slice(0, 5);
  } catch {
    return [];
  }
}

// ── Fiche complète (cache d'abord, IA sinon) ────────────────────────────────

type LookupResult =
  | { status: 'ok'; lookup: WineLookup; fromCache: boolean }
  | { status: 'blocked' }
  | { status: 'unknown' };

export async function lookupWine(
  userId: string,
  name: string,
  isPremium: boolean,
  free = false,
  colorHint?: string | null,
  photoBase64?: string | null
): Promise<LookupResult> {
  const key = normalizeKey(name);
  if (!key) throw new Error('Nom vide');

  // Cache : déjà cherché → gratuit, même pour les comptes gratuits
  const { data: existing } = await supabase
    .from('wine_lookups')
    .select('id, wine_name, wine_data, is_favorite, created_at')
    .eq('user_id', userId)
    .eq('wine_name_key', key)
    .maybeSingle();
  if (existing) {
    return {
      status: 'ok',
      lookup: {
        id: existing.id,
        wine_name: existing.wine_name,
        wine_data: existing.wine_data as WineFiche,
        is_favorite: existing.is_favorite,
        created_at: existing.created_at,
      },
      fromCache: true,
    };
  }

  // Limite gratuite : 1 recherche IA PAR JOUR. Les scans ont leur propre
  // quota (consommé avant l'OCR) et ne consomment donc pas ce crédit ici.
  if (!isPremium && !free) {
    try {
      const { allowed } = await consumeDailyQuota(userId, 'search');
      if (!allowed) return { status: 'blocked' };
    } catch {
      // Si le quota ne peut pas être vérifié, on affiche l'écran d'abonnement
      // plutôt que de laisser une recherche IA passer sans contrôle.
      return { status: 'blocked' };
    }
  }

  // Fiche IA (erreur de parsing → vin inexploitable, pas d'alerte brute)
  let fiche: WineFiche | null;
  try {
    fiche = await fetchWineFiche(name, colorHint, photoBase64);
  } catch (err) {
    if (err instanceof SyntaxError) return { status: 'unknown' };
    throw err;
  }
  if (!fiche) return { status: 'unknown' };

  // Upsert idempotent (clé unique) : un double-tap ne plante plus
  const { data: inserted, error } = await supabase
    .from('wine_lookups')
    .upsert(
      {
        user_id: userId,
        wine_name: fiche.display_name || name.trim(),
        wine_name_key: key,
        wine_data: fiche,
      },
      { onConflict: 'user_id,wine_name_key' }
    )
    .select('id, wine_name, wine_data, is_favorite, created_at')
    .single();
  if (error) throw error;

  return {
    status: 'ok',
    lookup: {
      id: inserted.id,
      wine_name: inserted.wine_name,
      wine_data: inserted.wine_data as WineFiche,
      is_favorite: inserted.is_favorite,
      created_at: inserted.created_at,
    },
    fromCache: false,
  };
}

async function fetchWineFiche(name: string, colorHint?: string | null, photoBase64?: string | null): Promise<WineFiche | null> {
  // Uniquement le passage strict : on ne veut pas de fiche "indicative"
  // aléatoire pour un vin introuvable. Si le vin n'existe pas, on renvoie
  // null → l'UI affiche "Vin introuvable" plutôt qu'une fiche au hasard.
  return fetchWineFicheStrict(name, colorHint, photoBase64).catch(() => null);
}

async function fetchWineFicheStrict(name: string, colorHint?: string | null, photoBase64?: string | null): Promise<WineFiche | null> {
  const hintLine = colorHint && colorHint !== 'inconnue'
    ? `\nIndice couleur lu sur l'étiquette : ${colorHint}. Utilise cet indice pour confirmer la couleur, mais vérifie-le avec l'appellation/cépage connu.`
    : '';
  const usePhoto = !!photoBase64;
  const content: any = usePhoto
    ? [
        { type: 'text', text: `Tu es un sommelier expert. L'utilisateur a scanné cette étiquette de vin. Le nom détecté par OCR est : « ${name.trim()} ».${hintLine}\nSi ce vin n'existe pas ou est introuvable, réponds UNIQUEMENT {"unknown":true}.\nSinon réponds UNIQUEMENT en JSON avec cette structure : {"display_name":"Nom complet EXACT tel que connu (domaine + appellation + millésime si connu, sans inventer le millésime)","region":"Région / appellation","country":"Pays","color":"une valeur : rouge | blanc | rosé | bulles | autre","grapes":["cépage 1","cépage 2"],"description":"2-3 phrases en français : style, histoire, ce qui le rend unique","aromas":["arôme 1","arôme 2","arôme 3","arôme 4"],"pairings":["accord 1","accord 2","accord 3"],"serving_temp":"ex : 16-18 °C (ou null)","price_range":"ex : 15-25 € (ordre de grandeur, ou null)","aging":"ex : 5-10 ans (ou null)","fun_fact":"une anecdote amusante en une phrase (ou null)"}\nRègles importantes :\n- display_name = le nom EXACT du vin tel qu'il apparaît sur l'étiquette, pas une approximation.\n- N'invente jamais de millésime ni de prix précis. Pour price_range, donne une fourchette large et réaliste pour cette appellation/région, ou null si vraiment inconnu — JAMAIS un prix gonflé.\n- color : déduis de l'étiquette ET de l'appellation/cépage connu (ex : Chablis = blanc, Margaux = rouge). Ne confonds pas un blanc et un rouge.\n- region : la vraie région d'origine (ex : Cahors = Sud-Ouest, pas Bordeaux). Ne confonds pas les régions proches.\n- Reste factuel et concis.` },
        { type: 'image_url', image_url: { url: `data:image/jpeg;base64,${photoBase64}`, detail: 'high' } },
      ]
    : `Tu es un sommelier expert. L'utilisateur cherche le vin : « ${name.trim()} ».${hintLine}\nSi ce vin n'existe pas ou est introuvable, réponds UNIQUEMENT {"unknown":true}.\nSinon réponds UNIQUEMENT en JSON avec cette structure : {"display_name":"Nom complet EXACT tel que connu (domaine + appellation + millésime si connu, sans inventer le millésime)","region":"Région / appellation","country":"Pays","color":"une valeur : rouge | blanc | rosé | bulles | autre","grapes":["cépage 1","cépage 2"],"description":"2-3 phrases en français : style, histoire, ce qui le rend unique","aromas":["arôme 1","arôme 2","arôme 3","arôme 4"],"pairings":["accord 1","accord 2","accord 3"],"serving_temp":"ex : 16-18 °C (ou null)","price_range":"ex : 15-25 € (ordre de grandeur, ou null)","aging":"ex : 5-10 ans (ou null)","fun_fact":"une anecdote amusante en une phrase (ou null)"}\nRègles importantes :\n- display_name = le nom EXACT du vin, pas une approximation.\n- N'invente jamais de millésime ni de prix précis. Pour price_range, donne une fourchette large et réaliste pour cette appellation/région, ou null si vraiment inconnu — JAMAIS un prix gonflé.\n- color : déduis UNIQUEMENT de l'appellation/cépage connu (ex : Chablis = blanc, Margaux = rouge). Si tu ne connais pas le vin, mets "autre" plutôt qu'inventer. Ne confonds pas un blanc et un rouge.\n- region : la vraie région d'origine (ex : Cahors est dans le Sud-Ouest, pas à Bordeaux). Ne confonds pas les régions proches.\n- Reste factuel et concis.`;
  const parsed = await getChatJson<any>({
    tier: 'mini',
    messages: [{
      role: 'user',
      content,
    }],
    max_tokens: 600,
    temperature: 0.1,
    response_format: { type: 'json_object' },
  });
  if (!parsed || parsed.unknown) return null;
  if (!parsed.display_name || !parsed.description) return null;
  return toFiche(parsed, null, false);
}

async function fetchWineFicheLenient(name: string, colorHint?: string | null, photoBase64?: string | null): Promise<WineFiche | null> {
  const clean = name.trim();
  const hintLine = colorHint && colorHint !== 'inconnue'
    ? `\nIndice couleur lu sur l'étiquette : ${colorHint}. Utilise cet indice pour confirmer la couleur, mais vérifie-le avec l'appellation/cépage connu.`
    : '';
  const usePhoto = !!photoBase64;
  const content: any = usePhoto
    ? [
        { type: 'text', text: `Tu es un sommelier expert. L'utilisateur a scanné cette étiquette de vin. Le nom détecté par OCR est : « ${clean} ».${hintLine}\nMême si tu ne connais pas ce domaine précis, réponds UNIQUEMENT en JSON avec cette structure en te basant sur l'étiquette et l'appellation ou le style probable : {"region":"Région / appellation la plus probable","country":"Pays le plus probable","color":"une valeur : rouge | blanc | rosé | bulles | autre","grapes":["cépage probable 1","cépage probable 2"],"description":"2-3 phrases en français : style typique de cette appellation, à quoi s'attendre","aromas":["arôme 1","arôme 2","arôme 3"],"pairings":["accord 1","accord 2","accord 3"],"serving_temp":"ex : 16-18 °C (ou null)","price_range":"ordre de grandeur (ou null)","aging":"ex : 3-5 ans (ou null)"}\nRègles : présente tout au conditionnel quand c'est déduit (« probablement », « typique de ») ; n'invente ni millésime ni prix précis. Pour color et region, base-toi sur l'étiquette et l'appellation probable — ne confonds pas les régions (ex : Cahors = Sud-Ouest, pas Bordeaux) ni les couleurs.` },
        { type: 'image_url', image_url: { url: `data:image/jpeg;base64,${photoBase64}`, detail: 'high' } },
      ]
    : `Tu es un sommelier expert. L'utilisateur a scanné ou tapé : « ${clean} » (peut-être un petit domaine peu connu).${hintLine}\nMême si tu ne connais pas ce domaine précis, réponds UNIQUEMENT en JSON avec cette structure en te basant sur l'appellation ou le style probable : {"region":"Région / appellation la plus probable","country":"Pays le plus probable","color":"une valeur : rouge | blanc | rosé | bulles | autre","grapes":["cépage probable 1","cépage probable 2"],"description":"2-3 phrases en français : style typique de cette appellation, à quoi s'attendre","aromas":["arôme 1","arôme 2","arôme 3"],"pairings":["accord 1","accord 2","accord 3"],"serving_temp":"ex : 16-18 °C (ou null)","price_range":"ordre de grandeur (ou null)","aging":"ex : 3-5 ans (ou null)"}\nRègles : présente tout au conditionnel quand c'est déduit (« probablement », « typique de ») ; n'invente ni millésime ni prix précis. Pour color et region, base-toi uniquement sur l'appellation probable — ne confonds pas les régions (ex : Cahors = Sud-Ouest, pas Bordeaux) ni les couleurs.`;
  const parsed = await getChatJson<any>({
    tier: 'mini',
    messages: [{
      role: 'user',
      content,
    }],
    max_tokens: 500,
    temperature: 0.3,
    response_format: { type: 'json_object' },
  });
  if (!parsed) return null;
  return toFiche(parsed, clean, true);
}

function toFiche(parsed: any, fallbackName: string | null, approximate: boolean): WineFiche | null {
  const display_name =
    (typeof parsed.display_name === 'string' && parsed.display_name.trim()
      ? parsed.display_name.trim()
      : fallbackName
    )?.trim();
  const description =
    typeof parsed.description === 'string' && parsed.description.trim()
      ? parsed.description.trim()
      : null;
  if (!display_name || !description) return null;
  const colorRaw = String(parsed.color ?? 'autre').toLowerCase();
  const color = (['rouge', 'blanc', 'rosé', 'rose', 'bulles'] as const).includes(colorRaw as any)
    ? (colorRaw === 'rose' ? 'rosé' : colorRaw)
    : 'autre';
  const strArray = (v: any): string[] =>
    Array.isArray(v) ? v.filter((x) => typeof x === 'string' && x.trim()).slice(0, 6) : [];
  return {
    display_name,
    region: typeof parsed.region === 'string' ? parsed.region : null,
    country: typeof parsed.country === 'string' ? parsed.country : null,
    color: color as WineFiche['color'],
    grapes: strArray(parsed.grapes),
    description: approximate
      ? `${description}\n\n(Fiche indicative d'après l'appellation — le domaine exact nous est inconnu.)`
      : description,
    aromas: strArray(parsed.aromas),
    pairings: strArray(parsed.pairings),
    serving_temp: typeof parsed.serving_temp === 'string' ? parsed.serving_temp : null,
    price_range: typeof parsed.price_range === 'string' ? parsed.price_range : null,
    aging: typeof parsed.aging === 'string' ? parsed.aging : null,
    fun_fact: typeof parsed.fun_fact === 'string' ? parsed.fun_fact : null,
  };
}

// ── Wishlist ────────────────────────────────────────────────────────────────

export async function toggleFavorite(lookupId: string, value: boolean): Promise<void> {
  const { error } = await supabase
    .from('wine_lookups')
    .update({ is_favorite: value })
    .eq('id', lookupId);
  if (error) throw error;
}

export async function listFavorites(userId: string): Promise<WineLookup[]> {
  const { data, error } = await supabase
    .from('wine_lookups')
    .select('id, wine_name, wine_data, is_favorite, created_at')
    .eq('user_id', userId)
    .eq('is_favorite', true)
    .order('created_at', { ascending: false });
  if (error) throw error;
  return ((data ?? []) as any[]).map((r) => ({
    id: r.id,
    wine_name: r.wine_name,
    wine_data: r.wine_data as WineFiche,
    is_favorite: r.is_favorite,
    created_at: r.created_at,
  }));
}

export async function deleteLookup(lookupId: string): Promise<void> {
  const { error } = await supabase.from('wine_lookups').delete().eq('id', lookupId);
  if (error) throw error;
}

/** Recherches récentes (fiche + favori), pour accès rapide. */
export async function listRecent(userId: string, limit = 5): Promise<WineLookup[]> {
  const { data, error } = await supabase
    .from('wine_lookups')
    .select('id, wine_name, wine_data, is_favorite, created_at')
    .eq('user_id', userId)
    .order('created_at', { ascending: false })
    .limit(limit);
  if (error) throw error;
  return ((data ?? []) as any[]).map((r) => ({
    id: r.id,
    wine_name: r.wine_name,
    wine_data: r.wine_data as WineFiche,
    is_favorite: r.is_favorite,
    created_at: r.created_at,
  }));
}
