import React, { useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { AppTextInput } from '../ui/AppTextInput';
import { Button } from '../ui/Button';
import { FONT_SIZE, SPACING } from '../../constants/Layout';
import { UCLA_BLUE, UCLA_GOLD } from '../../constants/Colors';

interface EmailGateFormProps {
  onSubmit: (email: string) => void;
  loading?: boolean;
}

function isEduEmail(email: string) {
  return /^[^\s@]+@[^\s@]+\.edu$/i.test(email.trim());
}

export function EmailGateForm({ onSubmit, loading = false }: EmailGateFormProps) {
  const [email, setEmail] = useState('');
  const [error, setError] = useState('');

  function handleSubmit() {
    if (!isEduEmail(email)) {
      setError('Please enter a valid .edu email address.');
      return;
    }
    setError('');
    onSubmit(email.trim().toLowerCase());
  }

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.wordmark}>
          <Text style={{ color: UCLA_BLUE }}>UCLA</Text>
          <Text style={{ color: UCLA_GOLD }}> Friends</Text>
        </Text>
        <Text style={styles.tagline}>Find your people. Make plans.</Text>
      </View>

      <View style={styles.form}>
        <AppTextInput
          label="Campus Email"
          placeholder="you@ucla.edu"
          value={email}
          onChangeText={(t) => { setEmail(t); setError(''); }}
          error={error}
          keyboardType="email-address"
          autoCapitalize="none"
          autoCorrect={false}
          returnKeyType="done"
          onSubmitEditing={handleSubmit}
        />
        <Button
          label="Continue"
          onPress={handleSubmit}
          loading={loading}
          fullWidth
        />
        <Text style={styles.hint}>Any .edu email works during beta.</Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: 'center',
    padding: SPACING.xl,
    gap: SPACING.xl,
  },
  header: {
    alignItems: 'center',
    gap: SPACING.sm,
  },
  wordmark: {
    fontSize: 36,
    fontWeight: '800',
    letterSpacing: -0.5,
  },
  tagline: {
    fontSize: FONT_SIZE.md,
    color: '#666',
  },
  form: {
    gap: SPACING.md,
  },
  hint: {
    fontSize: FONT_SIZE.xs,
    color: '#999',
    textAlign: 'center',
    marginTop: -SPACING.xs,
  },
});
