import { ScrollView, StyleSheet, Text, View } from 'react-native';

const phase1 = [
  'Replace fake sign-in with Supabase Auth',
  'Normalize categories + validation',
  'Break single-screen app into modules',
  'Add tests for creation / joins / messaging',
];

const phase2 = [
  'Realtime subscriptions for events + messages',
  'Restrict chat to joined attendees',
  'Implement public/private event rules',
  'Host controls: cancel event + remove attendee',
];

const phase3 = [
  'Notifications for joins/messages',
  'Moderation tooling + stricter RLS',
  'Waitlists + attendance confirmations',
  'Recommendations with interests + context',
];

export default function ProductRoadmapScreen() {
  return (
    <ScrollView style={styles.screen} contentContainerStyle={styles.content}>
      <Text style={styles.title}>Friends UCLA roadmap</Text>
      <Text style={styles.subtitle}>MVP foundation and phased post-MVP delivery plan.</Text>

      <RoadmapCard title="Phase 1 — Stabilize MVP" items={phase1} />
      <RoadmapCard title="Phase 2 — Real peer usability" items={phase2} />
      <RoadmapCard title="Phase 3 — Trust and retention" items={phase3} />
    </ScrollView>
  );
}

function RoadmapCard({ title, items }: { title: string; items: string[] }) {
  return (
    <View style={styles.card}>
      <Text style={styles.cardTitle}>{title}</Text>
      {items.map((item) => (
        <Text key={item} style={styles.item}>• {item}</Text>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: '#f8fafc' },
  content: { paddingTop: 62, paddingHorizontal: 14, paddingBottom: 36 },
  title: { fontSize: 28, fontWeight: '800', color: '#0f172a' },
  subtitle: { marginTop: 8, color: '#475569' },
  card: {
    backgroundColor: 'white',
    borderWidth: 1,
    borderColor: '#e2e8f0',
    borderRadius: 14,
    padding: 14,
    marginTop: 14,
  },
  cardTitle: { fontSize: 16, fontWeight: '700', color: '#1e293b', marginBottom: 8 },
  item: { color: '#334155', marginTop: 4 },
});
