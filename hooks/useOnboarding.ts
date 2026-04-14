import { useEffect, useState } from 'react';
import { UserProfile } from '../types/models';
import { clearAll, getItem, setItem, STORAGE_KEYS } from '../services/storageService';

interface OnboardingState {
  isLoading: boolean;
  isComplete: boolean;
  profile: UserProfile | null;
}

export function useOnboarding() {
  const [state, setState] = useState<OnboardingState>({
    isLoading: true,
    isComplete: false,
    profile: null,
  });

  useEffect(() => {
    async function check() {
      const complete = await getItem<boolean>(STORAGE_KEYS.ONBOARDING_COMPLETE);
      const profile = await getItem<UserProfile>(STORAGE_KEYS.USER_PROFILE);
      setState({ isLoading: false, isComplete: !!complete, profile });
    }
    check();
  }, []);

  async function completeOnboarding(profile: UserProfile) {
    await setItem(STORAGE_KEYS.USER_PROFILE, profile);
    await setItem(STORAGE_KEYS.ONBOARDING_COMPLETE, true);
    setState({ isLoading: false, isComplete: true, profile });
  }

  async function resetOnboarding() {
    await clearAll();
    setState({ isLoading: false, isComplete: false, profile: null });
  }

  return { ...state, completeOnboarding, resetOnboarding };
}
