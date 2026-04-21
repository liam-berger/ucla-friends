import React, { useState } from 'react';
import { Image, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import * as ImagePicker from 'expo-image-picker';
import { AppTextInput } from '../ui/AppTextInput';
import { Button } from '../ui/Button';
import Colors, { UCLA_BLUE } from '../../constants/Colors';
import { BORDER_RADIUS, FONT_SIZE, SPACING } from '../../constants/Layout';
import { useColorScheme } from '../useColorScheme';

const YEAR_OPTIONS = ['1st Year', '2nd Year', '3rd Year', '4th Year', 'Grad', 'Staff', 'Other'];

interface ProfileSetupFormProps {
  onSubmit: (displayName: string, year: string, bio: string, pfpUri?: string) => void;
  loading?: boolean;
}

export function ProfileSetupForm({ onSubmit, loading = false }: ProfileSetupFormProps) {
  const scheme = useColorScheme() ?? 'light';
  const colors = Colors[scheme];

  const [displayName, setDisplayName] = useState('');
  const [year, setYear] = useState('');
  const [bio, setBio] = useState('');
  const [pfpUri, setPfpUri] = useState<string | undefined>();
  const [errors, setErrors] = useState<{ name?: string; year?: string }>({});

  async function pickImage() {
    const { status } = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (status !== 'granted') return;
    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ['images'],
      allowsEditing: true,
      aspect: [1, 1],
      quality: 0.7,
    });
    if (!result.canceled && result.assets[0]) {
      setPfpUri(result.assets[0].uri);
    }
  }

  function handleSubmit() {
    const e: typeof errors = {};
    if (!displayName.trim()) e.name = 'Please enter your display name.';
    if (!year) e.year = 'Please select your year.';
    if (Object.keys(e).length > 0) { setErrors(e); return; }
    onSubmit(displayName.trim(), year, bio.trim(), pfpUri);
  }

  return (
    <ScrollView contentContainerStyle={styles.container} keyboardShouldPersistTaps="handled">
      <Text style={[styles.title, { color: colors.text }]}>Set up your profile</Text>
      <Text style={[styles.subtitle, { color: colors.muted }]}>How other Bruins will see you.</Text>

      {/* Avatar picker */}
      <View style={styles.avatarSection}>
        <Pressable onPress={pickImage} style={styles.avatarRing}>
          {pfpUri ? (
            <Image source={{ uri: pfpUri }} style={styles.avatarImage} />
          ) : (
            <View style={styles.avatarPlaceholder}>
              <Text style={styles.avatarPlaceholderText}>
                {displayName ? displayName[0]?.toUpperCase() : '+'}
              </Text>
            </View>
          )}
        </Pressable>
        <Pressable onPress={pickImage}>
          <Text style={styles.avatarLabel}>Add photo</Text>
        </Pressable>
      </View>

      <View style={styles.form}>
        <AppTextInput
          label="Display Name *"
          placeholder="e.g. Alex Chen"
          value={displayName}
          onChangeText={(t) => { setDisplayName(t); setErrors((p) => ({ ...p, name: '' })); }}
          error={errors.name}
          autoCorrect={false}
          returnKeyType="next"
        />

        <AppTextInput
          label="Bio"
          placeholder="A quick intro about yourself…"
          value={bio}
          onChangeText={setBio}
          multiline
          numberOfLines={3}
          style={styles.bioInput}
        />

        <View style={styles.yearSection}>
          <Text style={[styles.yearLabel, { color: colors.text }]}>Year / Affiliation *</Text>
          {errors.year ? <Text style={styles.yearError}>{errors.year}</Text> : null}
          <View style={styles.yearChips}>
            {YEAR_OPTIONS.map((opt) => (
              <Pressable
                key={opt}
                onPress={() => { setYear(opt); setErrors((p) => ({ ...p, year: '' })); }}
                style={[
                  styles.chip,
                  { borderColor: colors.border },
                  year === opt && { borderColor: UCLA_BLUE, backgroundColor: UCLA_BLUE + '15' },
                ]}
              >
                <Text style={[
                  styles.chipLabel,
                  { color: colors.textSecondary },
                  year === opt && { color: UCLA_BLUE, fontWeight: '600' },
                ]}>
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
  },
  title: {
    fontSize: FONT_SIZE.xxl,
    fontWeight: '700',
  },
  subtitle: {
    fontSize: FONT_SIZE.md,
    marginTop: -SPACING.sm,
  },
  avatarSection: {
    alignItems: 'center',
    gap: SPACING.sm,
  },
  avatarRing: {
    width: 88,
    height: 88,
    borderRadius: 44,
    borderWidth: 3,
    borderColor: UCLA_BLUE,
    borderStyle: 'dashed',
    overflow: 'hidden',
    alignItems: 'center',
    justifyContent: 'center',
  },
  avatarImage: {
    width: 88,
    height: 88,
    borderRadius: 44,
  },
  avatarPlaceholder: {
    width: 88,
    height: 88,
    borderRadius: 44,
    backgroundColor: UCLA_BLUE + '18',
    alignItems: 'center',
    justifyContent: 'center',
  },
  avatarPlaceholderText: {
    fontSize: 32,
    fontWeight: '700',
    color: UCLA_BLUE,
  },
  avatarLabel: {
    color: UCLA_BLUE,
    fontSize: FONT_SIZE.sm,
    fontWeight: '600',
  },
  form: {
    gap: SPACING.lg,
  },
  bioInput: {
    height: 80,
    textAlignVertical: 'top',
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
    borderRadius: BORDER_RADIUS.full,
    paddingVertical: SPACING.xs + 2,
    paddingHorizontal: SPACING.md,
  },
  chipLabel: {
    fontSize: FONT_SIZE.sm,
  },
});
