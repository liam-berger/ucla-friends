import React, { useState } from 'react';
import { Alert, StyleSheet, Text, View } from 'react-native';
import { useRouter } from 'expo-router';
import { Avatar } from '../../components/ui/Avatar';
import { Button } from '../../components/ui/Button';
import { AppTextInput } from '../../components/ui/AppTextInput';
import { ScreenWrapper } from '../../components/ui/ScreenWrapper';
import { useApp } from '../../context/AppContext';
import { useOnboarding } from '../../hooks/useOnboarding';
import { setItem, STORAGE_KEYS } from '../../services/storageService';
import Colors from '../../constants/Colors';
import { FONT_SIZE, SPACING } from '../../constants/Layout';
import { useColorScheme } from '../../components/useColorScheme';
import { Badge } from '../../components/ui/Badge';
import { UCLA_BLUE } from '../../constants/Colors';

export default function ProfileScreen() {
  const { user, setUser } = useApp();
  const { resetOnboarding } = useOnboarding();
  const router = useRouter();
  const scheme = useColorScheme() ?? 'light';
  const colors = Colors[scheme];

  const [editing, setEditing] = useState(false);
  const [name, setName] = useState(user?.displayName ?? '');

  async function handleSave() {
    if (!user || !name.trim()) return;
    const updated = { ...user, displayName: name.trim() };
    setUser(updated);
    try {
      await setItem(STORAGE_KEYS.USER_PROFILE, updated);
      setEditing(false);
    } catch {
      Alert.alert('Error', 'Failed to save profile. Please try again.');
      setUser(user);
    }
  }

  async function handleSignOut() {
    Alert.alert('Sign out', 'This will clear your profile and onboarding data.', [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Sign Out',
        style: 'destructive',
        onPress: async () => {
          await resetOnboarding();
          setUser(null);
          router.replace('/(onboarding)' as any);
        },
      },
    ]);
  }

  if (!user) return null;

  return (
    <ScreenWrapper scroll>
      <View style={styles.container}>
        <View style={styles.avatarSection}>
          <Avatar displayName={user.displayName} pfpUrl={user.pfpUrl} size={80} />
          <Badge label={user.year} color={UCLA_BLUE} />
          <Text style={[styles.email, { color: colors.muted }]}>{user.email}</Text>
        </View>

        {editing ? (
          <View style={styles.editSection}>
            <AppTextInput
              label="Display Name"
              value={name}
              onChangeText={setName}
              autoFocus
              returnKeyType="done"
              onSubmitEditing={handleSave}
            />
            <View style={styles.editButtons}>
              <Button label="Save" onPress={handleSave} style={{ flex: 1 }} />
              <Button label="Cancel" onPress={() => { setEditing(false); setName(user.displayName); }} variant="secondary" style={{ flex: 1 }} />
            </View>
          </View>
        ) : (
          <View style={styles.nameRow}>
            <Text style={[styles.displayName, { color: colors.text }]}>{user.displayName}</Text>
            <Button label="Edit" onPress={() => setEditing(true)} variant="ghost" />
          </View>
        )}

        <View style={styles.divider} />

        <View style={styles.actions}>
          <Button
            label="Sign Out"
            onPress={handleSignOut}
            variant="danger"
            fullWidth
          />
        </View>
      </View>
    </ScreenWrapper>
  );
}

const styles = StyleSheet.create({
  container: {
    padding: SPACING.lg,
    gap: SPACING.lg,
  },
  avatarSection: {
    alignItems: 'center',
    gap: SPACING.sm,
    paddingVertical: SPACING.lg,
  },
  email: {
    fontSize: FONT_SIZE.sm,
  },
  nameRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  displayName: {
    fontSize: FONT_SIZE.xl,
    fontWeight: '700',
  },
  editSection: {
    gap: SPACING.sm,
  },
  editButtons: {
    flexDirection: 'row',
    gap: SPACING.sm,
  },
  divider: {
    height: 1,
    backgroundColor: '#e5e5e5',
  },
  actions: {
    gap: SPACING.sm,
  },
});
