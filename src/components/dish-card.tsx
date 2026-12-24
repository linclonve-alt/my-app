import { useState } from 'react';
import { Image, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';

import { HoldLabel } from './hold-label';
import { KCAL } from './personalize';
import type { Recipe } from './recipes';
import { SwipeHint } from './swipe-hint';

type Props = {
  recipe: Recipe;
  width: number;
  height: number;
  have: Record<string, boolean>;
  onOpen: (n: string) => void;
  onToggle: (n: string) => void;
  onCook: () => void;
  total: string;
};

export function DishCard({ recipe, width, height, have, onOpen, onToggle, onCook, total }: Props) {
  const [panel, setPanel] = useState(0);
  const ready = recipe.items.filter((x) => have[x.title]).length;
  const size = { width, height };
  const plate = Math.max(0, Math.min(width - 40, height - 240));
  const [hint, setHint] = useState(0);

  return (
    <View style={[styles.card, size]}>
      <ScrollView
        horizontal
        pagingEnabled
        bounces={false}
        overScrollMode="never"
        nestedScrollEnabled
        showsHorizontalScrollIndicator={false}
        onMomentumScrollEnd={(e) => setPanel(Math.round(e.nativeEvent.contentOffset.x / width))}
      >
        <Pressable style={[size, styles.front]} onPress={() => setHint((n) => n + 1)}>
          <View style={styles.summary}>
            <View style={styles.grow}>
              <Text style={styles.label}>To buy</Text>
              <Text style={styles.amount} numberOfLines={1} adjustsFontSizeToFit>{total}</Text>
            </View>
            <Pressable style={styles.pill} onPress={onCook}>
              <Text style={styles.buttonText}>Cook</Text>
            </Pressable>
          </View>
          <View>
            <Text style={styles.label}>Calories per serving (rough)</Text>
            <Text style={styles.amount}>{KCAL[recipe.name]} kcal</Text>
          </View>
          <View style={[styles.center, styles.grow]}>
            <View style={[styles.plate, styles.center, { width: plate, height: plate, borderRadius: plate / 2 }]}>
              {recipe.image ? (
                <Image source={recipe.image} style={{ width: plate - 16, height: plate - 16, borderRadius: plate / 2 }} />
              ) : (
                <Text style={{ fontSize: plate * 0.55 }}>{recipe.emoji}</Text>
              )}
            </View>
          </View>
          <Text style={styles.name} numberOfLines={1} adjustsFontSizeToFit>{recipe.name}</Text>
          {hint > 0 && <SwipeHint key={hint} />}
        </Pressable>

        <View style={[size, styles.recipe]}>
          <Text style={styles.heading}>Recipe</Text>
          <View style={styles.grid}>
            {recipe.items.map((item) => (
              <View key={item.title} style={styles.tile}>
                <HoldLabel
                  title={item.title}
                  details={[item.amount]}
                  icon={item.icon}
                  have={!!have[item.title]}
                  font={12}
                  onOpen={() => onOpen(item.title)}
                  onToggle={() => onToggle(item.title)}
                />
              </View>
            ))}
          </View>
          <Text style={styles.small}>Also: {recipe.pantry}</Text>
          <Text style={styles.heading}>To buy: {total}</Text>
          <Text style={styles.small}>About {KCAL[recipe.name]} kcal per serving (rough)</Text>
          <Text style={styles.small}>Tap for price, hold to mark.</Text>
        </View>

        <View style={[size, styles.center, styles.ready]}>
          <Text style={styles.big}>Ready to cook?</Text>
          <Text style={styles.small}>{ready} of {recipe.items.length} ingredients marked</Text>
          <Pressable style={styles.button} onPress={onCook}>
            <Text style={styles.buttonText}>Start cooking</Text>
          </Pressable>
        </View>
      </ScrollView>
      <View pointerEvents="none" style={styles.dots}>
        {[0, 1, 2].map((i) => (
          <View key={i} style={[styles.dot, panel === i && styles.dotOn]} />
        ))}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  card: { borderRadius: 28, overflow: 'hidden', backgroundColor: '#fff' },
  center: { alignItems: 'center', justifyContent: 'center' },
  front: { padding: 18, paddingBottom: 30, gap: 14 },
  name: { textAlign: 'center', fontSize: 22, fontWeight: '700', color: '#1f2a30' },
  grow: { flex: 1 },
  summary: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  label: { color: '#7b8a91', fontSize: 13 },
  amount: { color: '#1f2a30', fontSize: 22, fontWeight: '600' },
  pill: { backgroundColor: '#3d6b78', borderRadius: 24, paddingHorizontal: 28, paddingVertical: 12 },
  plate: { backgroundColor: '#fff', elevation: 8, shadowColor: '#1f2a30', shadowOpacity: 0.18, shadowRadius: 16, shadowOffset: { width: 0, height: 8 } },
  recipe: { padding: 16, gap: 4 },
  heading: { fontSize: 22, color: '#1f2a30' },
  grid: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'space-between', rowGap: 8, marginVertical: 4 },
  tile: { width: '48%', height: 58 },
  small: { color: '#7b8a91', fontSize: 12 },
  ready: { gap: 12, padding: 24 },
  big: { fontSize: 30, color: '#1f2a30', textAlign: 'center' },
  button: { backgroundColor: '#3d6b78', borderRadius: 28, paddingHorizontal: 36, paddingVertical: 16 },
  buttonText: { color: '#fff', fontWeight: 'bold', fontSize: 16 },
  dots: { position: 'absolute', bottom: 8, alignSelf: 'center', flexDirection: 'row', gap: 6, padding: 5, borderRadius: 10, backgroundColor: 'rgba(31,42,48,0.55)' },
  dot: { width: 6, height: 6, borderRadius: 3, backgroundColor: 'rgba(255,255,255,0.4)' },
  dotOn: { backgroundColor: '#fff' },
});