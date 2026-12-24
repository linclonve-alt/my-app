import { SymbolView } from 'expo-symbols';
import { useEffect } from 'react';
import { BackHandler, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { costOf, isEstimate, peso, totalText, type Area, type Store } from './prices';
import { StoreChips } from './store-chips';

type Props = { area: Area; items: string[]; details: (n: string) => { amount: string; store: Store }; onStore: (n: string, s: Store) => void; onBought: (n: string) => void; onRemove: (n: string) => void; onClose: () => void };

export function GroceryList({ area, items, details, onStore, onBought, onRemove, onClose }: Props) {
  useEffect(() => {
    const back = BackHandler.addEventListener('hardwareBackPress', () => {
      onClose();
      return true;
    });
    return () => back.remove();
  }, [onClose]);

  return (
    <SafeAreaView style={styles.page}>
      <View style={styles.bar}>
        <Pressable hitSlop={12} onPress={onClose}>
          <Text style={styles.back}>←</Text>
        </Pressable>
        <Text style={styles.title}>Grocery list</Text>
      </View>
      <ScrollView>
        {items.length === 0 && <Text style={styles.muted}>Nothing to buy yet.</Text>}
        {items.map((name) => {
          const { amount, store } = details(name);
          return (
            <View key={name} style={styles.item}>
              <View style={styles.line}>
                <Pressable style={styles.grow} onPress={() => onBought(name)}>
                  <Text style={styles.name}>○  {name}</Text>
                  <Text style={styles.muted}>{amount}</Text>
                </Pressable>
                <Text style={styles.name}>{peso(costOf(name, amount, store, area), isEstimate(name, store))}</Text>
                <Pressable hitSlop={10} accessibilityLabel={`Remove ${name}`} style={styles.trash} onPress={() => onRemove(name)}>
                  <SymbolView name={{ ios: 'trash', android: 'delete', web: 'delete' }} size={20} tintColor="#3d6b78" />
                </Pressable>
              </View>
              <StoreChips selected={store} onPick={(s) => onStore(name, s)} />
            </View>
          );
        })}
        {items.length > 0 && <Text style={styles.muted}>Tap an item once bought. ≈ means palengke average.</Text>}
      </ScrollView>
      {items.length > 0 && (
        <View style={styles.total}>
          <Text style={styles.title}>Total</Text>
          <Text style={styles.title}>
            {totalText(items.map((n) => costOf(n, details(n).amount, details(n).store, area)))}
          </Text>
        </View>
      )}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  page: { ...StyleSheet.absoluteFill, backgroundColor: '#f2f7f8', paddingHorizontal: 16 },
  bar: { flexDirection: 'row', alignItems: 'center', gap: 12, paddingVertical: 10 },
  back: { fontSize: 28, color: '#1f2a30' },
  title: { fontSize: 22, fontWeight: 'bold', color: '#1f2a30' },
  line: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  name: { fontSize: 16, color: '#1f2a30' },
  trash: { paddingLeft: 10 },
  chip: { flex: 1, alignItems: 'center', paddingHorizontal: 6, paddingVertical: 8, borderRadius: 14, backgroundColor: '#e4eef1' },
  chipOn: { backgroundColor: '#1f2a30' },
  white: { color: '#fff' },
  total: { flexDirection: 'row', justifyContent: 'space-between', paddingVertical: 14, borderTopWidth: 1, borderColor: '#dbe6e9' },
  item: { gap: 8, paddingVertical: 14, borderBottomWidth: StyleSheet.hairlineWidth, borderColor: '#dbe6e9' },
  grow: { flex: 1 },
  text: { fontSize: 16, color: '#1f2a30' },
  muted: { color: '#7b8a91', paddingTop: 6 },
});