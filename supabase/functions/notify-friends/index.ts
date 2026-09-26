// ============================================================
// Grapely — notify-friends : notifs sociales vérifiées serveur
// Un utilisateur authentifié notifie SES AMIS (jamais d'autres) :
// - friend_post : nouveau post sur le mur (achievement ou manuel)
// - mention     : @mention dans un post / commentaire
// - milestone   : palier de série (5/10/100/1000 j)
// Seuls les amis acceptés avec la préférence activée et un
// push_token sont notifiés (via Expo Push API, sans clé serveur).
// ============================================================
import { serve } from 'https://deno.land/std@0.177.0/http/server.ts';
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2';

const SUPABASE_URL = Deno.env.get('SUPABASE_URL') ?? '';
const SERVICE_KEY = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') ?? '';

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

async function requireUserId(req: Request): Promise<string> {
  const authorization = req.headers.get('authorization') ?? '';
  if (!authorization.startsWith('Bearer ')) throw new Error('Missing bearer token');
  const anonKey = Deno.env.get('SUPABASE_ANON_KEY') ?? '';
  const resp = await fetch(`${SUPABASE_URL}/auth/v1/user`, {
    headers: { Authorization: authorization, apikey: anonKey },
  });
  if (!resp.ok) throw new Error('Invalid user token');
  const user = await resp.json();
  return user.id as string;
}

async function friendIds(admin: any, me: string): Promise<string[]> {
  const { data, error } = await admin
    .from('friendships')
    .select('requester_id, addressee_id')
    .eq('status', 'accepted')
    .or(`requester_id.eq.${me},addressee_id.eq.${me}`);
  if (error) throw error;
  return (data ?? []).map((r: any) =>
    r.requester_id === me ? r.addressee_id : r.requester_id
  );
}

async function pushTargets(
  admin: any,
  userIds: string[],
  prefKey: string
): Promise<{ push_token: string; username: string }[]> {
  if (userIds.length === 0) return [];
  const { data, error } = await admin
    .from('profiles')
    .select('push_token, username, notif_prefs')
    .in('id', userIds)
    .not('push_token', 'is', null);
  if (error) throw error;
  return (data ?? [])
    .filter((p: any) => p.push_token && (p.notif_prefs?.[prefKey] ?? true))
    .map((p: any) => ({ push_token: p.push_token, username: p.username ?? '' }));
}

async function sendExpoPush(
  messages: { to: string; title: string; body: string; data?: Record<string, unknown> }[]
): Promise<number> {
  let sent = 0;
  for (let i = 0; i < messages.length; i += 100) {
    const chunk = messages.slice(i, i + 100).map((m) => ({
      ...m,
      sound: 'default' as const,
    }));
    try {
      const resp = await fetch('https://exp.host/--/api/v2/push/send', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(chunk),
      });
      if (resp.ok) sent += chunk.length;
    } catch (_) {}
  }
  return sent;
}

serve(async (req) => {
  if (req.method === 'OPTIONS') return new Response('ok', { headers: corsHeaders });

  try {
    const me = await requireUserId(req);
    const admin = createClient(SUPABASE_URL, SERVICE_KEY);
    const body = await req.json();
    const action = body.action as string;

    const { data: meRow } = await admin
      .from('profiles')
      .select('username')
      .eq('id', me)
      .maybeSingle();
    const myName = meRow?.username ?? 'Un ami';

    if (action === 'friend_post') {
      const title = String(body.title ?? 'a partagé quelque chose');
      const postId = typeof body.post_id === 'string' ? body.post_id : undefined;
      const friends = await friendIds(admin, me);
      const targets = await pushTargets(admin, friends, 'friend_post');
      const sent = await sendExpoPush(
        targets.map((t) => ({
          to: t.push_token,
          title: `@${myName} ${title}`,
          body: String(body.preview ?? '').slice(0, 120) || 'Voir son post dans Grapely 🍷',
          data: { kind: 'friend_post', author_id: me, ...(postId ? { post_id: postId } : {}) },
        }))
      );
      return json({ sent });
    }

    if (action === 'mention') {
      const ids = Array.isArray(body.user_ids) ? body.user_ids.filter((x: any) => typeof x === 'string') : [];
      const postId = typeof body.post_id === 'string' ? body.post_id : undefined;
      const friends = new Set(await friendIds(admin, me));
      // Anti-spam : on ne notifie que les amis mentionnés
      const targets = await pushTargets(
        admin,
        ids.filter((id: string) => id !== me && friends.has(id)),
        'mention'
      );
      const sent = await sendExpoPush(
        targets.map((t) => ({
          to: t.push_token,
          title: `@${myName} t\u2019a mentionné`,
          body: String(body.preview ?? '').slice(0, 120) || 'Voir dans Grapely 🍷',
          data: { kind: 'mention', author_id: me, ...(postId ? { post_id: postId } : {}) },
        }))
      );
      return json({ sent });
    }

    if (action === 'comment') {
      // Quelqu'un a commenté : on prévient l'auteur du post (jamais soi-même)
      const postId = typeof body.post_id === 'string' ? body.post_id : undefined;
      if (!postId) return json({ error: 'post_id requis' }, 400);
      const { data: post } = await admin
        .from('posts')
        .select('user_id')
        .eq('id', postId)
        .maybeSingle();
      const authorId = post?.user_id as string | undefined;
      if (!authorId || authorId === me) return json({ sent: 0 });
      const friends = new Set(await friendIds(admin, me));
      if (!friends.has(authorId)) return json({ sent: 0 });
      const targets = await pushTargets(admin, [authorId], 'comment');
      const sent = await sendExpoPush(
        targets.map((t) => ({
          to: t.push_token,
          title: `@${myName} a répondu à ton post`,
          body: String(body.preview ?? '').slice(0, 120) || 'Voir dans Grapely 🍷',
          data: { kind: 'comment', author_id: me, post_id: postId },
        }))
      );
      return json({ sent });
    }

    if (action === 'milestone') {
      const days = Number(body.days) || 0;
      const friends = await friendIds(admin, me);
      const targets = await pushTargets(admin, friends, 'friend_milestone');
      const sent = await sendExpoPush(
        targets.map((t) => ({
          to: t.push_token,
          title: `@${myName} tient sa série depuis ${days} jours !`,
          body: '🔥 La régularité paie — à toi de jouer !',
          data: { kind: 'friend_milestone', author_id: me },
        }))
      );
      return json({ sent });
    }

    return json({ error: `Unknown action: ${action}` }, 400);
  } catch (err) {
    console.error('notify-friends error:', err instanceof Error ? err.message : String(err));
    return json({ error: 'Service indisponible.' }, 500);
  }
});
