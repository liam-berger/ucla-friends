import { useMemo, useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';

import { useAppState } from '@/src/state/app-context';

const formatDate = (iso: string) => new Date(iso).toLocaleString();

export default function FeedScreen() {
  const { categories, events, profile, joinEvent, setSelectedEventId } = useAppState();
  const [selectedCategory, setSelectedCategory] = useState<(typeof categories)[number]>('All');
  const [query, setQuery] = useState('');

  const filteredEvents = useMemo(() => {
    return events.filter((event) => {
      const matchesCategory = selectedCategory === 'All' || event.category === selectedCategory;
      const q = query.trim().toLowerCase();
      const matchesQuery =
        !q ||
        event.title.toLowerCase().includes(q) ||
        event.location.toLowerCase().includes(q) ||
        event.category.toLowerCase().includes(q) ||
        event.description.toLowerCase().includes(q);
      return matchesCategory && matchesQuery;
    });
  }, [events, query, selectedCategory]);

  return (
    <ScrollView style={styles.screen} contentContainerStyle={styles.content}>
      <Text style={styles.title}>Campus feed</Text>
      <TextInput value={query} onChangeText={setQuery} placeholder="Search events" style={styles.input} />

      <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.filterScroll}>
        {categories.map((category) => (
          <Pressable key={category} onPress={() => setSelectedCategory(category)} style={[styles.chip, selectedCategory === category && styles.chipSelected]}>
            <Text style={selectedCategory === category ? styles.chipTextSelected : styles.chipText}>{category}</Text>
          </Pressable>
        ))}
      </ScrollView>

      {filteredEvents.map((event) => {
        const isJoined = !!profile && event.attendees.includes(profile.id);
        const isFull = event.attendees.length >= event.maxSize;
        return (
          <View key={event.id} style={styles.card}>
            <Text style={styles.cardTitle}>{event.title}</Text>
            <Text style={styles.cardMeta}>{event.category} • {formatDate(event.startsAt)}</Text>
            <Text style={styles.cardMeta}>{event.location}</Text>
            <Text style={styles.cardMeta}>Host: {event.hostName}</Text>
            <Text style={styles.cardMeta}>Attendees: {event.attendees.length}/{event.maxSize}</Text>
            <Pressable onPress={() => setSelectedEventId(event.id)} style={styles.eventSelectBtn}>
              <Text style={styles.eventSelectText}>Set active event</Text>
            </Pressable>
            <Pressable
              style={[styles.secondaryButton, (isJoined || isFull) && styles.disabledButton]}
              onPress={() => joinEvent(event.id)}
              disabled={isJoined || isFull}>
              <Text style={styles.secondaryButtonText}>{isJoined ? 'Joined' : isFull ? 'Full' : 'Join event'}</Text>
            </Pressable>
          </View>
        );
      })}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: '#f8fafc' },
  content: { paddingTop: 56, paddingHorizontal: 14, paddingBottom: 40 },
  title: { fontSize: 28, fontWeight: '800', color: '#0f172a' },
  input: { borderWidth: 1, borderColor: '#cbd5e1', backgroundColor: 'white', padding: 10, borderRadius: 12, marginTop: 10 },
  filterScroll: { marginTop: 10, maxHeight: 44 },
  chip: { backgroundColor: '#e2e8f0', borderRadius: 999, paddingHorizontal: 12, paddingVertical: 8, marginRight: 8 },
  chipSelected: { backgroundColor: '#1d4ed8' },
  chipText: { color: '#1e293b' },
  chipTextSelected: { color: 'white', fontWeight: '600' },
  card: { backgroundColor: 'white', borderRadius: 14, padding: 12, marginTop: 12, borderWidth: 1, borderColor: '#e2e8f0' },
  cardTitle: { fontWeight: '700', fontSize: 16, color: '#0f172a' },
  cardMeta: { color: '#475569', marginTop: 4 },
  secondaryButton: { marginTop: 10, backgroundColor: '#0f766e', borderRadius: 10, alignItems: 'center', paddingVertical: 8 },
  secondaryButtonText: { color: 'white', fontWeight: '600' },
  disabledButton: { opacity: 0.5 },
  eventSelectBtn: { marginTop: 8 },
  eventSelectText: { color: '#2563eb', fontWeight: '600' },
});
