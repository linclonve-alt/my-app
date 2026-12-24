import { useEffect, useState } from 'react';
import { Animated, Easing, useWindowDimensions } from 'react-native';

type Props = { icon: string; to: { x: number; y: number }; onDone: () => void };

export function FlyToCart({ icon, to, onDone }: Props) {
  const { width, height } = useWindowDimensions();
  const [t] = useState(() => new Animated.Value(0));
  const from = { x: width / 2 - 24, y: height * 0.7 };

  useEffect(() => {
    Animated.timing(t, { toValue: 1, duration: 700, easing: Easing.inOut(Easing.quad), useNativeDriver: true }).start(onDone);
  }, []);

  const move = (a: number, b: number) => t.interpolate({ inputRange: [0, 1], outputRange: [a, b] });

  return (
    <Animated.Text
      pointerEvents="none"
      style={{
        position: 'absolute',
        left: 0,
        top: 0,
        fontSize: 40,
        transform: [{ translateX: move(from.x, to.x) }, { translateY: move(from.y, to.y) }, { scale: move(1.4, 0.4) }],
      }}
    >
      {icon}
    </Animated.Text>
  );
}