import { supabase } from '@/lib/supabase';

export type PostType = 'lesson' | 'exam' | 'tasting' | 'manual' | 'streak';

export interface FeedAuthor {
  id: string;
  username: string;
  avatarUrl?: string | null;
}

export interface FeedComment {
  id: string;
  post_id: string;
  user_id: string;
  parent_id: string | null;
  body: string;
  mentioned_user_ids: string[];
  created_at: string;
  author: FeedAuthor;
}

export interface FeedPost {
  id: string;
  user_id: string;
  type: PostType;
  title: string;
  body: string | null;
  metadata: Record<string, any> | null;
  mentioned_user_ids: string[];
  created_at: string;
  author: FeedAuthor;
  comments: FeedComment[];
}

const POST_LIMIT = 30;

// ── Mentions @pseudo → user ids ─────────────────────────────────────────────
// Résout les pseudos mentionnés (amis + soi) en ids. Ne bloque jamais.

export function extractMentionUsernames(text: string): string[] {
  const found = new Set<string>();
  const re = /@([a-zA-Z0-9_]{3,20})/g;
  let m: RegExpExecArray | null;
  while ((m = re.exec(text)) !== null) found.add(m[1].toLowerCase());
  return [...found];
}

export async function resolveMentionIds(usernames: string[]): Promise<string[]> {
  if (usernames.length === 0) return [];
  try {
    const { data } = await supabase
      .from('profiles')
      .select('id, username')
      .in('username', usernames);
    return (data ?? []).map((p: any) => p.id as string);
  } catch {
    return [];
  }
}

// ── Lecture du feed (moi + amis acceptés, RLS) ───────────────────────────────

export async function fetchFeed(): Promise<FeedPost[]> {
  const { data: posts, error } = await supabase
    .from('posts')
    .select('*')
    .order('created_at', { ascending: false })
    .limit(POST_LIMIT);
  if (error) throw error;
  if (!posts || posts.length === 0) return [];

  const postIds = posts.map((p: any) => p.id as string);
  const authorIds = [...new Set(posts.map((p: any) => p.user_id as string))];

  const [{ data: profiles }, { data: comments }] = await Promise.all([
    supabase.from('profiles').select('id, username, avatar_url').in('id', authorIds),
    supabase.from('post_comments').select('*').in('post_id', postIds).order('created_at', { ascending: true }),
  ]);

  const profileMap = new Map<string, FeedAuthor>();
  (profiles ?? []).forEach((p: any) =>
    profileMap.set(p.id, { id: p.id, username: p.username ?? '...', avatarUrl: p.avatar_url ?? null })
  );

  const commentAuthorIds = [...new Set((comments ?? []).map((c: any) => c.user_id as string))];
  const missing = commentAuthorIds.filter((id) => !profileMap.has(id));
  if (missing.length > 0) {
    const { data: extra } = await supabase.from('profiles').select('id, username, avatar_url').in('id', missing);
    (extra ?? []).forEach((p: any) =>
      profileMap.set(p.id, { id: p.id, username: p.username ?? '...', avatarUrl: p.avatar_url ?? null })
    );
  }

  const commentsByPost = new Map<string, FeedComment[]>();
  (comments ?? []).forEach((c: any) => {
    const list = commentsByPost.get(c.post_id) ?? [];
    list.push({
      id: c.id,
      post_id: c.post_id,
      user_id: c.user_id,
      parent_id: c.parent_id ?? null,
      body: c.body,
      mentioned_user_ids: c.mentioned_user_ids ?? [],
      created_at: c.created_at,
      author: profileMap.get(c.user_id) ?? { id: c.user_id, username: '...' },
    });
    commentsByPost.set(c.post_id, list);
  });

  return posts.map((p: any): FeedPost => ({
    id: p.id,
    user_id: p.user_id,
    type: p.type,
    title: p.title,
    body: p.body,
    metadata: p.metadata,
    mentioned_user_ids: p.mentioned_user_ids ?? [],
    created_at: p.created_at,
    author: profileMap.get(p.user_id) ?? { id: p.user_id, username: '...' },
    comments: commentsByPost.get(p.id) ?? [],
  }));
}

// ── Publication manuelle ────────────────────────────────────────────────────

export async function publishManualPost(body: string, photoUrl?: string | null): Promise<void> {
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) throw new Error('Non connecté');
  const mentioned_user_ids = await resolveMentionIds(extractMentionUsernames(body));
  const { data: inserted, error } = await supabase.from('posts').insert({
    user_id: user.id,
    type: 'manual',
    title: 'a partagé quelque chose',
    body: body.trim(),
    metadata: photoUrl ? { photo_url: photoUrl } : null,
    mentioned_user_ids,
  }).select('id').single();
  if (error || !inserted) {
    if (error) throw error;
    throw new Error('Publication impossible.');
  }
  void notifyFriends('friend_post', {
    post_id: (inserted as any).id as string,
    title: 'a partagé quelque chose',
    preview: body.trim().slice(0, 120),
  });
  if (mentioned_user_ids.length > 0) {
    void notifyFriends('mention', {
      post_id: (inserted as any).id as string,
      user_ids: mentioned_user_ids,
      preview: body.trim().slice(0, 120),
    });
  }
}

// ── Notif aux amis (via edge, jamais bloquant) ───────────────────────────────

async function notifyFriends(action: string, payload: Record<string, unknown>) {
  try {
    const { data: { session } } = await supabase.auth.getSession();
    if (!session) return;
    await supabase.functions.invoke('notify-friends', {
      body: { action, ...payload },
    });
  } catch (_) {}
}

// ── Posts automatiques (fire-and-forget, ne jamais casser le flow) ──────────

async function insertAutoPost(post: {
  type: PostType; title: string; body?: string; metadata?: Record<string, any>;
}) {
  try {
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) return;
    const { data: inserted, error } = await supabase.from('posts').insert({
      user_id: user.id,
      type: post.type,
      title: post.title,
      body: post.body ?? null,
      metadata: post.metadata ?? null,
    }).select('id').single();
    if (error || !inserted) return;
    // Notifier les amis (sauf posts manuels silencieux ? non : tout partage notifie)
    void notifyFriends('friend_post', {
      post_id: (inserted as any).id as string,
      title: post.title,
      preview: (post.body ?? '').slice(0, 120),
    });
  } catch (_) {}
}

export function shareLessonCompleted(lessonTitle: string, lessonId: string, score: number, xp: number) {
  void insertAutoPost({
    type: 'lesson',
    title: `a terminé la leçon « ${lessonTitle} »`,
    body: `Score : ${score}/10 · +${xp} XP 🍷`,
    metadata: { lesson_id: lessonId, score, xp },
  });
}

export function shareExamPassed(courseTitle: string, courseId: string, stars: number, score: number, total: number) {
  void insertAutoPost({
    type: 'exam',
    title: `a validé l'examen « ${courseTitle} »`,
    body: `${'⭐'.repeat(stars)} · ${score}/${total} 🎓`,
    metadata: { lesson_id: courseId, stars, score, total },
  });
}

export function shareTastingFinished(
  wineName: string | null,
  courseId: string,
  opts?: { photoUrl?: string | null }
) {
  void insertAutoPost({
    type: 'tasting',
    title: wineName
      ? `a dégusté « ${wineName} »`
      : 'a terminé une dégustation',
    body: 'Voir sa dégustation dans l\'onglet Dégustations 🍷',
    metadata: {
      lesson_id: courseId,
      wine_name: wineName,
      ...(opts?.photoUrl ? { photo_url: opts.photoUrl } : {}),
    },
  });
}

export function shareStreakMilestone(days: number) {
  void insertAutoPost({
    type: 'streak',
    title: `tient sa série depuis ${days} jours !`,
    body: `🔥 ${days} jours de suite — la régularité paie !`,
    metadata: { days },
  });
  void notifyFriends('milestone', { days });
}

// ── Commentaires / réponses ─────────────────────────────────────────────────

export async function publishComment(postId: string, body: string, parentId: string | null = null): Promise<void> {
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) throw new Error('Non connecté');
  const mentioned_user_ids = await resolveMentionIds(extractMentionUsernames(body));
  const { error } = await supabase.from('post_comments').insert({
    post_id: postId,
    user_id: user.id,
    parent_id: parentId,
    body: body.trim(),
    mentioned_user_ids,
  });
  if (error) throw error;
  // Notifier les amis mentionnés (@)
  if (mentioned_user_ids.length > 0) {
    void notifyFriends('mention', {
      post_id: postId,
      user_ids: mentioned_user_ids,
      preview: body.trim().slice(0, 120),
    });
  }
  // Notifier l'auteur du post (réponse sans @ aussi)
  void notifyFriends('comment', {
    post_id: postId,
    preview: body.trim().slice(0, 120),
  });
}

export async function deletePost(postId: string): Promise<void> {
  const { error } = await supabase.from('posts').delete().eq('id', postId);
  if (error) throw error;
}

export async function deleteComment(commentId: string): Promise<void> {
  const { error } = await supabase.from('post_comments').delete().eq('id', commentId);
  if (error) throw error;
}
