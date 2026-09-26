import { useState } from 'react';
import {
  ActivityIndicator, Alert, Pressable, Share, StyleSheet, Text, TextInput, View,
} from 'react-native';
import { Image } from 'expo-image';
import { Fonts } from '@/constants/fonts';
import { LESSONS } from '@/data/lessons';
import MentionText from '@/components/social/MentionText';
import {
  deleteComment, deletePost, publishComment,
  type FeedComment, type FeedPost,
} from '@/lib/feedService';

// ── Carte post du feed ──────────────────────────────────────────────────────

interface Props {
  post: FeedPost;
  myId: string;
  onChanged: () => void;
  highlighted?: boolean;
  startExpanded?: boolean;
}

const TYPE_META: Record<string, { emoji: string; label: string }> = {
  lesson: { emoji: '📖', label: 'Leçon' },
  exam: { emoji: '🎓', label: 'Examen' },
  tasting: { emoji: '🍷', label: 'Dégustation' },
  manual: { emoji: '💬', label: 'Post' },
  streak: { emoji: '🔥', label: 'Série' },
};

function timeAgo(iso: string): string {
  const diff = Date.now() - new Date(iso).getTime();
  const min = Math.floor(diff / 60000);
  if (min < 1) return "à l'instant";
  if (min < 60) return `il y a ${min} min`;
  const h = Math.floor(min / 60);
  if (h < 24) return `il y a ${h} h`;
  const d = Math.floor(h / 24);
  if (d < 7) return `il y a ${d} j`;
  return new Date(iso).toLocaleDateString('fr-FR', { day: 'numeric', month: 'short' });
}

function AuthorDot({ username, avatarUrl, size = 40 }: { username: string; avatarUrl?: string | null; size?: number }) {
  if (avatarUrl) {
    return (
      <Image
        source={{ uri: avatarUrl }}
        style={{ width: size, height: size, borderRadius: size / 2, backgroundColor: '#E8D5DB' }}
        contentFit="cover"
      />
    );
  }
  return (
    <View style={[S.dot, { width: size, height: size, borderRadius: size / 2 }]}>
      <Text style={[S.dotText, { fontSize: size * 0.36 }]}>
        {(username?.slice(0, 1) ?? '?').toUpperCase()}
      </Text>
    </View>
  );
}

export default function FeedPostCard({ post, myId, onChanged, highlighted = false, startExpanded = false }: Props) {
  const [showComments, setShowComments] = useState(startExpanded);
  const [replyText, setReplyText] = useState('');
  const [replyTo, setReplyTo] = useState<FeedComment | null>(null);
  const [sending, setSending] = useState(false);

  const lessonId = post.metadata?.lesson_id as string | undefined;
  const lesson = lessonId ? LESSONS.find((l) => l.id === lessonId) : undefined;
  const typeMeta = TYPE_META[post.type] ?? TYPE_META.manual;

  const topLevel = post.comments.filter((c) => !c.parent_id);
  const repliesOf = (id: string) => post.comments.filter((c) => c.parent_id === id);

  function startReply(comment: FeedComment | null) {
    setShowComments(true);
    setReplyTo(comment);
    setReplyText(comment ? `@${comment.author.username} ` : '');
  }

  async function handleSend() {
    if (!replyText.trim() || sending) return;
    setSending(true);
    try {
      await publishComment(post.id, replyText, replyTo?.id ?? null);
      setReplyText('');
      setReplyTo(null);
      onChanged();
    } catch (err: any) {
      Alert.alert('Erreur', err?.message ?? "Impossible d'envoyer.");
    } finally {
      setSending(false);
    }
  }

  async function handleShare() {
    const lines = [
      `🍷 @${post.author.username} ${post.title} — sur Grapely`,
    ];
    if (post.body) lines.push(post.body);
    if (lesson && post.type !== 'manual') lines.push(`Leçon : ${lesson.title}`);
    if (post.comments.length > 0) {
      lines.push(`💬 ${post.comments.length} commentaire${post.comments.length > 1 ? 's' : ''}`);
    }
    lines.push(`Découvre le vin avec Grapely 🍇`);
    try {
      const photoUrl =
        typeof post.metadata?.photo_url === 'string' && post.metadata.photo_url.length > 0
          ? (post.metadata.photo_url as string)
          : undefined;
      await Share.share({
        message: lines.join('\n'),
        title: `Post Grapely — @${post.author.username}`,
        ...(photoUrl ? { url: photoUrl } : {}),
      });
    } catch (_) {}
  }

  function handleDeletePost() {
    Alert.alert('Supprimer', 'Supprimer cette publication ?', [
      { text: 'Annuler', style: 'cancel' },
      { text: 'Supprimer', style: 'destructive', onPress: async () => {
        try { await deletePost(post.id); onChanged(); }
        catch { Alert.alert('Erreur', 'Impossible de supprimer.'); }
      }},
    ]);
  }

  function handleDeleteComment(id: string) {
    Alert.alert('Supprimer', 'Supprimer ce commentaire ?', [
      { text: 'Annuler', style: 'cancel' },
      { text: 'Supprimer', style: 'destructive', onPress: async () => {
        try { await deleteComment(id); onChanged(); }
        catch { Alert.alert('Erreur', 'Impossible de supprimer.'); }
      }},
    ]);
  }

  return (
    <View style={[S.card, highlighted && S.cardHighlighted]}>
      {/* ── Header ── */}
      <View style={S.header}>
        <AuthorDot username={post.author.username} avatarUrl={post.author.avatarUrl} />
        <View style={{ flex: 1 }}>
          <Text style={S.username}>@{post.author.username}</Text>
          <Text style={S.time}>{timeAgo(post.created_at)}</Text>
        </View>
        {post.type !== 'manual' && (
          <View style={[S.typePill, lesson && { backgroundColor: lesson.colorLight, borderColor: lesson.color }]}>
            <Text style={S.typePillText}>{typeMeta.emoji} {typeMeta.label}</Text>
          </View>
        )}
        {post.user_id === myId && (
          <Pressable onPress={handleDeletePost} hitSlop={8}>
            <Text style={S.deleteBtn}>✕</Text>
          </Pressable>
        )}
      </View>

      {/* ── Contenu ── */}
      <Text style={S.title}>
        {post.type === 'manual' ? null : `${post.author.username} `}
        {post.title}
      </Text>
      {!!post.body && <MentionText text={post.body} style={S.body} />}
      {typeof post.metadata?.photo_url === 'string' && post.metadata.photo_url.length > 0 && (
        <Image
          source={{ uri: post.metadata.photo_url as string }}
          style={S.postPhoto}
          contentFit="cover"
        />
      )}
      {lesson && post.type !== 'manual' && (
        <View style={[S.lessonTag, { borderColor: lesson.color }]}>
          <Text style={S.lessonTagEmoji}>{lesson.emoji}</Text>
          <Text style={S.lessonTagText}>{lesson.title}</Text>
        </View>
      )}

      {/* ── Actions ── */}
      <View style={S.actions}>
        <Pressable onPress={() => setShowComments((v) => !v)} style={S.actionBtn}>
          <Text style={S.actionText}>
            💬 {post.comments.length > 0 ? `${post.comments.length} commentaire${post.comments.length > 1 ? 's' : ''}` : 'Commenter'}
          </Text>
        </Pressable>
        {!showComments && (
          <Pressable onPress={() => startReply(null)} style={S.actionBtn}>
            <Text style={S.actionText}>Répondre</Text>
          </Pressable>
        )}
        <Pressable onPress={handleShare} style={S.actionBtn}>
          <Text style={S.actionText}>Partager</Text>
        </Pressable>
      </View>

      {/* ── Commentaires ── */}
      {showComments && (
        <View style={S.comments}>
          {topLevel.map((c) => (
            <View key={c.id}>
              <View style={S.commentRow}>
                <AuthorDot username={c.author.username} avatarUrl={c.author.avatarUrl} size={28} />
                <View style={S.commentBubble}>
                  <Text style={S.commentAuthor}>@{c.author.username}</Text>
                  <MentionText text={c.body} style={S.commentBody} />
                </View>
                {c.user_id === myId && (
                  <Pressable onPress={() => handleDeleteComment(c.id)} hitSlop={8}>
                    <Text style={S.deleteBtn}>✕</Text>
                  </Pressable>
                )}
              </View>
              <Pressable onPress={() => startReply(c)} style={S.replyLink}>
                <Text style={S.replyLinkText}>Répondre</Text>
              </Pressable>
              {repliesOf(c.id).map((r) => (
                <View key={r.id} style={S.replyRow}>
                  <AuthorDot username={r.author.username} avatarUrl={r.author.avatarUrl} size={24} />
                  <View style={S.commentBubble}>
                    <Text style={S.commentAuthor}>@{r.author.username}</Text>
                    <MentionText text={r.body} style={S.commentBody} />
                  </View>
                  {r.user_id === myId && (
                    <Pressable onPress={() => handleDeleteComment(r.id)} hitSlop={8}>
                      <Text style={S.deleteBtn}>✕</Text>
                    </Pressable>
                  )}
                </View>
              ))}
            </View>
          ))}

          {/* ── Répondre ── */}
          {replyTo && (
            <View style={S.replyToBar}>
              <Text style={S.replyToText}>En réponse à @{replyTo.author.username}</Text>
              <Pressable onPress={() => { setReplyTo(null); setReplyText(''); }}>
                <Text style={S.deleteBtn}>✕</Text>
              </Pressable>
            </View>
          )}
          <View style={S.replyBox}>
            <TextInput
              style={S.replyInput}
              placeholder="Écris un commentaire... (@ pour mentionner)"
              placeholderTextColor="#9E8A8F"
              value={replyText}
              onChangeText={setReplyText}
              multiline
              maxLength={300}
            />
            <Pressable
              style={[S.sendBtn, (!replyText.trim() || sending) && S.sendBtnDisabled]}
              onPress={handleSend}
              disabled={!replyText.trim() || sending}
            >
              {sending
                ? <ActivityIndicator color="#fff" size="small" />
                : <Text style={S.sendBtnText}>→</Text>}
            </Pressable>
          </View>
        </View>
      )}
    </View>
  );
}

const S = StyleSheet.create({
  card: {
    backgroundColor: '#fff', borderRadius: 16, borderWidth: 1,
    borderColor: '#E8D5DB', padding: 14, gap: 8,
  },
  cardHighlighted: {
    borderColor: '#8B0030', borderWidth: 2,
    shadowColor: '#8B0030', shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.15, shadowRadius: 8, elevation: 3,
  },
  header: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  dot: { backgroundColor: '#8B0030', alignItems: 'center', justifyContent: 'center' },
  dotText: { fontFamily: Fonts.bodyBold, color: '#fff' },
  username: { fontFamily: Fonts.bodyBold, fontSize: 13, color: '#1A0008' },
  time: { fontFamily: Fonts.body, fontSize: 11, color: '#9E8A8F' },
  typePill: {
    borderRadius: 20, borderWidth: 1, borderColor: '#E8D5DB',
    backgroundColor: '#FBF7F4', paddingHorizontal: 9, paddingVertical: 4,
  },
  typePillText: { fontFamily: Fonts.bodySemi, fontSize: 11, color: '#1A0008' },
  deleteBtn: { fontFamily: Fonts.body, fontSize: 12, color: '#9E8A8F', padding: 4 },
  title: { fontFamily: Fonts.bodySemi, fontSize: 14, color: '#1A0008', lineHeight: 20 },
  body: { fontFamily: Fonts.body, fontSize: 13, color: '#1A0008', lineHeight: 19 },
  postPhoto: { width: '100%', height: 200, borderRadius: 12, backgroundColor: '#F0E4E8' },
  lessonTag: {
    flexDirection: 'row', alignItems: 'center', gap: 8, alignSelf: 'flex-start',
    borderWidth: 1, borderRadius: 12, paddingHorizontal: 10, paddingVertical: 6,
    backgroundColor: '#FBF7F4',
  },
  lessonTagEmoji: { fontSize: 16 },
  lessonTagText: { fontFamily: Fonts.bodySemi, fontSize: 12, color: '#1A0008' },
  actions: { flexDirection: 'row', gap: 4, borderTopWidth: 1, borderTopColor: '#F0E4E8', paddingTop: 8 },
  actionBtn: { paddingVertical: 4, paddingRight: 12 },
  actionText: { fontFamily: Fonts.bodySemi, fontSize: 12, color: '#8B0030' },
  comments: { gap: 8, borderTopWidth: 1, borderTopColor: '#F0E4E8', paddingTop: 10 },
  commentRow: { flexDirection: 'row', alignItems: 'flex-start', gap: 8 },
  commentBubble: {
    flex: 1, backgroundColor: '#FBF7F4', borderRadius: 12,
    paddingHorizontal: 10, paddingVertical: 7, gap: 1,
  },
  commentAuthor: { fontFamily: Fonts.bodyBold, fontSize: 11, color: '#8B0030' },
  commentBody: { fontFamily: Fonts.body, fontSize: 13, color: '#1A0008', lineHeight: 18 },
  replyLink: { marginLeft: 36, paddingVertical: 2 },
  replyLinkText: { fontFamily: Fonts.bodySemi, fontSize: 11, color: '#9E8A8F' },
  replyRow: { flexDirection: 'row', alignItems: 'flex-start', gap: 8, marginLeft: 28 },
  replyToBar: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between',
    backgroundColor: 'rgba(139,0,48,0.07)', borderRadius: 8, paddingHorizontal: 10, paddingVertical: 6,
  },
  replyToText: { fontFamily: Fonts.bodySemi, fontSize: 11, color: '#8B0030' },
  replyBox: { flexDirection: 'row', alignItems: 'flex-end', gap: 8 },
  replyInput: {
    flex: 1, backgroundColor: '#FBF7F4', borderWidth: 1, borderColor: '#E8D5DB',
    borderRadius: 12, paddingHorizontal: 12, paddingVertical: 9,
    fontFamily: Fonts.body, fontSize: 13, color: '#1A0008', maxHeight: 100,
  },
  sendBtn: {
    backgroundColor: '#8B0030', width: 36, height: 36, borderRadius: 18,
    alignItems: 'center', justifyContent: 'center',
  },
  sendBtnDisabled: { opacity: 0.4 },
  sendBtnText: { fontFamily: Fonts.bodyBold, fontSize: 16, color: '#fff' },
});
