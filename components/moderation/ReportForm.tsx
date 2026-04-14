import React, { useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { AppTextInput } from '../ui/AppTextInput';
import { Button } from '../ui/Button';
import { UCLA_GOLD } from '../../constants/Colors';
import { FONT_SIZE, SPACING } from '../../constants/Layout';
import { useColorScheme } from '../useColorScheme';
import Colors from '../../constants/Colors';

interface ReportFormProps {
  targetLabel: string;
  onSubmit: (reason: string, rating: number) => void;
  loading?: boolean;
}

export function ReportForm({ targetLabel, onSubmit, loading = false }: ReportFormProps) {
  const scheme = useColorScheme() ?? 'light';
  const colors = Colors[scheme];
  const [reason, setReason] = useState('');
  const [rating, setRating] = useState(0);
  const [errors, setErrors] = useState<{ reason?: string; rating?: string }>({});

  function handleSubmit() {
    const e: typeof errors = {};
    if (!reason.trim()) e.reason = 'Please describe the issue.';
    if (rating === 0) e.rating = 'Please select a rating.';
    if (Object.keys(e).length > 0) { setErrors(e); return; }
    onSubmit(reason.trim(), rating);
  }

  return (
    <View style={styles.container}>
      <Text style={[styles.label, { color: colors.muted }]}>Reporting: {targetLabel}</Text>

      <AppTextInput
        label="What happened?"
        placeholder="Describe the issue…"
        value={reason}
        onChangeText={(t) => { setReason(t); setErrors((p) => ({ ...p, reason: '' })); }}
        error={errors.reason}
        multiline
        numberOfLines={4}
        style={styles.textarea}
      />

      <View style={styles.ratingSection}>
        <Text style={[styles.ratingLabel, { color: colors.text }]}>Overall experience</Text>
        {errors.rating ? <Text style={styles.ratingError}>{errors.rating}</Text> : null}
        <View style={styles.stars}>
          {[1, 2, 3, 4, 5].map((star) => (
            <Pressable
              key={star}
              onPress={() => { setRating(star); setErrors((p) => ({ ...p, rating: '' })); }}
            >
              <Text style={[styles.star, { color: star <= rating ? UCLA_GOLD : '#ccc' }]}>
                ★
              </Text>
            </Pressable>
          ))}
        </View>
      </View>

      <Button label="Submit Report" onPress={handleSubmit} loading={loading} variant="danger" fullWidth />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    gap: SPACING.lg,
    padding: SPACING.lg,
  },
  label: {
    fontSize: FONT_SIZE.sm,
  },
  textarea: {
    height: 100,
    textAlignVertical: 'top',
  },
  ratingSection: {
    gap: SPACING.sm,
  },
  ratingLabel: {
    fontSize: FONT_SIZE.md,
    fontWeight: '600',
  },
  ratingError: {
    fontSize: FONT_SIZE.xs,
    color: '#d32f2f',
  },
  stars: {
    flexDirection: 'row',
    gap: SPACING.sm,
  },
  star: {
    fontSize: 36,
  },
});
