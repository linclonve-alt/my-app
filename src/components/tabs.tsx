import { Pressable, StyleSheet, Text, View } from 'react-native';

export const PREFS = ['Vegetarian', 'No pork', 'No chicken', 'Soy allergy'];

export function suggestions(prefs: string[]) {
  const out: string[] = [];
  if (prefs.includes('Vegetarian')) out.push('Swap the meat for firm tofu and mushrooms.');
  else {
    if (prefs.includes('No pork')) out.push('Skip the pork and use more chicken.');
    if (prefs.includes('No chicken')) out.push('Skip the chicken and use more pork.');
  }
  if (prefs.includes('Soy allergy')) out.push('Leave out soy sauce (adobong puti) and use salt instead.');
  return out;
}

export function Personalize({ prefs, onChange }: { prefs: string[]; onChange: (p: string[]) => void }) {
  return (
    <View>
      <Text style={styles.heading}>Personalize</Text>
      {PREFS.map((p) => {
        const on = prefs.includes(p);
        return (
          <Pressable key={p} style={styles.row} onPress={() => onChange(on ? prefs.filter((x) => x !== p) : [...prefs, p])}>
            <Text style={[styles.text, styles.grow]}>{p}</Text>
            <Text style={on ? styles.on : styles.muted}>{on ? '✓' : '○'}</Text>
          </Pressable>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  heading: { fontSize: 26, fontWeight: 'bold', color: '#3b2418', marginBottom: 8 },
  row: { flexDirection: 'row', alignItems: 'center', paddingVertical: 14, borderBottomWidth: StyleSheet.hairlineWidth, borderColor: '#e3d3ba' },
  grow: { flex: 1 },
  text: { fontSize: 16, color: '#3b2418' },
  muted: { color: '#8a7262', paddingTop: 6 },
  on: { color: '#16a34a', fontSize: 18, fontWeight: 'bold' },
});