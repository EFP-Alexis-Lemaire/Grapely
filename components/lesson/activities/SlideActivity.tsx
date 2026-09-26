import { useRef, useEffect } from 'react';
import { Animated, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import type { SlideActivity } from '@/data/courseTypes';
import { Fonts } from '@/constants/fonts';

interface Props {
  activity: SlideActivity;
  color: string;
  onComplete: () => void;
}

export default function SlideActivityView({ activity, color, onComplete }: Props) {
  const fadeAnim = useRef(new Animated.Value(0)).current;
  const slideAnim = useRef(new Animated.Value(30)).current;

  useEffect(() => {
    Animated.parallel([
      Animated.timing(fadeAnim, { toValue: 1, duration: 380, useNativeDriver: true }),
      Animated.timing(slideAnim, { toValue: 0, duration: 380, useNativeDriver: true }),
    ]).start();
  }, [activity.id]);

  return (
    <Animated.View style={[styles.container, { opacity: fadeAnim, transform: [{ translateY: slideAnim }] }]}>
      <ScrollView contentContainerStyle={styles.scroll} showsVerticalScrollIndicator={false}>
        {/* Emoji hero */}
        <View style={[styles.emojiWrap, { backgroundColor: color + '18' }]}>
          <Text style={styles.emoji}>{activity.emoji}</Text>
        </View>

        <Text style={styles.title}>{activity.title}</Text>

        <Text style={styles.body}>{activity.body}</Text>

        {/* Highlight box */}
        {activity.highlight && (
          <View style={[styles.highlightBox, { borderLeftColor: color }]}>
            <Text style={[styles.highlightText, { color }]}>{activity.highlight}</Text>
          </View>
        )}

        {/* Tip */}
        {activity.tip && (
          <View style={styles.tipBox}>
            <Text style={styles.tipIcon}>💡</Text>
            <Text style={styles.tipText}>{activity.tip}</Text>
          </View>
        )}

        <View style={{ height: 20 }} />
      </ScrollView>

      {/* CTA */}
      <View style={styles.footer}>
        <Pressable
          style={[styles.btn, { backgroundColor: color }]}
          onPress={onComplete}
        >
          <Text style={styles.btnText}>Suivant →</Text>
        </Pressable>
      </View>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  scroll: { paddingHorizontal: 24, paddingTop: 16, paddingBottom: 8 },
  emojiWrap: {
    width: 88,
    height: 88,
    borderRadius: 44,
    alignItems: 'center',
    justifyContent: 'center',
    alignSelf: 'center',
    marginBottom: 20,
  },
  emoji: { fontSize: 42 },
  title: {
    fontFamily: Fonts.display,
    fontSize: 30,
    color: '#1A0008',
    textAlign: 'center',
    marginBottom: 16,
    lineHeight: 36,
  },
  body: {
    fontFamily: Fonts.body,
    fontSize: 15,
    color: '#1A0008',
    lineHeight: 24,
    marginBottom: 18,
  },
  highlightBox: {
    borderLeftWidth: 3,
    paddingLeft: 14,
    paddingVertical: 10,
    backgroundColor: '#FBF7F4',
    borderRadius: 8,
    marginBottom: 16,
  },
  highlightText: {
    fontFamily: Fonts.bodySemi,
    fontSize: 14,
    lineHeight: 21,
  },
  tipBox: {
    flexDirection: 'row',
    gap: 10,
    backgroundColor: '#FFFBEA',
    borderRadius: 12,
    padding: 12,
    alignItems: 'flex-start',
  },
  tipIcon: { fontSize: 18 },
  tipText: {
    flex: 1,
    fontFamily: Fonts.body,
    fontSize: 13,
    color: '#7A6000',
    lineHeight: 19,
  },
  footer: {
    padding: 20,
    paddingBottom: 36,
  },
  btn: {
    borderRadius: 14,
    paddingVertical: 16,
    alignItems: 'center',
  },
  btnText: {
    fontFamily: Fonts.bodyBold,
    fontSize: 16,
    color: '#fff',
  },
});
