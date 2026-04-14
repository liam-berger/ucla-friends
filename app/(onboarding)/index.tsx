import { useRouter } from 'expo-router';
import { useState } from 'react';
import { Alert } from 'react-native';
import { EmailGateForm } from '../../components/onboarding/EmailGateForm';
import { ScreenWrapper } from '../../components/ui/ScreenWrapper';
import { signUpWithEmail } from '../../services/authService';

export default function EmailGateScreen() {
  const router = useRouter();
  const [loading, setLoading] = useState(false);

  async function handleSubmit(email: string, password: string) {
    setLoading(true);
    const result = await signUpWithEmail(email, password);
    setLoading(false);

    if (!result.success) {
      Alert.alert('Sign Up Failed', result.error);
      return;
    }

    if (result.verificationSent) {
      Alert.alert(
        'Check your email',
        `A verification link was sent to ${email}. You can continue setting up your profile now.`,
        [{ text: 'Continue', onPress: () => navigate(email) }]
      );
    } else {
      navigate(email);
    }
  }

  function navigate(email: string) {
    router.push({ pathname: '/(onboarding)/profile', params: { email } } as any);
  }

  return (
    <ScreenWrapper>
      <EmailGateForm onSubmit={handleSubmit} loading={loading} />
    </ScreenWrapper>
  );
}
