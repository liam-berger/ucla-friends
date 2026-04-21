import FontAwesome from '@expo/vector-icons/FontAwesome';
import { DarkTheme, DefaultTheme, ThemeProvider } from '@react-navigation/native';
import { useFonts } from 'expo-font';
import * as Linking from 'expo-linking';
import { Stack } from 'expo-router';
import * as SplashScreen from 'expo-splash-screen';
import { useEffect } from 'react';
import 'react-native-reanimated';
import { useColorScheme } from '@/components/useColorScheme';
import { AppProvider, useApp } from '../context/AppContext';
import { OnboardingProvider, useOnboarding } from '../context/OnboardingContext';
import { EventsProvider } from '../context/EventsContext';
import { ChatProvider } from '../context/ChatContext';
import { loadSavedTheme } from '../hooks/useAppTheme';
import { supabase } from '../services/supabase';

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
    if (loaded) {
      loadSavedTheme().finally(() => SplashScreen.hideAsync());
    }
  }, [loaded]);

  if (!loaded) return null;

  return (
    <AppProvider>
      <OnboardingProvider>
        <EventsProvider>
          <ChatProvider>
            <RootLayoutNav />
          </ChatProvider>
        </EventsProvider>
      </OnboardingProvider>
    </AppProvider>
  );
}

function RootLayoutNav() {
  const colorScheme = useColorScheme();
  const { isLoading, profile } = useOnboarding();
  const { user, setUser } = useApp();

  // On cold start, restore persisted profile into AppContext.
  // useOnboarding is now a shared context, so this is the single source of truth.
  useEffect(() => {
    if (!isLoading && profile && !user) {
      setUser(profile);
    }
  }, [isLoading, profile, user, setUser]);

  // Deep links for email verification are handled by /auth/callback.
  // For cold-start deep links with auth tokens, refresh the Supabase session.
  useEffect(() => {
    function handleUrl({ url }: { url: string }) {
      if (!supabase) return;
      if (url.includes('access_token') || url.includes('type=signup') || url.includes('type=recovery')) {
        supabase.auth.getSession().catch(() => {});
      }
    }

    const sub = Linking.addEventListener('url', handleUrl);
    Linking.getInitialURL().then((url) => {
      if (url) handleUrl({ url });
    }).catch(() => {});

    return () => sub.remove();
  }, []);

  if (isLoading) return null;

  const isAuthenticated = user !== null;

  return (
    <ThemeProvider value={colorScheme === 'dark' ? DarkTheme : DefaultTheme}>
      <Stack
        key={isAuthenticated ? 'authed' : 'unauthed'}
        initialRouteName={isAuthenticated ? '(tabs)' : '(onboarding)'}
      >
        <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
        <Stack.Screen name="(onboarding)" options={{ headerShown: false }} />
        <Stack.Screen name="events/[id]/index" options={{ title: 'Event Details' }} />
        <Stack.Screen name="events/[id]/chat" options={{ title: 'Chat' }} />
        <Stack.Screen name="events/create" options={{ title: 'New Event', presentation: 'modal' }} />
        <Stack.Screen name="moderation/report" options={{ title: 'Report', presentation: 'modal' }} />
        <Stack.Screen name="auth/callback" options={{ headerShown: false }} />
      </Stack>
    </ThemeProvider>
  );
}
