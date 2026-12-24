import { BlurView } from 'expo-blur';
import { useEffect, useState, type ComponentProps } from 'react';
import { Animated, BackHandler, PanResponder, Pressable, StyleSheet, Text, View } from 'react-native';

import { costOf, isEstimate, peso, type Area, type Store } from './prices';
import { StoreChips } from './store-chips';

type Props = {
  name: string | null;
  icon: string;
  amount: string;
  area: Area;
  have: boolean;
  listed: boolean;
  onToggleHave: () => void;
  onToggleList: (store: Store) => void;
  onClose: () => void;
  blurTarget: ComponentProps<typeof BlurView>['blurTarget'];
};

export function IngredientPanel({ name, icon, amount, area, have, listed, onToggleHave, onToggleList, onClose, blurTarget }: Props) {
  const [store, setStore] = useState<Store | null>('Palengke');
  const [y] = useState(() => new Animated.Value(600));
  const slide = (toValue: number, done?: () => void) =>
    Animated.timing(y, { toValue, duration: 220, useNativeDriver: true }).start(done);

  useEffect(() => {
    if (!name) return;
    setStore('Palengke');
    y.setValue(600);
    slide(0);
    const back = BackHandler.addEventListener('hardwareBackPress', () => {
      onClose();
      return true;
    });
    return () => back.remove();
  }, [name]);

  const pan = PanResponder.create({
    onMoveShouldSetPanResponder: (_, g) => g.dy > 6 && g.dy > Math.abs(g.dx),
    onPanResponderMove: (_, g) => y.setValue(Math.max(0, g.dy)),
    onPanResponderRelease: (_, g) => (g.dy > 100 || g.vy > 0.8 ? slide(600, onClose) : slide(0)),
    onPanResponderTerminate: () => slide(0),
  });

  if (!name) return null;

  return (
    <View style={styles.backdrop}>
      <Pressable style={StyleSheet.absoluteFill} onPress={() => slide(600, onClose)} />
      <Animated.View {...pan.panHandlers} style={[styles.sheet, have && styles.sheetGreen, { transform: [{ translateY: y }] }]}>
        <BlurView blurTarget={blurTarget} blurMethod="dimezisBlurViewSdk31Plus" intensity={60} tint="light" style={StyleSheet.absoluteFill} />
        <View style={styles.content}>
          <View style={styles.handle} />
          <Text style={styles.title}>{icon} {name}</Text>
          <Text style={styles.text}>{amount}</Text>
          <Text style={styles.text}>Pick a market below to see prices</Text>
          <StoreChips selected={store} onPick={setStore} />
          <View style={styles.priceBox}>
            {store && (
              <>
                <Text style={styles.price}>{peso(costOf(name, amount, store, area), isEstimate(name, store))}</Text>
                {isEstimate(name, store) && costOf(name, amount, store, area) !== null && (
                  <Text style={styles.note}>Estimate: {area} palengke average, not {store}’s price.</Text>
                )}
              </>
            )}
          </View>
          <Pressable style={[styles.button, have && styles.buttonHave]} onPress={() => { onToggleHave(); onClose(); }}>
            <Text style={styles.white}>{have ? '✓ I have this' : 'I already have this'}</Text>
          </Pressable>
          {!have && (
            <Pressable
              style={[styles.button, !listed && !store && styles.off]}
              disabled={!listed && !store}
              onPress={() => onToggleList(store ?? 'Palengke')}
            >
              <Text style={styles.white}>
                {listed ? 'Remove from grocery list' : store ? '🛒 Add to grocery list' : 'Pick a market to add'}
              </Text>
            </Pressable>
          )}
        </View>
      </Animated.View>
    </View>
  );
}

const styles = StyleSheet.create({
  backdrop: { ...StyleSheet.absoluteFill, justifyContent: 'flex-end', backgroundColor: 'rgba(0,0,0,0.25)' },
  sheet: { borderTopLeftRadius: 28, borderTopRightRadius: 28, overflow: 'hidden', backgroundColor: 'rgba(242,247,248,0.75)' },
  sheetGreen: { backgroundColor: 'rgba(220,252,231,0.85)' },
  content: { padding: 20, paddingBottom: 40, gap: 10 },
  handle: { alignSelf: 'center', width: 44, height: 5, borderRadius: 3, backgroundColor: '#7b8a91' },
  title: { fontSize: 24, fontWeight: 'bold', color: '#1f2a30' },
  text: { fontSize: 15, color: '#1f2a30' },
  priceBox: { height: 64, justifyContent: 'center' },
  price: { fontSize: 24, color: '#1f2a30' },
  note: { fontSize: 12, color: '#b45309' },
  button: { backgroundColor: '#2f535e', borderRadius: 14, padding: 16, alignItems: 'center' },
  buttonHave: { backgroundColor: '#16a34a' },
  off: { opacity: 0.45 },
  white: { color: '#fff', fontWeight: 'bold' },
});