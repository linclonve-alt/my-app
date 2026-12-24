import { StyleSheet, Text, View } from 'react-native';

// Update these by hand for now. Later this list can come from Firebase.
const PRICES = [
  ['🥩  Pork kasim', '₱260–380/kg', 'DA guide, Nov 30–Dec 6, 2026'],
  ['🥓  Pork liempo', '₱300–470/kg', 'DA guide, Nov 30–Dec 6, 2026'],
  ['🍗  Chicken, whole', '₱150–240/kg', 'DA guide, Nov 30–Dec 6, 2026'],
  ['🧄  Garlic, imported', '₱110–180/kg', 'DA guide, Nov 30–Dec 6, 2026'],
  ['🧄  Garlic, native', '₱350–500/kg', 'DA guide, Nov 30–Dec 6, 2026'],
  ['🧂  Salt, iodized', '₱43/kg', 'DA price index, Oct 20, 2026'],
  ['🛢️  Cooking oil, palm', '₱108/L', 'National average, Sept 2026'],
  ['🫙  Black pepper', '—', 'No checked price yet'],
  ['🍶  Soy sauce', '—', 'No checked price yet'],
  ['🍾  Vinegar', '—', 'No checked price yet'],
  ['🍃  Bay leaves', '—', 'No checked price yet'],
];

export function MarketPrices() {
  return (
    <View>
      <Text style={styles.heading}>Market prices</Text>
      <Text style={styles.muted}>Philippines. Saved figures, not live.</Text>
      {PRICES.map(([name, price, source]) => (
        <View key={name} style={styles.row}>
          <View style={styles.grow}>
            <Text style={styles.text}>{name}</Text>
            <Text style={styles.muted}>{source.startsWith('DA') || source.startsWith('National') ? '🏛️ ' : ''}{source}</Text>
          </View>
          <Text style={styles.text}>{price}</Text>
        </View>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  heading: { fontSize: 26, fontWeight: 'bold', color: '#1f2a30' },
  row: { flexDirection: 'row', alignItems: 'center', gap: 12, paddingVertical: 12, borderBottomWidth: StyleSheet.hairlineWidth, borderColor: '#dbe6e9' },
  grow: { flex: 1 },
  text: { fontSize: 16, color: '#1f2a30' },
  muted: { fontSize: 12, color: '#7b8a91' },
});