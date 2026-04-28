import { useLocalSearchParams, useRouter } from 'expo-router';
import { useState } from 'react';
import { Alert } from 'react-native';
import { ProfileSetupForm } from '../../components/onboarding/ProfileSetupForm';
import { ScreenWrapper } from '../../components/ui/ScreenWrapper';
import { useApp } from '../../context/AppContext';
import { useOnboarding } from '../../context/OnboardingContext';
import { UserProfile } from '../../types/models';
import { generateId } from '../../utils/id';
import { upsertProfile } from '../../services/profileService';

export default function ProfileSetupScreen() {
  // expo-router params can arrive as string | string[]; always normalise
  const params = useLocalSearchParams<{ email?: string | string[]; userId?: string | string[] }>();
  const email = Array.isArray(params.email) ? (params.email[0] ?? '') : (params.email ?? '');
  const authUserId = Array.isArray(params.userId) ? (params.userId[0]) : params.userId;

  const { setUser } = useApp();
  const { completeOnboarding } = useOnboarding();
  const router = useRouter();
  const [loading, setLoading] = useState(false);

  async function handleProfile(displayName: string, year: string, bio: string, pfpUri?: string) {
    setLoading(true);
    try {
      const profile: UserProfile = {
        id: authUserId || generateId(),
        displayName,
        year,
        email,
        bio,
        pfpUrl: pfpUri,
      };
      await completeOnboarding(profile);
      // Best-effort sync to Supabase so the profile is available on next login
      upsertProfile(profile).catch(() => {});
      setUser(profile);
      // On native the Stack key change handles navigation, but on web
      // the browser URL stays at /(onboarding)/profile — explicit replace needed.
      router.replace('/(tabs)' as any);
    } catch {
      Alert.alert('Error', 'Failed to save your profile. Please try again.');
    } finally {
      setLoading(false);
    }
  }

  return (
    <ScreenWrapper>
      <ProfileSetupForm onSubmit={handleProfile} loading={loading} />
    </ScreenWrapper>
  );
}
