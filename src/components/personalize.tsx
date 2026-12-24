import { SymbolView } from 'expo-symbols';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { RECIPES, type Recipe } from './recipes';
import { ZoomMap } from './zoom-map';

export type Profile = { regions: string[]; likes: string[]; goal: string };
export const DEFAULT_PROFILE: Profile = { regions: [], likes: [], goal: '' };
const GOALS = ['Lose weight (calorie deficit)', 'Gain weight (calorie surplus)'];
// Rough calories per serving. Replace with measured values.
export const KCAL: Record<string, number> = {
  'Chicken Pork Adobo': 450, 'Pork Sinigang': 350, 'Chicken Tinola': 250, 'Bicol Express': 550,
  'Chicken Inasal': 300, Pinakbet: 150, 'Tortang Talong': 220,
};

const DIETS = ['Vegetarian', 'No pork', 'No chicken', 'Soy allergy', 'Seafood allergy', 'Egg allergy'];
const LIKES = ['Spicy', 'Quick meals', 'Budget friendly'];
const AVOID: Record<string, string[]> = {
  Vegetarian: ['pork', 'chicken', 'seafood'], 'No pork': ['pork'], 'No chicken': ['chicken'],
  'Soy allergy': ['soy'], 'Seafood allergy': ['seafood'], 'Egg allergy': ['egg'],
};
// Sample tags. Edit these to match your own dishes.
const TAGS: Record<string, { regions?: string[]; likes: string[] }> = {
  'Chicken Pork Adobo': { likes: [] },
  'Pork Sinigang': { likes: [] },
  'Chicken Tinola': { likes: ['Budget friendly'] },
  'Bicol Express': { regions: ['V'], likes: ['Spicy', 'Quick meals'] },
  'Chicken Inasal': { regions: ['VI', 'NIR'], likes: [] },
  Pinakbet: { regions: ['I', 'II', 'CAR'], likes: ['Quick meals', 'Budget friendly'] },
  'Tortang Talong': { likes: ['Quick meals', 'Budget friendly'] },
};

export const isBlocked = (r: Recipe, diets: string[]) => diets.some((d) => AVOID[d]?.some((x) => r.contains.includes(x)));

// Hides what you can't eat, then puts the best matches first.
export function rank(diets: string[], p: Profile) {
  const score = (r: Recipe) => {
    const tag = TAGS[r.name];
    const some = p.regions.length < ALL_REGIONS.length;
    let s = some && tag?.regions?.some((id) => p.regions.includes(id)) ? 5 : 0;
    s += p.likes.filter((l) => tag?.likes.includes(l)).length * 2;
    if (p.goal === GOALS[0]) s += (400 - (KCAL[r.name] ?? 400)) / 40;
    if (p.goal === GOALS[1]) s += ((KCAL[r.name] ?? 350) - 350) / 40;
    return s;
  };
  const allowed = RECIPES.filter((r) => !isBlocked(r, diets));
  return [...(allowed.length ? allowed : RECIPES)].sort((a, b) => score(b) - score(a));
}

const NAMES: Record<string, string> = {
  I: 'Ilocos', II: 'Cagayan Valley', CAR: 'Cordillera', III: 'Central Luzon', NCR: 'Metro Manila', 'IV-A': 'Calabarzon',
  'IV-B': 'Mimaropa', V: 'Bicol', VI: 'Western Visayas', NIR: 'Negros Island', VII: 'Central Visayas', VIII: 'Eastern Visayas',
  IX: 'Zamboanga', X: 'Northern Mindanao', XI: 'Davao', XII: 'Soccsksargen', XIII: 'Caraga', BARMM: 'Bangsamoro',
};
const ALL_REGIONS = Object.keys(NAMES);

type Props = { diets: string[]; onDiets: (d: string[]) => void; profile: Profile; onProfile: (p: Profile) => void };

export function Personalize({ diets, onDiets, profile, onProfile }: Props) {
  const flip = (list: string[], x: string) => (list.includes(x) ? list.filter((v) => v !== x) : [...list, x]);
  const chips = (all: string[], on: string[], change: (l: string[]) => void) => (
    <View style={styles.chips}>
      {all.map((x) => (
        <Pressable key={x} style={[styles.chip, on.includes(x) && styles.on]} onPress={() => change(flip(on, x))}>
          <Text style={on.includes(x) ? styles.white : styles.text}>{x}</Text>
        </Pressable>
      ))}
    </View>
  );

  return (
    <View style={styles.page}>
      <View style={styles.header}>
        <Text style={styles.heading}>Personalize</Text>
        <Pressable
          hitSlop={12}
          accessibilityLabel="Reset settings"
          style={({ pressed }) => [styles.reset, pressed && styles.pressed]}
          onPress={() => { onDiets([]); onProfile({ ...DEFAULT_PROFILE, regions: ALL_REGIONS }); }}
        >
          <SymbolView name={{ ios: 'arrow.counterclockwise', android: 'refresh', web: 'refresh' }} size={20} tintColor="#1f2a30" />
        </Pressable>
      </View>
      <Text style={styles.section}>⚖️ Goal</Text>
      {chips(GOALS, [profile.goal], (l) => onProfile({ ...profile, goal: l.find((g) => g !== profile.goal) ?? '' }))}
      <Text style={styles.section}>📍 Regions ({profile.regions.length} of {ALL_REGIONS.length})</Text>
      {chips(['Select all', 'Clear'], [], (l) => onProfile({ ...profile, regions: l[0] === 'Clear' ? [] : ALL_REGIONS }))}
      <ZoomMap ids={ALL_REGIONS} selected={profile.regions} onPick={(id) => onProfile({ ...profile, regions: flip(profile.regions, id) })} />
      <Text style={styles.note}>Pinch the map to open a bigger one.</Text>
      {chips(['Metro Manila'], profile.regions.includes('NCR') ? ['Metro Manila'] : [], () =>
        onProfile({ ...profile, regions: flip(profile.regions, 'NCR') })
      )}
      <Text style={styles.note}>{profile.regions.map((id) => NAMES[id]).join(', ') || 'Tap the map to pick regions.'}</Text>
      <Text style={styles.section}>🍽️ Taste and lifestyle</Text>
      {chips(LIKES, profile.likes, (likes) => onProfile({ ...profile, likes }))}
      <Text style={styles.section}>🚫 Diet and allergies</Text>
      {chips(DIETS, diets, onDiets)}
      <Text style={styles.note}>Always check ingredient labels if you have an allergy.</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  page: { gap: 10 },
  heading: { fontSize: 26, fontWeight: 'bold', color: '#1f2a30' },
  section: { fontSize: 16, fontWeight: 'bold', color: '#1f2a30', marginTop: 8 },
  header: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  reset: { width: 38, height: 38, borderRadius: 19, backgroundColor: '#e4eef1', alignItems: 'center', justifyContent: 'center' },
  pressed: { opacity: 0.4, transform: [{ scale: 0.9 }] },
  chips: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  chip: { paddingHorizontal: 14, paddingVertical: 9, borderRadius: 20, backgroundColor: '#e4eef1' },
  on: { backgroundColor: '#3d6b78' },
  text: { color: '#1f2a30' },
  white: { color: '#fff' },
  note: { fontSize: 12, color: '#7b8a91' },
});