import { useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';

import { EventCategory } from '@/src/types/domain';
import { useAppState } from '@/src/state/app-context';

export default function CreateScreen() {
  const { categories, createEvent } = useAppState();
  const [newEvent, setNewEvent] = useState({
    title: '',
    category: 'Study' as EventCategory,
    location: '',
    date: new Date().toISOString().slice(0, 10),
    time: '18:00',
    description: '',
    maxSize: '8',
  });

  const handleCreate = async () => {
    const created = await createEvent(newEvent);
    if (created) {
      setNewEvent((current) => ({ ...current, title: '', location: '', description: '', maxSize: '8' }));
    }
  };

  return (
    <ScrollView style={styles.screen} contentContainerStyle={styles.content}>
      <Text style={styles.title}>Create an event</Text>
      <TextInput value={newEvent.title} onChangeText={(v) => setNewEvent((c) => ({ ...c, title: v }))} placeholder="Event title*" style={styles.input} />
      <TextInput value={newEvent.location} onChangeText={(v) => setNewEvent((c) => ({ ...c, location: v }))} placeholder="Location*" style={styles.input} />
      <TextInput value={newEvent.date} onChangeText={(v) => setNewEvent((c) => ({ ...c, date: v }))} placeholder="Date (YYYY-MM-DD)*" style={styles.input} />
      <TextInput value={newEvent.time} onChangeText={(v) => setNewEvent((c) => ({ ...c, time: v }))} placeholder="Time (HH:MM)*" style={styles.input} />
      <TextInput value={newEvent.maxSize} onChangeText={(v) => setNewEvent((c) => ({ ...c, maxSize: v }))} placeholder="Max size" style={styles.input} keyboardType="numeric" />

      <Text style={styles.label}>Category</Text>
      <View style={styles.rowWrap}>
        {(categories.filter((c) => c !== 'All') as EventCategory[]).map((category) => (
          <Pressable key={category} onPress={() => setNewEvent((c) => ({ ...c, category }))} style={[styles.chip, newEvent.category === category && styles.chipSelected]}>
            <Text style={newEvent.category === category ? styles.chipTextSelected : styles.chipText}>{category}</Text>
          </Pressable>
        ))}
      </View>

      <TextInput value={newEvent.description} onChangeText={(v) => setNewEvent((c) => ({ ...c, description: v }))} placeholder="Description" style={[styles.input, styles.textArea]} multiline />
      <Pressable style={styles.primaryButton} onPress={handleCreate}>
        <Text style={styles.primaryButtonText}>Create event</Text>
      </Pressable>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: '#f8fafc' },
  content: { paddingTop: 56, paddingHorizontal: 14, paddingBottom: 40 },
  title: { fontSize: 28, fontWeight: '800', color: '#0f172a' },
  input: { borderWidth: 1, borderColor: '#cbd5e1', backgroundColor: 'white', padding: 10, borderRadius: 12, marginTop: 10 },
  textArea: { minHeight: 88, textAlignVertical: 'top' },
  label: { marginTop: 14, fontWeight: '600', color: '#334155' },
  rowWrap: { flexDirection: 'row', flexWrap: 'wrap', marginTop: 8 },
  chip: { backgroundColor: '#e2e8f0', borderRadius: 999, paddingHorizontal: 12, paddingVertical: 8, marginRight: 8, marginBottom: 8 },
  chipSelected: { backgroundColor: '#1d4ed8' },
  chipText: { color: '#1e293b' },
  chipTextSelected: { color: 'white', fontWeight: '600' },
  primaryButton: { backgroundColor: '#2563eb', borderRadius: 12, paddingVertical: 12, alignItems: 'center', marginTop: 12 },
  primaryButtonText: { color: 'white', fontWeight: '700' },
});
