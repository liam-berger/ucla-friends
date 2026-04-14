import { useLocalSearchParams } from 'expo-router';
import { useState } from 'react';
import { ProfileSetupForm } from '../../components/onboarding/ProfileSetupForm';
import { ScreenWrapper } from '../../components/ui/ScreenWrapper';
import { useApp } from '../../context/AppContext';
import { useOnboarding } from '../../hooks/useOnboarding';
import { UserProfile } from '../../types/models';

export default function ProfileSetupScreen() {
  const { email } = useLocalSearchParams<{ email: string }>();
  const { setUser } = useApp();
  const { completeOnboarding } = useOnboarding();
  const [loading, setLoading] = useState(false);

  async function handleProfile(displayName: string, year: string, bio: string, pfpUri?: string) {
    setLoading(true);
    const profile: UserProfile = {
      id: `user-${Date.now()}`,
      displayName,
      year,
      email: email ?? '',
      bio,
      pfpUrl: pfpUri,
    };
    await completeOnboarding(profile);
    setUser(profile);
    // No router.replace needed — AppContext user change triggers Stack remount in _layout.tsx
  }

  return (
    <ScreenWrapper scroll>
      <ProfileSetupForm onSubmit={handleProfile} loading={loading} />
    </ScreenWrapper>
  );
}
