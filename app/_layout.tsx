import FontAwesome from '@expo/vector-icons/FontAwesome';
import { DarkTheme, DefaultTheme, ThemeProvider } from '@react-navigation/native';
import { useFonts } from 'expo-font';
import { Stack } from 'expo-router';
import * as SplashScreen from 'expo-splash-screen';
import { useEffect } from 'react';
import 'react-native-reanimated';

import { useColorScheme } from '@/components/useColorScheme';
import { AppProvider, useApp } from '../context/AppContext';
import { EventsProvider } from '../context/EventsContext';
import { ChatProvider } from '../context/ChatContext';
import { useOnboarding } from '../hooks/useOnboarding';

SplashScreen.preventAutoHideAsync();

export { ErrorBoundary } from 'expo-router';

export default function RootLayout() {
  const [loaded, error] = useFonts({
    SpaceMono: require('../assets/fonts/SpaceMono-Regular.ttf'),
    ...FontAwesome.font,
  });

  useEffect(() => {
    if (error) throw error;
  }, [error]);

  useEffect(() => {
    if (loaded) SplashScreen.hideAsync();
  }, [loaded]);

  if (!loaded) return null;

  return (
    <AppProvider>
      <EventsProvider>
        <ChatProvider>
          <RootLayoutNav />
        </ChatProvider>
      </EventsProvider>
    </AppProvider>
  );
}

function RootLayoutNav() {
  const colorScheme = useColorScheme();
  const { isLoading, isComplete, profile } = useOnboarding();
  const { setUser } = useApp();

  useEffect(() => {
    if (!isLoading && profile) setUser(profile);
  }, [isLoading, profile]);

  // Hold render until onboarding state is known — prevents redirect loop on web
  if (isLoading) return null;

  return (
    <ThemeProvider value={colorScheme === 'dark' ? DarkTheme : DefaultTheme}>
      <Stack initialRouteName={isComplete ? '(tabs)' : '(onboarding)'}>
        <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
        <Stack.Screen name="(onboarding)" options={{ headerShown: false }} />
        <Stack.Screen name="events/[id]/index" options={{ title: 'Event' }} />
        <Stack.Screen name="events/[id]/chat" options={{ title: 'Chat' }} />
        <Stack.Screen name="events/create" options={{ title: 'Create Event', presentation: 'modal' }} />
        <Stack.Screen name="moderation/report" options={{ title: 'Report', presentation: 'modal' }} />
      </Stack>
    </ThemeProvider>
  );
}
