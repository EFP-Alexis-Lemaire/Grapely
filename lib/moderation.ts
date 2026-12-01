import { supabase } from '@/lib/supabase';

// ── Modération : pseudos + contenus ─────────────────────────────────────────
// Couche 1 (locale, instantanée) : blocklist pseudos avec normalisation
// (accents, leetspeak, séparateurs). Couche 2 (serveur) : OpenAI
// omni-moderation via l'edge `moderate-text` avant publication.

// ── Blocklist pseudos (FR/EN) ───────────────────────────────────────────────
// Termes entiers ou racines ; la comparaison se fait sur tokens + chaîne
// compactée (attrape "c.o.n.n.a.r.d"). Volontairement sans insultes
// ciblées protégées listées exhaustivement : racines + modération IA
// et signalements couvrent le reste.

const BLOCKED_ROOTS = [
  // FR vulgaire / haineux
  'putain', 'putin', 'pute', 'putes', 'connard', 'connasse', 'conard',
  'salope', 'salaud', 'encule', 'nique', 'niquer', 'bite', 'couille',
  'merde', 'chier', 'chiotte', 'foutre', 'branle', 'sperme', 'cul',
  'pd', 'pede', 'tapette', 'tarlouze', 'gouine', 'travelo',
  'negre', 'nègre', 'bougnoule', 'raton', 'youpin', 'boche',
  'salejuif', 'sale arabe', 'mort aux', 'creve', 'suicide',
  'nazi', 'hitler', 'daesh', 'terroriste',
  'porno', 'porn', 'xxx', 'sexe', 'sex', 'baise', 'baiser',
  'viagra', 'casino', 'cryptoxx',
  // EN
  'fuck', 'shit', 'bitch', 'whore', 'slut', 'dick', 'pussy',
  'asshole', 'bastard', 'cunt', 'fag', 'faggot', 'nigga', 'nigger',
  'retard', 'kys', 'kill yourself',
  // Admin / usurpation
  'admin', 'rovinna', 'moderateur', 'moderator', 'support', 'officiel',
];

const LEET: Record<string, string> = {
  '0': 'o', '1': 'l', '3': 'e', '4': 'a', '5': 's',
  '6': 'g', '7': 't', '8': 'b', '9': 'g', '@': 'a',
  '$': 's', '+': 't', '(': 'c',
};

export function normalizeForMod(text: string): string {
  return text
    .toLowerCase()
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .split('')
    .map((ch) => LEET[ch] ?? ch)
    .join('');
}

/** True si le pseudo passe le filtre. False = à refuser avec message générique. */
export function isUsernameAllowed(username: string): boolean {
  const norm = normalizeForMod(username);
  const tokens = norm.split(/[^a-z0-9]+/).filter(Boolean);
  const collapsed = tokens.join('');
  for (const root of BLOCKED_ROOTS) {
    const r = normalizeForMod(root).replace(/[^a-z0-9]/g, '');
    if (!r) continue;
    // Tokens : inclusion pour racines longues, égalité stricte pour courtes
    if (r.length >= 5) {
      if (tokens.some((t) => t.includes(r))) return false;
      // Obfuscation par séparateurs ("c.o.n.n.a.r.d")
      if (r.length >= 6 && collapsed.includes(r)) return false;
    } else {
      if (tokens.some((t) => t === r)) return false;
    }
  }
  return true;
}

// ── Modération IA serveur (avant publication) ───────────────────────────────

export interface ModVerdict {
  allowed: boolean;
  categories: string[];
}

/** Interroge l'edge moderate-text. Fail-open : en cas d'erreur, on laisse passer. */
export async function moderateText(text: string): Promise<ModVerdict> {
  try {
    const { data, error } = await supabase.functions.invoke('moderate-text', {
      body: { text: text.slice(0, 2000) },
    });
    if (error) return { allowed: true, categories: [] };
    if (data?.flagged) {
      const cats = Object.entries(data.categories ?? {})
        .filter(([, v]) => v === true)
        .map(([k]) => k);
      return { allowed: false, categories: cats };
    }
    return { allowed: true, categories: [] };
  } catch (_) {
    return { allowed: true, categories: [] };
  }
}

// ── Signalements ────────────────────────────────────────────────────────────

export type ReportTarget = 'post' | 'comment' | 'profile';
export type ReportReason =
  | 'spam'
  | 'hate'
  | 'sexual'
  | 'offtopic'
  | 'shocking_pseudo'
  | 'other';

export const REPORT_REASONS: { id: ReportReason; label: string }[] = [
  { id: 'spam', label: 'Spam / flood' },
  { id: 'hate', label: 'Haine / harcèlement' },
  { id: 'sexual', label: 'Contenu sexuel' },
  { id: 'offtopic', label: 'Hors sujet (pas de vin)' },
  { id: 'shocking_pseudo', label: 'Pseudo choquant' },
  { id: 'other', label: 'Autre' },
];

export async function reportContent(
  targetType: ReportTarget,
  targetId: string,
  reason: ReportReason
): Promise<{ hidden: boolean }> {
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) throw new Error('Non connecté');
  const { data, error } = await supabase.rpc('report_content', {
    p_reporter: user.id,
    p_target_type: targetType,
    p_target_id: targetId,
    p_reason: reason,
  });
  if (error) throw error;
  // Notifie l'admin par email (fire-and-forget, no-op si pas de clé Resend)
  void supabase.functions.invoke('notify-admin-report', {
    body: {
      target_type: targetType,
      target_id: targetId,
      reason,
      reporter_id: user.id,
    },
  }).catch(() => {});
  return { hidden: data === true };
}
