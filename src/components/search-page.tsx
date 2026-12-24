import { useEffect, useState } from 'react';
import { ActivityIndicator, BackHandler, Pressable, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { RECIPES } from './recipes';

type Props = { onClose: () => void; onDish: (i: number) => void; onIngredient: (n: string) => void };

export function SearchPage({ onClose, onDish, onIngredient }: Props) {
  const [query, setQuery] = useState('');
  const q = query.trim().toLowerCase();
  // Show the spinner first, then draw the results.
  const [ready, setReady] = useState(false);
  useEffect(() => {
    const timer = setTimeout(() => setReady(true), 80);
    return () => clearTimeout(timer);
  }, []);

  useEffect(() => {
    const back = BackHandler.addEventListener('hardwareBackPress', () => {
      onClose();
      return true;
    });
    return () => back.remove();
  }, [onClose]);

  const dishes = RECIPES.map((r, i) => ({ label: `${r.emoji}  ${r.name}`, pick: () => onDish(i) }));
  const names = [...new Set(RECIPES.flatMap((r) => r.items.map((x) => x.title)))];
  const all = [...dishes, ...names.map((n) => ({ label: n, pick: () => onIngredient(n) }))];
  const results = q ? all.filter((x) => x.label.toLowerCase().includes(q)) : dishes;

  return (
    <SafeAreaView style={styles.page}>
      <View style={styles.bar}>
        <Pressable hitSlop={12} onPress={onClose}>
          <Text style={styles.back}>←</Text>
        </Pressable>
        {ready && <TextInput autoFocus style={styles.input} value={query} onChangeText={setQuery} placeholder="Search dish or ingredient" placeholderTextColor="#6b7280" />}
      </View>
      {!ready ? (
        <ActivityIndicator size="large" color="#3d6b78" style={{ marginTop: 48 }} />
      ) : (
      <ScrollView keyboardShouldPersistTaps="handled">
        <Text style={styles.muted}>{q ? `${results.length} found` : 'Suggestions'}</Text>
        {results.map((x) => (
          <Pressable key={x.label} style={styles.row} onPress={x.pick}>
            <Text style={styles.text}>{x.label}</Text>
          </Pressable>
        ))}
      </ScrollView>
      )}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  page: { ...StyleSheet.absoluteFill, backgroundColor: '#f2f7f8', paddingHorizontal: 16 },
  bar: { flexDirection: 'row', alignItems: 'center', gap: 12, paddingVertical: 10 },
  back: { fontSize: 28, color: '#1f2a30' },
  input: { flex: 1, backgroundColor: '#e4eef1', borderRadius: 12, padding: 12, fontSize: 16, color: '#1f2a30' },
  muted: { color: '#7b8a91', paddingVertical: 8 },
  row: { paddingVertical: 14, borderBottomWidth: StyleSheet.hairlineWidth, borderColor: '#dbe6e9' },
  text: { fontSize: 16, color: '#1f2a30' },
});