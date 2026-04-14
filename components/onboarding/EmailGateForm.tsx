import React, { useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { AppTextInput } from '../ui/AppTextInput';
import { Button } from '../ui/Button';
import { FONT_SIZE, SPACING } from '../../constants/Layout';
import { UCLA_BLUE, UCLA_GOLD } from '../../constants/Colors';

interface EmailGateFormProps {
  onSubmit: (email: string, password: string) => void;
  loading?: boolean;
}

function isEduEmail(email: string) {
  return /^[^\s@]+@[^\s@]+\.edu$/i.test(email.trim());
}

export function EmailGateForm({ onSubmit, loading = false }: EmailGateFormProps) {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirm, setConfirm] = useState('');
  const [errors, setErrors] = useState<Record<string, string>>({});

  function validate() {
    const e: Record<string, string> = {};
    if (!isEduEmail(email)) e.email = 'Please enter a valid .edu email address.';
    if (password.length < 8) e.password = 'Password must be at least 8 characters.';
    if (password !== confirm) e.confirm = 'Passwords do not match.';
    return e;
  }

  function handleSubmit() {
    const e = validate();
    if (Object.keys(e).length > 0) { setErrors(e); return; }
    onSubmit(email.trim().toLowerCase(), password);
  }

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.wordmark}>
          <Text style={{ color: UCLA_BLUE }}>UCLA </Text>
          <Text style={{ color: UCLA_GOLD }}>Friends</Text>
        </Text>
        <Text style={styles.tagline}>Find your people. Make plans.</Text>
      </View>

      <View style={styles.form}>
        <AppTextInput
          label="Campus Email"
          placeholder="you@ucla.edu"
          value={email}
          onChangeText={(t) => { setEmail(t); setErrors((p) => ({ ...p, email: '' })); }}
          error={errors.email}
          keyboardType="email-address"
          autoCapitalize="none"
          autoCorrect={false}
          returnKeyType="next"
        />
        <AppTextInput
          label="Password"
          placeholder="At least 8 characters"
          value={password}
          onChangeText={(t) => { setPassword(t); setErrors((p) => ({ ...p, password: '' })); }}
          error={errors.password}
          secureTextEntry
          returnKeyType="next"
        />
        <AppTextInput
          label="Confirm Password"
          placeholder="Re-enter password"
          value={confirm}
          onChangeText={(t) => { setConfirm(t); setErrors((p) => ({ ...p, confirm: '' })); }}
          error={errors.confirm}
          secureTextEntry
          returnKeyType="done"
          onSubmitEditing={handleSubmit}
        />
        <Button label="Continue" onPress={handleSubmit} loading={loading} fullWidth />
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
    fontSize: 38,
    fontWeight: '800',
    letterSpacing: -1,
  },
  tagline: {
    fontSize: FONT_SIZE.md,
    color: '#8E8E93',
  },
  form: {
    gap: SPACING.md,
  },
  hint: {
    fontSize: FONT_SIZE.xs,
    color: '#AEAEB2',
    textAlign: 'center',
  },
});
