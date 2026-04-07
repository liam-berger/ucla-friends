import { StyleSheet, Text, View } from 'react-native';

import { useAppState } from '@/src/state/app-context';

export default function ProfileScreen() {
  const { profile, events, moderation, syncMode, syncError } = useAppState();

  if (!profile) return null;

  return (
    <View style={styles.screen}>
      <Text style={styles.title}>Profile</Text>
      <View style={styles.card}>
        <Text style={styles.cardTitle}>{profile.displayName}</Text>
        <Text style={styles.cardMeta}>{profile.email}</Text>
        <Text style={styles.cardMeta}>{profile.year}</Text>
        <Text style={styles.cardMeta}>Events joined: {events.filter((e) => e.attendees.includes(profile.id)).length}</Text>
        <Text style={styles.cardMeta}>Events hosted: {events.filter((e) => e.hostId === profile.id).length}</Text>
        <Text style={styles.cardMeta}>Reports submitted: {moderation.filter((m) => m.submittedBy === profile.displayName).length}</Text>
      </View>
      <Text style={styles.syncLine}>Sync: {syncMode === 'online' ? 'Online' : 'Offline fallback'}</Text>
      {syncError ? <Text style={styles.errorLine}>{syncError}</Text> : null}
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: '#f8fafc', paddingTop: 56, paddingHorizontal: 14 },
  title: { fontSize: 28, fontWeight: '800', color: '#0f172a' },
  card: { backgroundColor: 'white', borderRadius: 14, padding: 12, marginTop: 12, borderWidth: 1, borderColor: '#e2e8f0' },
  cardTitle: { fontWeight: '700', fontSize: 16, color: '#0f172a' },
  cardMeta: { color: '#475569', marginTop: 4 },
  syncLine: { marginTop: 8, color: '#0f766e', fontWeight: '600' },
  errorLine: { marginTop: 6, color: '#b91c1c' },
});
