import { Image, Pressable, StyleSheet, Text, View, type ImageSourcePropType } from 'react-native';

import { STORES, type Store } from './prices';

const LOGOS: Partial<Record<Store, ImageSourcePropType>> = {
  SM: require('../../assets/stores/sm.png'),
  DALI: require('../../assets/stores/dali.png'),
  'O!Save': require('../../assets/stores/osave.png'),
  Robinsons: require('../../assets/stores/robinsons.png'),
  Alfamart: require('../../assets/stores/alfamart.png'),
};

export function StoreChips({ selected, onPick }: { selected: Store | null; onPick: (s: Store) => void }) {
  return (
    <View style={styles.grid}>
      {STORES.map((s) => (
        <Pressable key={s} style={[styles.chip, selected === s && styles.on]} onPress={() => onPick(s)}>
          {LOGOS[s] ? <Image source={LOGOS[s]} style={styles.logo} /> : <Text style={styles.emoji}>🧺</Text>}
          <Text numberOfLines={1} adjustsFontSizeToFit style={[styles.name, selected === s && styles.white]}>{s}</Text>
        </Pressable>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  grid: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'space-between', rowGap: 8 },
  chip: { width: '32%', flexDirection: 'row', alignItems: 'center', gap: 6, padding: 8, borderRadius: 14, backgroundColor: '#e4eef1' },
  on: { backgroundColor: '#1f2a30' },
  logo: { width: 22, height: 22, borderRadius: 5, backgroundColor: '#fff', resizeMode: 'contain' },
  emoji: { fontSize: 18 },
  name: { flex: 1, color: '#1f2a30', fontSize: 13 },
  white: { color: '#fff' },
});