import { supabase } from '@/lib/supabase';

// ── Upload photo sécurisé ───────────────────────────────────────────────────
// Bucket 'tasting-photos' (public en lecture, écriture limitée à son dossier
// par RLS : auth.uid() = dossier). Garde-fous côté client :
// - base64 requis, taille max ~4 Mo (binaire estimé)
// - JPEG uniquement, nom généré (pas de nom fourni par l'utilisateur)
// - chemin forcé sous l'uid (aucune écriture hors de son dossier)

const MAX_BYTES = 4 * 1024 * 1024;

export async function uploadPhoto(opts: {
  base64: string | null | undefined;
  userId: string;
  prefix: string;
}): Promise<string> {
  const { base64, userId, prefix } = opts;
  if (!base64) throw new Error('Image vide.');
  if (!userId || userId.includes('/') || userId.includes('.')) {
    throw new Error('Utilisateur invalide.');
  }

  // Taille estimée du binaire (base64 ≈ 4/3 du binaire)
  const estimatedBytes = Math.floor((base64.length * 3) / 4);
  if (estimatedBytes > MAX_BYTES) {
    throw new Error('Photo trop lourde (max 4 Mo).');
  }

  const cleanPrefix = prefix.replace(/[^a-z_]/g, '').slice(0, 20) || 'photo';
  const path = `${userId}/${cleanPrefix}_${Date.now()}.jpg`;

  const binary = atob(base64);
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i++) bytes[i] = binary.charCodeAt(i);

  const { error } = await supabase.storage
    .from('tasting-photos')
    .upload(path, bytes, { upsert: false, contentType: 'image/jpeg' });
  if (error) throw error;

  const { data: { publicUrl } } = supabase.storage
    .from('tasting-photos')
    .getPublicUrl(path);
  return publicUrl;
}
