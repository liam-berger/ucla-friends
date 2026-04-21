import React, { useRef, useState } from 'react';
import { Image, Pressable, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import * as ImagePicker from 'expo-image-picker';
import { FontAwesome } from '@expo/vector-icons';
import { AppTextInput } from '../ui/AppTextInput';
import { Button } from '../ui/Button';
import Colors, { UCLA_BLUE } from '../../constants/Colors';
import { BORDER_RADIUS, FONT_SIZE, SPACING } from '../../constants/Layout';
import { useColorScheme } from '../useColorScheme';

const YEAR_OPTIONS = ['1st Year', '2nd Year', '3rd Year', '4th Year', 'Grad', 'Staff', 'Other'];
const BIO_MAX = 200;
const NAME_MAX = 40;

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

  const bioRef = useRef<TextInput>(null);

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

  const bioRemaining = BIO_MAX - bio.length;
  const bioNearLimit = bioRemaining <= 30;

  return (
    <ScrollView contentContainerStyle={styles.container} keyboardShouldPersistTaps="handled">
      <View style={styles.headingBlock}>
        <Text style={[styles.title, { color: colors.text }]}>Set up your profile</Text>
        <Text style={[styles.subtitle, { color: colors.muted }]}>How other Bruins will see you.</Text>
      </View>

      {/* Avatar picker */}
      <View style={styles.avatarSection}>
        <Pressable
          onPress={pickImage}
          style={({ pressed }) => [styles.avatarRing, pressed && { opacity: 0.75 }]}
          accessibilityLabel="Pick a profile photo"
        >
          {pfpUri ? (
            <Image source={{ uri: pfpUri }} style={styles.avatarImage} />
          ) : (
            <View style={styles.avatarPlaceholder}>
              <Text style={styles.avatarPlaceholderText}>
                {displayName ? displayName[0]?.toUpperCase() : ''}
              </Text>
              {!displayName && (
                <FontAwesome name="camera" size={22} color={UCLA_BLUE} style={styles.cameraIcon} />
              )}
            </View>
          )}
        </Pressable>
        <Pressable onPress={pickImage}>
          <Text style={styles.avatarLabel}>{pfpUri ? 'Change photo' : 'Add photo'}</Text>
        </Pressable>
      </View>

      <View style={styles.form}>
        <AppTextInput
          label="Display Name *"
          placeholder="e.g. Alex Chen"
          value={displayName}
          onChangeText={(t) => {
            setDisplayName(t.slice(0, NAME_MAX));
            setErrors((p) => ({ ...p, name: '' }));
          }}
          error={errors.name}
          autoCorrect={false}
          returnKeyType="next"
          onSubmitEditing={() => bioRef.current?.focus()}
        />

        {/* Bio with character counter */}
        <View style={styles.bioSection}>
          <AppTextInput
            ref={bioRef}
            label="Bio"
            placeholder="A quick intro about yourself…"
            value={bio}
            onChangeText={(t) => setBio(t.slice(0, BIO_MAX))}
            multiline
            numberOfLines={3}
            style={styles.bioInput}
          />
          <Text style={[
            styles.charCount,
            { color: bioNearLimit ? (bioRemaining <= 0 ? '#d32f2f' : '#e65100') : colors.muted },
          ]}>
            {bioRemaining}
          </Text>
        </View>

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
  headingBlock: {
    gap: SPACING.xs,
  },
  title: {
    fontSize: FONT_SIZE.xxl,
    fontWeight: '700',
  },
  subtitle: {
    fontSize: FONT_SIZE.md,
  },
  avatarSection: {
    alignItems: 'center',
    gap: SPACING.sm,
  },
  avatarRing: {
    width: 96,
    height: 96,
    borderRadius: 48,
    borderWidth: 2.5,
    borderColor: UCLA_BLUE,
    borderStyle: 'dashed',
    overflow: 'hidden',
    alignItems: 'center',
    justifyContent: 'center',
  },
  avatarImage: {
    width: 96,
    height: 96,
    borderRadius: 48,
  },
  avatarPlaceholder: {
    width: 96,
    height: 96,
    borderRadius: 48,
    backgroundColor: UCLA_BLUE + '12',
    alignItems: 'center',
    justifyContent: 'center',
  },
  avatarPlaceholderText: {
    fontSize: 34,
    fontWeight: '700',
    color: UCLA_BLUE,
  },
  cameraIcon: {
    marginTop: 2,
  },
  avatarLabel: {
    color: UCLA_BLUE,
    fontSize: FONT_SIZE.sm,
    fontWeight: '600',
  },
  form: {
    gap: SPACING.lg,
  },
  bioSection: {
    gap: SPACING.xs,
  },
  bioInput: {
    height: 88,
    textAlignVertical: 'top',
  },
  charCount: {
    fontSize: FONT_SIZE.xs,
    textAlign: 'right',
    marginTop: -SPACING.xs,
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
