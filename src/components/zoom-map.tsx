import { useState } from 'react';
import { Modal, Pressable, StyleSheet, Text, View } from 'react-native';
import { Gesture, GestureDetector, GestureHandlerRootView } from 'react-native-gesture-handler';
import Animated, { useAnimatedStyle, useSharedValue } from 'react-native-reanimated';
import { SafeAreaView } from 'react-native-safe-area-context';
import Svg, { Path } from 'react-native-svg';

import { PH_PATHS } from './ph-map';

const W = 302;
const H = 516;
const MAX = 5;

type Props = { ids: string[]; selected: string[]; onPick: (id: string) => void };

// The small map on the page. Tap to select; pinch or the button opens the big one.
export function ZoomMap(props: Props) {
  const [open, setOpen] = useState(false);
  return (
    <View style={styles.frame} onTouchStart={(e) => { if (e.nativeEvent.touches.length > 1) setOpen(true); }}>
      <MapShape {...props} height={460} />
      <Pressable style={styles.expand} onPress={() => setOpen(true)}>
        <Text style={styles.expandText}>Open big map</Text>
      </Pressable>
      {open && <MapPanel {...props} onClose={() => setOpen(false)} />}
    </View>
  );
}

function MapShape({ ids, selected, onPick, height }: Props & { height: number }) {
  return (
    <Svg width="100%" height={height} viewBox={`0 0 ${W} ${H}`}>
      {ids.map((id) => (
        <Path key={id} d={PH_PATHS[id]} fill={selected.includes(id) ? '#3d6b78' : '#c3d6db'} stroke="#fff" strokeWidth={0.8} onPress={() => onPick(id)} />
      ))}
    </Svg>
  );
}

// Full screen, so dragging and pinching never fight with page scrolling.
function MapPanel({ onClose, ...props }: Props & { onClose: () => void }) {
  const [height, setHeight] = useState(0);
  // Shared values move the map on the phone's UI thread, without redrawing it.
  const scale = useSharedValue(1);
  const x = useSharedValue(0);
  const y = useSharedValue(0);
  const w = useSharedValue(0);
  const h = useSharedValue(0);

  const move = (factor: number, dx: number, dy: number) => {
    'worklet';
    const k = Math.min(MAX, Math.max(1, scale.value * factor));
    const ratio = k / scale.value;
    const maxX = (w.value * (k - 1)) / 2;
    const maxY = (h.value * (k - 1)) / 2;
    scale.value = k;
    x.value = Math.min(maxX, Math.max(-maxX, x.value * ratio + dx));
    y.value = Math.min(maxY, Math.max(-maxY, y.value * ratio + dy));
  };

  const pinch = Gesture.Pinch().onChange((e) => move(e.scaleChange, 0, 0));
  // Small moves stay taps, so you can still select a region.
  const drag = Gesture.Pan().minDistance(8).averageTouches(true).onChange((e) => move(1, e.changeX, e.changeY));
  const moved = useAnimatedStyle(() => ({ transform: [{ translateX: x.value }, { translateY: y.value }, { scale: scale.value }] }));

  const buttons = [
    { mark: '+', label: 'Zoom in', press: () => move(1.6, 0, 0) },
    { mark: '−', label: 'Zoom out', press: () => move(1 / 1.6, 0, 0) },
    { mark: '⟲', label: 'Show whole map', press: () => move(0, 0, 0) },
  ];

  return (
    <Modal animationType="slide" onRequestClose={onClose}>
      <GestureHandlerRootView style={styles.grow}>
      <SafeAreaView style={styles.panel}>
        <View style={styles.header}>
          <Text style={styles.title}>Pick your regions</Text>
          <Pressable style={styles.done} onPress={onClose}>
            <Text style={styles.doneText}>Done</Text>
          </Pressable>
        </View>
        <View
          style={[styles.frame, styles.grow]}
          onLayout={(e) => {
            w.value = e.nativeEvent.layout.width;
            h.value = e.nativeEvent.layout.height;
            setHeight(e.nativeEvent.layout.height);
          }}
        >
          <GestureDetector gesture={Gesture.Simultaneous(pinch, drag)}>
            <View style={styles.grow} collapsable={false}>
              <Animated.View style={moved}>
                <MapShape {...props} height={height} />
              </Animated.View>
            </View>
          </GestureDetector>
          <View style={styles.tools}>
            {buttons.map((b) => (
              <Pressable key={b.label} accessibilityLabel={b.label} style={styles.button} onPress={b.press}>
                <Text style={styles.mark}>{b.mark}</Text>
              </Pressable>
            ))}
          </View>
        </View>
        <Text style={styles.hint}>Pinch to zoom, swipe to move, tap to select.</Text>
      </SafeAreaView>
      </GestureHandlerRootView>
    </Modal>
  );
}

const styles = StyleSheet.create({
  panel: { flex: 1, backgroundColor: '#f2f7f8', padding: 16, gap: 12 },
  header: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  title: { fontSize: 22, fontWeight: '700', color: '#1f2a30' },
  done: { backgroundColor: '#3d6b78', borderRadius: 22, paddingHorizontal: 22, paddingVertical: 10 },
  doneText: { color: '#fff', fontWeight: '700' },
  grow: { flex: 1 },
  hint: { textAlign: 'center', color: '#7b8a91' },
  expand: { position: 'absolute', right: 10, top: 10, backgroundColor: '#e4eef1', borderRadius: 18, paddingHorizontal: 14, paddingVertical: 9 },
  expandText: { color: '#1f2a30', fontWeight: '600' },
  frame: { backgroundColor: '#fff', borderRadius: 24, overflow: 'hidden' },
  tools: { position: 'absolute', right: 10, top: 10, gap: 8 },
  button: { width: 40, height: 40, borderRadius: 20, backgroundColor: '#e4eef1', alignItems: 'center', justifyContent: 'center' },
  mark: { fontSize: 22, color: '#1f2a30' },
});