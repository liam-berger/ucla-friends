import { useLocalSearchParams } from 'expo-router';
import { useState } from 'react';
import { Alert } from 'react-native';
import { ProfileSetupForm } from '../../components/onboarding/ProfileSetupForm';
import { ScreenWrapper } from '../../components/ui/ScreenWrapper';
import { useApp } from '../../context/AppContext';
import { useOnboarding } from '../../hooks/useOnboarding';
import { UserProfile } from '../../types/models';

export default function ProfileSetupScreen() {
  // expo-router params can arrive as string | string[]; always normalise to string
  const params = useLocalSearchParams<{ email?: string | string[] }>();
  const email = Array.isArray(params.email) ? (params.email[0] ?? '') : (params.email ?? '');

  const { setUser } = useApp();
  const { completeOnboarding } = useOnboarding();
  const [loading, setLoading] = useState(false);

  async function handleProfile(displayName: string, year: string, bio: string, pfpUri?: string) {
    setLoading(true);
    try {
      const profile: UserProfile = {
        id: `user-${Date.now()}`,
        displayName,
        year,
        email,
        bio,
        pfpUrl: pfpUri,
      };
      await completeOnboarding(profile);
      setUser(profile);
      // AppContext user change triggers Stack remount in _layout.tsx
    } catch {
      Alert.alert('Error', 'Failed to save your profile. Please try again.');
    } finally {
      // Always reset loading so the button is never permanently stuck
      setLoading(false);
    }
  }

  return (
    <ScreenWrapper scroll>
      <ProfileSetupForm onSubmit={handleProfile} loading={loading} />
    </ScreenWrapper>
  );
}
