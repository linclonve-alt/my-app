import { useState } from 'react';
import { Modal, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

export function CookingMode({ steps: STEPS, onClose }: { steps: { title: string; text: string }[]; onClose: () => void }) {
  const [step, setStep] = useState(0);
  const last = step === STEPS.length - 1;

  return (
    <Modal animationType="slide" onRequestClose={onClose}>
      <SafeAreaView style={styles.screen}>
        <View style={styles.header}>
          <Text style={styles.muted}>Step {step + 1} of {STEPS.length}</Text>
          <Pressable hitSlop={12} onPress={onClose}>
            <Text style={styles.muted}>Close</Text>
          </Pressable>
        </View>
        <View style={styles.track}>
          <View style={[styles.fill, { width: `${((step + 1) / STEPS.length) * 100}%` }]} />
        </View>

        <ScrollView key={step} contentContainerStyle={styles.body}>
          <Text style={styles.title}>{STEPS[step].title}</Text>
          <Text style={styles.text}>{STEPS[step].text}</Text>
        </ScrollView>

        <View style={styles.buttons}>
          {step > 0 && (
            <Pressable style={[styles.button, styles.back]} onPress={() => setStep(step - 1)}>
              <Text style={styles.backText}>Back</Text>
            </Pressable>
          )}
          <Pressable style={styles.button} onPress={() => (last ? onClose() : setStep(step + 1))}>
            <Text style={styles.nextText}>{last ? 'Finish' : 'Next'}</Text>
          </Pressable>
        </View>
      </SafeAreaView>
    </Modal>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: '#f2f7f8', padding: 20 },
  header: { flexDirection: 'row', justifyContent: 'space-between', paddingVertical: 8 },
  muted: { color: '#7b8a91', fontSize: 16 },
  track: { height: 6, borderRadius: 3, backgroundColor: '#dbe6e9' },
  fill: { height: 6, borderRadius: 3, backgroundColor: '#3d6b78' },
  body: { paddingVertical: 32, gap: 16 },
  title: { fontSize: 30, fontWeight: 'bold', color: '#1f2a30' },
  text: { fontSize: 20, lineHeight: 30, color: '#1f2a30' },
  buttons: { flexDirection: 'row', gap: 12 },
  button: { flex: 1, backgroundColor: '#3d6b78', borderRadius: 12, padding: 18, alignItems: 'center' },
  back: { backgroundColor: '#dbe6e9' },
  backText: { color: '#1f2a30', fontSize: 17, fontWeight: 'bold' },
  nextText: { color: '#fff', fontSize: 17, fontWeight: 'bold' },
});