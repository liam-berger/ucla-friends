import { useRouter } from 'expo-router';
import { EmailGateForm } from '../../components/onboarding/EmailGateForm';
import { ScreenWrapper } from '../../components/ui/ScreenWrapper';

export default function EmailGateScreen() {
  const router = useRouter();

  function handleEmail(email: string) {
    router.push({ pathname: '/(onboarding)/profile', params: { email } } as any);
  }

  return (
    <ScreenWrapper>
      <EmailGateForm onSubmit={handleEmail} />
    </ScreenWrapper>
  );
}
