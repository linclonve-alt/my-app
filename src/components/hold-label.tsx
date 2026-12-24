import { useState } from 'react';
import { Animated, Easing, Pressable, StyleSheet, Text, Vibration, View } from 'react-native';

type Props = {
  title: string;
  details: string[];
  icon: string;
  have: boolean;
  font: number;
  onOpen: () => void;
  onToggle: () => void;
};

const HOLD_MS = 900;

// Tap opens details. Hold until the line goes all the way around to add or remove.
export function HoldLabel({ title, details, icon, have, font, onOpen, onToggle }: Props) {
  const [progress] = useState(() => new Animated.Value(0));
  const color = have ? '#ef4444' : '#22c55e';
  // Each side fills during its own quarter of the hold.
  const side = (i: number) =>
    progress.interpolate({
      inputRange: [i / 4, (i + 1) / 4],
      outputRange: ['0%', '100%'],
      extrapolate: 'clamp',
    });

  function start() {
    Animated.timing(progress, {
      toValue: 1,
      duration: HOLD_MS,
      easing: Easing.linear,
      useNativeDriver: false,
    }).start(({ finished }) => {
      if (!finished) return;
      Vibration.vibrate(40);
      onToggle();
      progress.setValue(0);
    });
  }

  function cancel() {
    progress.stopAnimation();
    progress.setValue(0);
  }

  return (
    <Pressable
      style={[styles.label, have && styles.have]}
      onPress={onOpen}
      onPressIn={start}
      onPressOut={cancel}
      onLongPress={() => {}}
      delayLongPress={250}
    >
      <Text allowFontScaling={false} style={styles.icon}>{icon}</Text>
      <View style={styles.words}>
        <Text allowFontScaling={false} numberOfLines={1} adjustsFontSizeToFit style={[styles.text, styles.bold, { fontSize: font }]}>
          {have ? '✓ ' : ''}{title}
        </Text>
        {details.map((line) => (
          <Text key={line} allowFontScaling={false} style={[styles.text, { fontSize: font * 0.9 }]}>{line}</Text>
        ))}
      </View>
      <Animated.View style={[styles.bar, { top: 0, left: 0, height: 3, width: side(0), backgroundColor: color }]} />
      <Animated.View style={[styles.bar, { top: 0, right: 0, width: 3, height: side(1), backgroundColor: color }]} />
      <Animated.View style={[styles.bar, { bottom: 0, right: 0, height: 3, width: side(2), backgroundColor: color }]} />
      <Animated.View style={[styles.bar, { bottom: 0, left: 0, width: 3, height: side(3), backgroundColor: color }]} />
    </Pressable>
  );
}

const styles = StyleSheet.create({
  label: { flex: 1, backgroundColor: 'rgba(0,0,0,0.65)', borderRadius: 8, overflow: 'hidden', paddingHorizontal: 8, flexDirection: 'row', alignItems: 'center', gap: 6 },
  have: { backgroundColor: 'rgba(21,128,61,0.92)' },
  text: { color: '#fff' },
  bold: { fontWeight: 'bold' },
  icon: { fontSize: 24 },
  words: { flex: 1 },
  bar: { position: 'absolute' },
});