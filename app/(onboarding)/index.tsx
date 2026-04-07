import { useState } from 'react';
import { Pressable, StyleSheet, Text, TextInput, View } from 'react-native';
import { router } from 'expo-router';

import { useAppState } from '@/src/state/app-context';

export default function OnboardingScreen() {
  const { years, signIn, syncMode, syncError } = useAppState();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [year, setYear] = useState(years[0]);

  const handleContinue = async () => {
    const isOk = await signIn({ email, password, year });
    if (isOk) {
      router.replace('/(tabs)/feed');
    }
  };

  return (
    <View style={styles.screen}>
      <Text style={styles.title}>Friends UCLA</Text>
      <Text style={styles.subtitle}>Onboarding flow before entering tab app.</Text>
      <TextInput placeholder="you@g.ucla.edu" value={email} onChangeText={setEmail} style={styles.input} autoCapitalize="none" />
      <TextInput placeholder="Password" value={password} onChangeText={setPassword} style={styles.input} secureTextEntry />
      <Text style={styles.label}>Year / affiliation</Text>
      <View style={styles.rowWrap}>
        {years.map((option) => (
          <Pressable
            key={option}
            onPress={() => setYear(option)}
            style={[styles.chip, year === option && styles.chipSelected]}>
            <Text style={year === option ? styles.chipTextSelected : styles.chipText}>{option}</Text>
          </Pressable>
        ))}
      </View>
      <Pressable style={styles.primaryButton} onPress={handleContinue}>
        <Text style={styles.primaryButtonText}>Enter app</Text>
      </Pressable>
      <Text style={styles.syncLine}>Sync: {syncMode === 'online' ? 'Online' : 'Offline fallback'}</Text>
      {syncError ? <Text style={styles.errorLine}>{syncError}</Text> : null}
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: '#f8fafc', paddingTop: 72, paddingHorizontal: 14 },
  title: { fontSize: 34, fontWeight: '800', marginBottom: 8 },
  subtitle: { color: '#475569', marginBottom: 16 },
  input: {
    borderWidth: 1,
    borderColor: '#cbd5e1',
    backgroundColor: 'white',
    padding: 10,
    borderRadius: 12,
    marginTop: 10,
  },
  label: { marginTop: 14, fontWeight: '600', color: '#334155' },
  rowWrap: { flexDirection: 'row', flexWrap: 'wrap', marginTop: 8 },
  chip: {
    backgroundColor: '#e2e8f0',
    borderRadius: 999,
    paddingHorizontal: 12,
    paddingVertical: 8,
    marginRight: 8,
    marginBottom: 8,
  },
  chipSelected: { backgroundColor: '#1d4ed8' },
  chipText: { color: '#1e293b' },
  chipTextSelected: { color: 'white', fontWeight: '600' },
  primaryButton: {
    backgroundColor: '#2563eb',
    borderRadius: 12,
    paddingVertical: 12,
    alignItems: 'center',
    marginTop: 12,
  },
  primaryButtonText: { color: 'white', fontWeight: '700' },
  syncLine: { marginTop: 6, color: '#0f766e', fontWeight: '600' },
  errorLine: { marginTop: 6, color: '#b91c1c' },
});
