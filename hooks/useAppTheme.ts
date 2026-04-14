import { Appearance, useColorScheme } from 'react-native';
import { useCallback } from 'react';
import { getItem, setItem } from '../services/storageService';

const THEME_KEY = 'friends_ucla:theme';

export function useAppTheme() {
  const colorScheme = useColorScheme() ?? 'light';

  const toggleTheme = useCallback(async () => {
    const next = colorScheme === 'light' ? 'dark' : 'light';
    Appearance.setColorScheme(next);
    await setItem(THEME_KEY, next);
  }, [colorScheme]);

  return { colorScheme, isDark: colorScheme === 'dark', toggleTheme };
}

export async function loadSavedTheme(): Promise<void> {
  const saved = await getItem<'light' | 'dark'>(THEME_KEY);
  if (saved) {
    Appearance.setColorScheme(saved);
  }
}
