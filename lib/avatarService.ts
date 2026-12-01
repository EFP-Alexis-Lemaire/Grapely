import type { User } from '@supabase/supabase-js';
import { supabase } from '@/lib/supabase';

/**
 * Avatar fourni par le provider OAuth tel qu'il est stocké dans Supabase
 * Auth (Google, et Apple si une URL est présente dans les métadonnées).
 * Si aucune URL n'existe, on retombe sur les initiales.
 */
export function getProviderAvatarUrl(user: User | null | undefined): string | null {
  const candidates: unknown[] = [];

  const keys = ['avatar_url', 'picture', 'image', 'photo_url', 'photo'] as const;

  const meta = user?.user_metadata as Record<string, unknown> | undefined;
  if (meta) for (const key of keys) candidates.push(meta[key]);

  const identities = (user as any)?.identities as
    | Array<{ identity_data?: Record<string, unknown> }>
    | undefined;
  for (const identity of identities ?? []) {
    const data = identity?.identity_data;
    if (data) for (const key of keys) candidates.push(data[key]);
  }

  for (const value of candidates) {
    if (typeof value === 'string' && /^https?:\/\//.test(value)) return value;
  }
  return null;
}

/**
 * Renseigne `profiles.avatar_url` avec l'avatar du provider uniquement si
 * l'utilisateur n'a pas déjà choisi sa propre photo.
 * On copie dans profiles pour que les amis le voient aussi (lire auth.users
 * n'est pas autorisé côté client).
 */
export async function syncProviderAvatar(
  userId: string,
  user: User | null | undefined,
  currentAvatarUrl?: string | null,
): Promise<string | undefined> {
  if (currentAvatarUrl) return currentAvatarUrl;
  const url = getProviderAvatarUrl(user);
  if (!url) return undefined;

  try {
    await supabase.from('profiles').update({ avatar_url: url }).eq('id', userId);
  } catch (_) {
    // On affiche quand même l'avatar du provider même si l'écriture échoue.
  }
  return url;
}
