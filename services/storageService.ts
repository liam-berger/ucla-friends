import AsyncStorage from '@react-native-async-storage/async-storage';

export const STORAGE_KEYS = {
  ONBOARDING_COMPLETE: 'friends_ucla:onboarding_complete',
  USER_PROFILE: 'friends_ucla:user_profile',
  LOCAL_EVENTS: 'friends_ucla:local_events',
  JOINED_IDS: 'friends_ucla:joined_ids',
  LOCAL_REPORTS: 'friends_ucla:local_reports',
} as const;

export async function getItem<T>(key: string): Promise<T | null> {
  try {
    const raw = await AsyncStorage.getItem(key);
    if (raw === null) return null;
    return JSON.parse(raw) as T;
  } catch {
    return null;
  }
}

export async function setItem<T>(key: string, value: T): Promise<void> {
  try {
    await AsyncStorage.setItem(key, JSON.stringify(value));
  } catch {
    // silent fail — callers handle missing persistence gracefully
  }
}

export async function removeItem(key: string): Promise<void> {
  try {
    await AsyncStorage.removeItem(key);
  } catch {
    // silent fail
  }
}

export async function clearAll(): Promise<void> {
  try {
    await AsyncStorage.multiRemove(Object.values(STORAGE_KEYS));
  } catch {
    // silent fail
  }
}
