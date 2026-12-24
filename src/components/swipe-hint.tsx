import { useEffect, useState } from 'react';
import { Animated, Easing, StyleSheet, Text, View } from 'react-native';

// Two soft pills with a gliding dot that shows which way to swipe.
export function SwipeHint() {
  const [glide] = useState(() => new Animated.Value(0));
  const [fade] = useState(() => new Animated.Value(0));

  useEffect(() => {
    const loop = Animated.loop(
      Animated.timing(glide, { toValue: 1, duration: 1100, easing: Easing.inOut(Easing.cubic), useNativeDriver: true })
    );
    loop.start();
    Animated.sequence([
      Animated.timing(fade, { toValue: 1, duration: 250, useNativeDriver: true }),
      Animated.timing(fade, { toValue: 0, duration: 400, delay: 2200, useNativeDriver: true }),
    ]).start();
    return () => loop.stop();
  }, []);

  const move = glide.interpolate({ inputRange: [0, 1], outputRange: [12, -12] });
  const dotFade = glide.interpolate({ inputRange: [0, 0.2, 0.8, 1], outputRange: [0, 1, 1, 0] });
  const hints = [
    { text: 'Swipe left for the recipe', track: styles.across, motion: { translateX: move } },
    { text: 'Swipe up for the next dish', track: styles.upward, motion: { translateY: move } },
  ];

  return (
    <Animated.View pointerEvents="none" style={[StyleSheet.absoluteFill, styles.wrap, { opacity: fade }]}>
      {hints.map((h) => (
        <View key={h.text} style={styles.pill}>
          <View style={styles.slot}>
            <View style={[styles.track, h.track]} />
            <Animated.View style={[styles.dot, { opacity: dotFade, transform: [h.motion] }]} />
          </View>
          <Text style={styles.text}>{h.text}</Text>
        </View>
      ))}
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  wrap: { alignItems: 'center', justifyContent: 'flex-end', paddingBottom: 40, gap: 10 },
  pill: { width: 260, flexDirection: 'row', alignItems: 'center', gap: 10, paddingVertical: 6, paddingHorizontal: 12, borderRadius: 30, backgroundColor: 'rgba(31,42,48,0.88)' },
  slot: { width: 40, height: 40, alignItems: 'center', justifyContent: 'center' },
  track: { position: 'absolute', borderRadius: 3, backgroundColor: 'rgba(255,255,255,0.22)' },
  across: { width: 36, height: 6 },
  upward: { width: 6, height: 36 },
  dot: { width: 14, height: 14, borderRadius: 7, backgroundColor: '#fff' },
  text: { flex: 1, color: '#fff', fontSize: 14, fontWeight: '600' },
});