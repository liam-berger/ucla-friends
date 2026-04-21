import { useRouter } from 'expo-router';
import { useState } from 'react';
import { Alert } from 'react-native';
import { EmailGateForm } from '../../components/onboarding/EmailGateForm';
import { ScreenWrapper } from '../../components/ui/ScreenWrapper';
import { signUpWithEmail, signInWithEmail } from '../../services/authService';

export default function EmailGateScreen() {
  const router = useRouter();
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
          [{ text: 'Continue', onPress: () => navigateToProfile(email) }]
        );
      } else {
        navigateToProfile(email);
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
      // After sign-in, user re-enters their display name (profile is local-only).
      navigateToProfile(email);
    } finally {
      setLoading(false);
    }
  }

  function navigateToProfile(email: string) {
    router.push({ pathname: '/(onboarding)/profile', params: { email } } as any);
  }

  return (
    <ScreenWrapper>
      <EmailGateForm onSignUp={handleSignUp} onSignIn={handleSignIn} loading={loading} />
    </ScreenWrapper>
  );
}
