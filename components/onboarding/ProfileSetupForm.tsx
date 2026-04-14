import React, { useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { AppTextInput } from '../ui/AppTextInput';
import { Button } from '../ui/Button';
import { UCLA_BLUE } from '../../constants/Colors';
import { BORDER_RADIUS, FONT_SIZE, SPACING } from '../../constants/Layout';

const YEAR_OPTIONS = ['1st Year', '2nd Year', '3rd Year', '4th Year', 'Grad', 'Staff', 'Other'];

interface ProfileSetupFormProps {
  onSubmit: (displayName: string, year: string) => void;
  loading?: boolean;
}

export function ProfileSetupForm({ onSubmit, loading = false }: ProfileSetupFormProps) {
  const [displayName, setDisplayName] = useState('');
  const [year, setYear] = useState('');
  const [nameError, setNameError] = useState('');
  const [yearError, setYearError] = useState('');

  function handleSubmit() {
    let hasError = false;
    if (!displayName.trim()) {
      setNameError('Please enter your display name.');
      hasError = true;
    }
    if (!year) {
      setYearError('Please select your year.');
      hasError = true;
    }
    if (hasError) return;
    onSubmit(displayName.trim(), year);
  }

  return (
    <ScrollView contentContainerStyle={styles.container} keyboardShouldPersistTaps="handled">
      <Text style={styles.title}>Set up your profile</Text>
      <Text style={styles.subtitle}>This is how other Bruins will see you.</Text>

      <View style={styles.form}>
        <AppTextInput
          label="Display Name"
          placeholder="e.g. Alex Chen"
          value={displayName}
          onChangeText={(t) => { setDisplayName(t); setNameError(''); }}
          error={nameError}
          autoCorrect={false}
          returnKeyType="done"
        />

        <View style={styles.yearSection}>
          <Text style={styles.yearLabel}>Year / Affiliation</Text>
          {yearError ? <Text style={styles.yearError}>{yearError}</Text> : null}
          <View style={styles.yearChips}>
            {YEAR_OPTIONS.map((opt) => (
              <Pressable
                key={opt}
                onPress={() => { setYear(opt); setYearError(''); }}
                style={[
                  styles.chip,
                  year === opt && styles.chipActive,
                ]}
              >
                <Text style={[styles.chipLabel, year === opt && styles.chipLabelActive]}>
                  {opt}
                </Text>
              </Pressable>
            ))}
          </View>
        </View>

        <Button label="Create Profile" onPress={handleSubmit} loading={loading} fullWidth />
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flexGrow: 1,
    padding: SPACING.xl,
    gap: SPACING.lg,
    justifyContent: 'center',
  },
  title: {
    fontSize: FONT_SIZE.xxl,
    fontWeight: '700',
  },
  subtitle: {
    fontSize: FONT_SIZE.md,
    color: '#666',
    marginTop: -SPACING.sm,
  },
  form: {
    gap: SPACING.lg,
  },
  yearSection: {
    gap: SPACING.sm,
  },
  yearLabel: {
    fontSize: FONT_SIZE.sm,
    fontWeight: '600',
  },
  yearError: {
    fontSize: FONT_SIZE.xs,
    color: '#d32f2f',
  },
  yearChips: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: SPACING.sm,
  },
  chip: {
    borderWidth: 1.5,
    borderColor: '#ccc',
    borderRadius: BORDER_RADIUS.full,
    paddingVertical: SPACING.xs + 2,
    paddingHorizontal: SPACING.md,
  },
  chipActive: {
    borderColor: UCLA_BLUE,
    backgroundColor: UCLA_BLUE + '15',
  },
  chipLabel: {
    fontSize: FONT_SIZE.sm,
    color: '#555',
  },
  chipLabelActive: {
    color: UCLA_BLUE,
    fontWeight: '600',
  },
});
