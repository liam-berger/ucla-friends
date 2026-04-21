import { useRouter } from 'expo-router';
import { useState } from 'react';
import { Alert } from 'react-native';
import { EmailGateForm } from '../../components/onboarding/EmailGateForm';
import { ScreenWrapper } from '../../components/ui/ScreenWrapper';
import { signUpWithEmail, signInWithEmail } from '../../services/authService';
import { fetchProfileByEmail } from '../../services/profileService';
import { useApp } from '../../context/AppContext';
import { useOnboarding } from '../../context/OnboardingContext';

export default function EmailGateScreen() {
  const router = useRouter();
  const { setUser } = useApp();
  const { completeOnboarding } = useOnboarding();
  const [loading, setLoading] = useState(false);

  async function handleSignUp(email: string, password: string) {
    setLoading(true);
    try {
      const result = await signUpWithEmail(email, password);
      if (!result.success) {
        Alert.alert('Sign Up Failed', result.error);
        return;
      }
      if (result.verificationSent) {
        Alert.alert(
          'Check your email',
          `A verification link was sent to ${email}. You can continue setting up your profile now.`,
          [{ text: 'Continue', onPress: () => navigateToProfile(email, result.userId) }]
        );
      } else {
        navigateToProfile(email, result.userId);
      }
    } finally {
      setLoading(false);
    }
  }

  async function handleSignIn(email: string, password: string) {
    setLoading(true);
    try {
      const result = await signInWithEmail(email, password);
      if (!result.success) {
        Alert.alert('Login Failed', result.error);
        return;
      }

      // Returning user — try to restore their profile from Supabase
      const existingProfile = await fetchProfileByEmail(email);
      if (existingProfile) {
        await completeOnboarding(existingProfile);
        setUser(existingProfile);
        // AppContext user change triggers Stack remount → straight to tabs
        return;
      }

      // No saved profile found — user needs to set up their profile again
      navigateToProfile(email, result.userId);
    } finally {
      setLoading(false);
    }
  }

  function navigateToProfile(email: string, userId?: string) {
    router.push({
      pathname: '/(onboarding)/profile',
      params: { email, ...(userId ? { userId } : {}) },
    } as any);
  }

  return (
    <ScreenWrapper>
      <EmailGateForm onSignUp={handleSignUp} onSignIn={handleSignIn} loading={loading} />
    </ScreenWrapper>
  );
}
