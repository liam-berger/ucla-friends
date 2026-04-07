import { useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';

import { ModerationEntry } from '@/src/types/domain';
import { useAppState } from '@/src/state/app-context';

const formatDate = (iso: string) => new Date(iso).toLocaleString();

export default function SafetyScreen() {
  const { moderation, submitReport } = useAppState();
  const [reportReason, setReportReason] = useState('');
  const [reportTargetType, setReportTargetType] = useState<'event' | 'user'>('event');
  const [reportRating, setReportRating] = useState<ModerationEntry['rating']>(3);

  const handleSubmit = async () => {
    const ok = await submitReport({ targetType: reportTargetType, rating: reportRating, reportReason });
    if (ok) setReportReason('');
  };

  return (
    <ScrollView style={styles.screen} contentContainerStyle={styles.content}>
      <Text style={styles.title}>Safety and moderation</Text>

      <Text style={styles.label}>Target type</Text>
      <View style={styles.rowWrap}>
        {(['event', 'user'] as const).map((t) => (
          <Pressable key={t} onPress={() => setReportTargetType(t)} style={[styles.chip, reportTargetType === t && styles.chipSelected]}>
            <Text style={reportTargetType === t ? styles.chipTextSelected : styles.chipText}>{t}</Text>
          </Pressable>
        ))}
      </View>

      <Text style={styles.label}>Rating</Text>
      <View style={styles.rowWrap}>
        {[1, 2, 3, 4, 5].map((n) => (
          <Pressable key={n} onPress={() => setReportRating(n as ModerationEntry['rating'])} style={[styles.chip, reportRating === n && styles.chipSelected]}>
            <Text style={reportRating === n ? styles.chipTextSelected : styles.chipText}>{n}</Text>
          </Pressable>
        ))}
      </View>

      <TextInput value={reportReason} onChangeText={setReportReason} placeholder="Describe the issue" style={[styles.input, styles.textArea]} multiline />
      <Pressable style={styles.primaryButton} onPress={handleSubmit}>
        <Text style={styles.primaryButtonText}>Submit report</Text>
      </Pressable>

      <Text style={styles.label}>Moderation history</Text>
      {moderation.map((entry) => (
        <View key={entry.id} style={styles.card}>
          <Text style={styles.cardTitle}>{entry.targetType.toUpperCase()} • {entry.targetLabel}</Text>
          <Text style={styles.cardMeta}>Rating: {entry.rating}/5</Text>
          <Text style={styles.cardMeta}>{entry.reportReason}</Text>
          <Text style={styles.cardMeta}>By {entry.submittedBy} on {formatDate(entry.createdAt)}</Text>
        </View>
      ))}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: '#f8fafc' },
  content: { paddingTop: 56, paddingHorizontal: 14, paddingBottom: 40 },
  title: { fontSize: 28, fontWeight: '800', color: '#0f172a' },
  label: { marginTop: 14, fontWeight: '600', color: '#334155' },
  rowWrap: { flexDirection: 'row', flexWrap: 'wrap', marginTop: 8 },
  chip: { backgroundColor: '#e2e8f0', borderRadius: 999, paddingHorizontal: 12, paddingVertical: 8, marginRight: 8, marginBottom: 8 },
  chipSelected: { backgroundColor: '#1d4ed8' },
  chipText: { color: '#1e293b' },
  chipTextSelected: { color: 'white', fontWeight: '600' },
  input: { borderWidth: 1, borderColor: '#cbd5e1', backgroundColor: 'white', padding: 10, borderRadius: 12, marginTop: 10 },
  textArea: { minHeight: 88, textAlignVertical: 'top' },
  primaryButton: { backgroundColor: '#2563eb', borderRadius: 12, paddingVertical: 12, alignItems: 'center', marginTop: 12 },
  primaryButtonText: { color: 'white', fontWeight: '700' },
  card: { backgroundColor: 'white', borderRadius: 14, padding: 12, marginTop: 12, borderWidth: 1, borderColor: '#e2e8f0' },
  cardTitle: { fontWeight: '700', fontSize: 16, color: '#0f172a' },
  cardMeta: { color: '#475569', marginTop: 4 },
});
