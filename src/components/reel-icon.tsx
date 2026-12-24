import { Animated, StyleSheet, Text, View } from 'react-native';

import type { Recipe } from './recipes';

const H = 44;

// The dish icons roll downward as you swipe up to the next food.
export function ReelIcon({ recipes, scrollY, pageHeight }: { recipes: Recipe[]; scrollY: Animated.Value; pageHeight: number }) {
  const last = recipes.length - 1;
  const translateY = scrollY.interpolate({
    inputRange: [0, Math.max(1, last * pageHeight)],
    outputRange: [-last * H, 0],
    extrapolate: 'clamp',
  });

  return (
    <View style={styles.window}>
      <Animated.View style={{ transform: [{ translateY }] }}>
        {[...recipes].reverse().map((r) => (
          <Text key={r.name} allowFontScaling={false} style={styles.icon}>{r.emoji}</Text>
        ))}
      </Animated.View>
    </View>
  );
}

const styles = StyleSheet.create({
  window: { width: 52, height: H, borderRadius: 22, overflow: 'hidden', backgroundColor: '#e4eef1', borderWidth: 0 },
  icon: { height: H, lineHeight: H, fontSize: 26, textAlign: 'center' },
});