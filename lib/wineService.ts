import { supabase } from '@/lib/supabase';
import { getChatJson } from '@/lib/aiService';

// ── Recherche de vins par IA (sans base de vins) ────────────────────────────
// Suggestions pendant la frappe + fiche complète mise en cache par user.
// Comptes gratuits : 1 recherche. Revoir ses lignes et favoris : illimité.

export const FREE_LOOKUPS = 1;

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

// ── Autocomplétion (5 noms réels, léger) ────────────────────────────────────

export async function suggestWines(query: string): Promise<string[]> {
  const q = query.trim();
  if (q.length < 2) return [];
  try {
    const parsed = await getChatJson<{ suggestions?: string[] }>({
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
  isPremium: boolean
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

  // Limite gratuite : 1 recherche (vérifiée avant ET après insert,
  // le 2e contrôle verrouille la course entre deux recherches simultanées)
  if (!isPremium) {
    const { count } = await supabase
      .from('wine_lookups')
      .select('id', { count: 'exact', head: true })
      .eq('user_id', userId);
    if ((count ?? 0) >= FREE_LOOKUPS) return { status: 'blocked' };
  }

  // Fiche IA (erreur de parsing → vin inexploitable, pas d'alerte brute)
  let fiche: WineFiche | null;
  try {
    fiche = await fetchWineFiche(name);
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

  // Verrou anti-course : si un 2e insert est passé entre le comptage et
  // l'insert, on supprime le surnuméraire et on bloque (comptes gratuits)
  if (!isPremium) {
    const { count: after } = await supabase
      .from('wine_lookups')
      .select('id', { count: 'exact', head: true })
      .eq('user_id', userId);
    if ((after ?? 0) > FREE_LOOKUPS) {
      await supabase.from('wine_lookups').delete().eq('id', inserted.id);
      return { status: 'blocked' };
    }
  }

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

async function fetchWineFiche(name: string): Promise<WineFiche | null> {
  const parsed = await getChatJson<any>({
    messages: [{
      role: 'user',
      content: `Tu es un sommelier expert. L'utilisateur cherche le vin : « ${name.trim()} ».\nSi ce vin n'existe pas ou est introuvable, réponds UNIQUEMENT {"unknown":true}.\nSinon réponds UNIQUEMENT en JSON avec cette structure : {"display_name":"Nom complet (domaine + appellation + millésime si connu, sinon sans millésime inventé)","region":"Région / appellation","country":"Pays","color":"une valeur : rouge | blanc | rosé | bulles | autre","grapes":["cépage 1","cépage 2"],"description":"2-3 phrases en français : style, histoire, ce qui le rend unique","aromas":["arôme 1","arôme 2","arôme 3","arôme 4"],"pairings":["accord 1","accord 2","accord 3"],"serving_temp":"ex : 16-18 °C (ou null)","price_range":"ex : 15-25 € (ordre de grandeur, ou null)","aging":"ex : 5-10 ans (ou null)","fun_fact":"une anecdote amusante en une phrase (ou null)"}\nRègles : n'invente jamais de millésime ni de prix précis ; reste factuel et concis.`,
    }],
    max_tokens: 600,
    temperature: 0.3,
    response_format: { type: 'json_object' },
  });
  if (!parsed || parsed.unknown) return null;
  if (!parsed.display_name || !parsed.description) return null;
  const colorRaw = String(parsed.color ?? 'autre').toLowerCase();
  const color = (['rouge', 'blanc', 'rosé', 'rose', 'bulles'] as const).includes(colorRaw as any)
    ? (colorRaw === 'rose' ? 'rosé' : colorRaw)
    : 'autre';
  const strArray = (v: any): string[] =>
    Array.isArray(v) ? v.filter((x) => typeof x === 'string' && x.trim()).slice(0, 6) : [];
  return {
    display_name: String(parsed.display_name),
    region: typeof parsed.region === 'string' ? parsed.region : null,
    country: typeof parsed.country === 'string' ? parsed.country : null,
    color: color as WineFiche['color'],
    grapes: strArray(parsed.grapes),
    description: String(parsed.description),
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
