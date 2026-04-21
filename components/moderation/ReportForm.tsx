import React, { useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { AppTextInput } from '../ui/AppTextInput';
import { Button } from '../ui/Button';
import { FONT_SIZE, SPACING } from '../../constants/Layout';
import { useColorScheme } from '../useColorScheme';
import Colors from '../../constants/Colors';

interface ReportFormProps {
  targetLabel: string;
  onSubmit: (reason: string) => void;
  loading?: boolean;
}

export function ReportForm({ targetLabel, onSubmit, loading = false }: ReportFormProps) {
  const scheme = useColorScheme() ?? 'light';
  const colors = Colors[scheme];
  const [reason, setReason] = useState('');
  const [error, setError] = useState('');

  function handleSubmit() {
    if (!reason.trim()) {
      setError('Please describe the issue.');
      return;
    }
    onSubmit(reason.trim());
  }

  return (
    <View style={styles.container}>
      <Text style={[styles.targetLabel, { color: colors.muted }]}>
        Reporting: <Text style={{ fontWeight: '600', color: colors.text }}>{targetLabel}</Text>
      </Text>

      <AppTextInput
        label="What happened?"
        placeholder="Describe the issue so our team can review it…"
        value={reason}
        onChangeText={(t) => { setReason(t.slice(0, 1000)); setError(''); }}
        error={error}
        multiline
        numberOfLines={5}
        maxLength={1000}
        style={styles.textarea}
      />

      <Button label="Submit Report" onPress={handleSubmit} loading={loading} variant="danger" fullWidth />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    gap: SPACING.lg,
    padding: SPACING.lg,
  },
  targetLabel: {
    fontSize: FONT_SIZE.sm,
  },
  textarea: {
    height: 120,
    textAlignVertical: 'top',
  },
});
