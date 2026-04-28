import React, { useState } from 'react';
import {
  Alert,
  Image,
  Pressable,
  ScrollView,
  StyleSheet,
  Switch,
  Text,
  View,
} from 'react-native';
import * as ImagePicker from 'expo-image-picker';
import { AppTextInput } from '../../components/ui/AppTextInput';
import { Button } from '../../components/ui/Button';
import { ScreenWrapper } from '../../components/ui/ScreenWrapper';
import { useApp } from '../../context/AppContext';
import { useOnboarding } from '../../context/OnboardingContext';
import { useAppTheme } from '../../hooks/useAppTheme';
import { setItem, STORAGE_KEYS } from '../../services/storageService';
import { signOut } from '../../services/authService';
import { upsertProfile } from '../../services/profileService';
import Colors, { UCLA_BLUE } from '../../constants/Colors';
import { BORDER_RADIUS, FONT_SIZE, SPACING } from '../../constants/Layout';

export default function ProfileScreen() {
  const { user, setUser } = useApp();
  const { resetOnboarding } = useOnboarding();
  const { isDark, toggleTheme } = useAppTheme();
  const colors = Colors[isDark ? 'dark' : 'light'];

  const [editingName, setEditingName] = useState(false);
  const [editingBio, setEditingBio] = useState(false);
  const [name, setName] = useState(user?.displayName ?? '');
  const [bio, setBio] = useState(user?.bio ?? '');

  async function pickProfilePicture() {
    const { status } = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (status !== 'granted') {
      Alert.alert('Permission needed', 'Allow photo access to set a profile picture.');
      return;
    }
    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ['images'],
      allowsEditing: true,
      aspect: [1, 1],
      quality: 0.7,
    });
    if (!result.canceled && result.assets[0] && user) {
      const updated = { ...user, pfpUrl: result.assets[0].uri };
      setUser(updated);
      await setItem(STORAGE_KEYS.USER_PROFILE, updated);
      upsertProfile(updated).catch(() => {});
    }
  }

  async function saveName() {
    if (!user) return;
    if (!name.trim()) {
      Alert.alert('Invalid name', 'Display name cannot be empty.');
      return;
    }
    const updated = { ...user, displayName: name.trim() };
    setUser(updated);
    try {
      await setItem(STORAGE_KEYS.USER_PROFILE, updated);
      upsertProfile(updated).catch(() => {});
      setEditingName(false);
    } catch {
      Alert.alert('Error', 'Failed to save. Please try again.');
      setUser(user);
    }
  }

  async function saveBio() {
    if (!user) return;
    const updated = { ...user, bio: bio.trim() };
    setUser(updated);
    try {
      await setItem(STORAGE_KEYS.USER_PROFILE, updated);
      upsertProfile(updated).catch(() => {});
      setEditingBio(false);
    } catch {
      Alert.alert('Error', 'Failed to save. Please try again.');
      setUser(user);
    }
  }

  async function handleSignOut() {
    Alert.alert('Sign out', 'Are you sure you want to sign out?', [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Sign Out',
        style: 'destructive',
        onPress: async () => {
          // signOut() never throws (best-effort remote). resetOnboarding()
          // errors are non-fatal. setUser(null) MUST always run.
          try { await signOut(); } catch { /* handled inside signOut */ }
          try { await resetOnboarding(); } catch { /* storage error; proceed */ }
          setUser(null); // triggers Stack key change → back to onboarding
        },
      },
    ]);
  }

  if (!user) return null;

  const cardDarkBorder = isDark
    ? { borderWidth: StyleSheet.hairlineWidth, borderColor: colors.border }
    : {};

  const initials = user.displayName
    .split(' ')
    .slice(0, 2)
    .map((w) => w[0]?.toUpperCase() ?? '')
    .join('');

  return (
    <ScreenWrapper>
      <ScrollView
        contentContainerStyle={[styles.container, { backgroundColor: colors.background }]}
        showsVerticalScrollIndicator={false}
      >
        {/* Avatar */}
        <View style={styles.avatarSection}>
          <Pressable onPress={pickProfilePicture} style={styles.avatarWrapper}>
            {user.pfpUrl ? (
              <Image source={{ uri: user.pfpUrl }} style={styles.avatar} />
            ) : (
              <View style={[styles.avatarFallback, { backgroundColor: UCLA_BLUE }]}>
                <Text style={styles.avatarInitials}>{initials}</Text>
              </View>
            )}
            <View style={[styles.cameraButton, { backgroundColor: colors.surface }]}>
              <Text style={styles.cameraIcon}>📷</Text>
            </View>
          </Pressable>
          <Text style={[styles.displayName, { color: colors.text }]}>{user.displayName}</Text>
          <Text style={[styles.yearBadge, { color: UCLA_BLUE }]}>{user.year}</Text>
          <Text style={[styles.email, { color: colors.muted }]}>{user.email}</Text>
        </View>

        {/* Name */}
        <View style={[styles.card, { backgroundColor: colors.surface }, cardDarkBorder]}>
          <View style={styles.fieldHeader}>
            <Text style={[styles.fieldLabel, { color: colors.muted }]}>DISPLAY NAME</Text>
            {!editingName && (
              <Pressable onPress={() => setEditingName(true)}>
                <Text style={[styles.editLink, { color: UCLA_BLUE }]}>Edit</Text>
              </Pressable>
            )}
          </View>
          {editingName ? (
            <View style={styles.editRow}>
              <AppTextInput
                value={name}
                onChangeText={setName}
                autoFocus
                returnKeyType="done"
                onSubmitEditing={saveName}
                containerStyle={{ flex: 1 }}
              />
              <Button label="Save" onPress={saveName} style={styles.saveBtn} />
              <Button
                label="Cancel"
                onPress={() => { setEditingName(false); setName(user.displayName); }}
                variant="ghost"
                style={styles.saveBtn}
              />
            </View>
          ) : (
            <Text style={[styles.fieldValue, { color: colors.text }]}>{user.displayName}</Text>
          )}
        </View>

        {/* Bio */}
        <View style={[styles.card, { backgroundColor: colors.surface }, cardDarkBorder]}>
          <View style={styles.fieldHeader}>
            <Text style={[styles.fieldLabel, { color: colors.muted }]}>BIO</Text>
            {!editingBio && (
              <Pressable onPress={() => setEditingBio(true)}>
                <Text style={[styles.editLink, { color: UCLA_BLUE }]}>Edit</Text>
              </Pressable>
            )}
          </View>
          {editingBio ? (
            <View style={styles.bioEditBlock}>
              <AppTextInput
                value={bio}
                onChangeText={(t) => setBio(t.slice(0, 200))}
                placeholder="Tell people about yourself…"
                multiline
                numberOfLines={3}
                maxLength={200}
                style={styles.bioTextArea}
                autoFocus
              />
              <View style={styles.bioButtons}>
                <Button label="Save" onPress={saveBio} style={{ flex: 1 }} />
                <Button
                  label="Cancel"
                  onPress={() => { setEditingBio(false); setBio(user.bio ?? ''); }}
                  variant="ghost"
                  style={{ flex: 1 }}
                />
              </View>
            </View>
          ) : (
            <Text style={[styles.fieldValue, { color: user.bio ? colors.text : colors.muted }]}>
              {user.bio || 'Add a bio…'}
            </Text>
          )}
        </View>

        {/* Appearance */}
        <View style={[styles.card, { backgroundColor: colors.surface }, cardDarkBorder]}>
          <View style={styles.toggleRow}>
            <Text style={[styles.toggleLabel, { color: colors.text }]}>Dark Mode</Text>
            <Switch
              value={isDark}
              onValueChange={toggleTheme}
              trackColor={{ false: '#C6C6C8', true: UCLA_BLUE }}
              thumbColor="#fff"
            />
          </View>
        </View>

        {/* Sign out */}
        <Button label="Sign Out" onPress={handleSignOut} variant="danger" fullWidth />
      </ScrollView>
    </ScreenWrapper>
  );
}

const styles = StyleSheet.create({
  container: {
    padding: SPACING.lg,
    gap: SPACING.md,
    paddingBottom: SPACING.xl * 2,
  },
  avatarSection: {
    alignItems: 'center',
    paddingVertical: SPACING.lg,
    gap: SPACING.xs,
  },
  avatarWrapper: {
    position: 'relative',
    marginBottom: SPACING.sm,
  },
  avatar: {
    width: 96,
    height: 96,
    borderRadius: 48,
  },
  avatarFallback: {
    width: 96,
    height: 96,
    borderRadius: 48,
    alignItems: 'center',
    justifyContent: 'center',
  },
  avatarInitials: {
    fontSize: 36,
    fontWeight: '700',
    color: '#fff',
  },
  cameraButton: {
    position: 'absolute',
    bottom: 0,
    right: 0,
    width: 30,
    height: 30,
    borderRadius: 15,
    borderWidth: 2,
    borderColor: '#fff',
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.2,
    shadowRadius: 3,
    elevation: 3,
  },
  cameraIcon: { fontSize: 14 },
  displayName: {
    fontSize: FONT_SIZE.lg,
    fontWeight: '700',
  },
  yearBadge: {
    fontSize: FONT_SIZE.sm,
    fontWeight: '700',
    letterSpacing: 0.3,
  },
  email: {
    fontSize: FONT_SIZE.sm,
  },
  card: {
    borderRadius: BORDER_RADIUS.md,
    padding: SPACING.md,
    gap: SPACING.sm,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.06,
    shadowRadius: 4,
    elevation: 1,
  },
  fieldHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  fieldLabel: {
    fontSize: FONT_SIZE.xs,
    fontWeight: '700',
    letterSpacing: 0.8,
  },
  editLink: {
    fontSize: FONT_SIZE.sm,
    fontWeight: '600',
  },
  fieldValue: {
    fontSize: FONT_SIZE.md,
    lineHeight: 22,
  },
  editRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACING.sm,
  },
  saveBtn: { flexShrink: 0 },
  bioEditBlock: { gap: SPACING.sm },
  bioTextArea: { height: 80, textAlignVertical: 'top' },
  bioButtons: { flexDirection: 'row', gap: SPACING.sm },
  toggleRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  toggleLabel: {
    fontSize: FONT_SIZE.md,
    fontWeight: '500',
  },
});
