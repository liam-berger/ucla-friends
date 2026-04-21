import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { UserProfile } from '../types/models';
import { clearAll, getItem, setItem, STORAGE_KEYS } from '../services/storageService';

interface OnboardingContextValue {
  isLoading: boolean;
  isComplete: boolean;
  profile: UserProfile | null;
  completeOnboarding: (profile: UserProfile) => Promise<void>;
  resetOnboarding: () => Promise<void>;
}

const OnboardingContext = createContext<OnboardingContextValue>({
  isLoading: true,
  isComplete: false,
  profile: null,
  completeOnboarding: async () => {},
  resetOnboarding: async () => {},
});

export function OnboardingProvider({ children }: { children: React.ReactNode }) {
  const [isLoading, setIsLoading] = useState(true);
  const [isComplete, setIsComplete] = useState(false);
  const [profile, setProfile] = useState<UserProfile | null>(null);

  useEffect(() => {
    async function load() {
      const complete = await getItem<boolean>(STORAGE_KEYS.ONBOARDING_COMPLETE);
      const saved = await getItem<UserProfile>(STORAGE_KEYS.USER_PROFILE);
      setIsComplete(!!complete);
      setProfile(saved);
      setIsLoading(false);
    }
    load();
  }, []);

  const completeOnboarding = useCallback(async (p: UserProfile) => {
    await setItem(STORAGE_KEYS.USER_PROFILE, p);
    await setItem(STORAGE_KEYS.ONBOARDING_COMPLETE, true);
    setProfile(p);
    setIsComplete(true);
  }, []);

  const resetOnboarding = useCallback(async () => {
    await clearAll();
    setProfile(null);
    setIsComplete(false);
  }, []);

  return (
    <OnboardingContext.Provider value={{ isLoading, isComplete, profile, completeOnboarding, resetOnboarding }}>
      {children}
    </OnboardingContext.Provider>
  );
}

export function useOnboarding() {
  return useContext(OnboardingContext);
}
