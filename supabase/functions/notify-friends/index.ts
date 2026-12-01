// ============================================================
// Rovinna — notify-friends : notifs sociales vérifiées serveur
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
  // Exclure soi-même (cas d'auto-amitié corrompue) pour ne jamais se notifier.
  return (data ?? [])
    .map((r: any) => (r.requester_id === me ? r.addressee_id : r.requester_id))
    .filter((id: string) => id !== me);
}

async function pushTargets(
  admin: any,
  userIds: string[],
  prefKey: string
): Promise<{ push_token: string; username: string }[]> {
  if (userIds.length === 0) return [];
  const [{ data: profs }, { data: toks }] = await Promise.all([
    admin.from('profiles').select('id, username, notif_prefs').in('id', userIds),
    admin.from('push_tokens').select('user_id, token').in('user_id', userIds),
  ]);
  const byId = new Map((profs ?? []).map((p: any) => [p.id, p]));
  const out: { push_token: string; username: string }[] = [];
  for (const t of toks ?? []) {
    const p = byId.get(t.user_id);
    if (!p) continue;
    if (p.notif_prefs?.[prefKey] ?? true) {
      out.push({ push_token: t.token, username: p.username ?? '' });
    }
  }
  return out;
}

// Personnes à exclure : bloquées par moi OU m'ayant bloqué (dans les 2 sens,
// plus aucune notif croisée).
async function blockedPairIds(admin: any, me: string): Promise<Set<string>> {
  const [{ data: byMe }, { data: ofMe }] = await Promise.all([
    admin.from('blocks').select('blocked_id').eq('blocker_id', me),
    admin.from('blocks').select('blocker_id').eq('blocked_id', me),
  ]);
  const set = new Set<string>();
  (byMe ?? []).forEach((r: any) => set.add(r.blocked_id as string));
  (ofMe ?? []).forEach((r: any) => set.add(r.blocker_id as string));
  return set;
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
    const excluded = await blockedPairIds(admin, me);

    if (action === 'friend_post') {
      const title = String(body.title ?? 'a partagé quelque chose');
      const postId = typeof body.post_id === 'string' ? body.post_id : undefined;
      const friends = (await friendIds(admin, me)).filter((id) => id !== me && !excluded.has(id));
      const targets = await pushTargets(admin, friends, 'friend_post');
      const sent = await sendExpoPush(
        targets.map((t) => ({
          to: t.push_token,
          title: `@${myName} ${title}`,
          body: String(body.preview ?? '').slice(0, 120) || 'Voir son post dans Rovinna 🍷',
          data: { kind: 'friend_post', author_id: me, ...(postId ? { post_id: postId } : {}) },
        }))
      );
      return json({ sent });
    }

    if (action === 'mention') {
      const ids = Array.isArray(body.user_ids) ? body.user_ids.filter((x: any) => typeof x === 'string') : [];
      const postId = typeof body.post_id === 'string' ? body.post_id : undefined;
      const friends = new Set(await friendIds(admin, me));
      // Anti-spam : on ne notifie que les amis mentionnés (hors blocages)
      const targets = await pushTargets(
        admin,
        ids.filter((id: string) => id !== me && friends.has(id) && !excluded.has(id)),
        'mention'
      );
      const sent = await sendExpoPush(
        targets.map((t) => ({
          to: t.push_token,
          title: `@${myName} t\u2019a mentionné`,
          body: String(body.preview ?? '').slice(0, 120) || 'Voir dans Rovinna 🍷',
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
      if (excluded.has(authorId)) return json({ sent: 0 });
      const friends = new Set(await friendIds(admin, me));
      if (!friends.has(authorId)) return json({ sent: 0 });
      const targets = await pushTargets(admin, [authorId], 'comment');
      const sent = await sendExpoPush(
        targets.map((t) => ({
          to: t.push_token,
          title: `@${myName} a répondu à ton post`,
          body: String(body.preview ?? '').slice(0, 120) || 'Voir dans Rovinna 🍷',
          data: { kind: 'comment', author_id: me, post_id: postId },
        }))
      );
      return json({ sent });
    }

    if (action === 'friend_request') {
      const toUserId = typeof body.to_user_id === 'string' ? body.to_user_id : undefined;
      if (!toUserId || toUserId === me) return json({ sent: 0 });
      if (excluded.has(toUserId)) return json({ sent: 0 });
      const targets = await pushTargets(admin, [toUserId], 'friend_request');
      const sent = await sendExpoPush(
        targets.map((t) => ({
          to: t.push_token,
          title: `@${myName} veut être ton ami`,
          body: 'Accepte sa demande dans Rovinna 🍷',
          data: { kind: 'friend_request', author_id: me },
        }))
      );
      return json({ sent });
    }

    if (action === 'friend_accepted') {
      const toUserId = typeof body.to_user_id === 'string' ? body.to_user_id : undefined;
      if (!toUserId || toUserId === me) return json({ sent: 0 });
      if (excluded.has(toUserId)) return json({ sent: 0 });
      const targets = await pushTargets(admin, [toUserId], 'friend_accepted');
      const sent = await sendExpoPush(
        targets.map((t) => ({
          to: t.push_token,
          title: `@${myName} a accepté ta demande`,
          body: 'Vous êtes maintenant amis sur Rovinna 🍷',
          data: { kind: 'friend_accepted', author_id: me },
        }))
      );
      return json({ sent });
    }

    if (action === 'milestone') {
      const days = Number(body.days) || 0;
      const friends = (await friendIds(admin, me)).filter((id) => id !== me && !excluded.has(id));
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
