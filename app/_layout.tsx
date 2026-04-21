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
import { EventsProvider } from '../context/EventsContext';
import { ChatProvider } from '../context/ChatContext';
import { useOnboarding } from '../hooks/useOnboarding';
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
  const { isLoading, profile } = useOnboarding();
  const { user, setUser } = useApp();

  // Sync persisted profile into app context on first mount
  useEffect(() => {
    if (!isLoading && profile && !user) {
      setUser(profile);
    }
  }, [isLoading, profile, setUser]);

  // Handle deep links from Supabase email verification.
  // When the user taps the verification link, the OS opens the app with the
  // auth tokens in the URL fragment. Calling getSession() causes the Supabase
  // client to parse those tokens and establish an active session.
  useEffect(() => {
    function handleUrl({ url }: { url: string }) {
      if (!supabase) return;
      // Only process URLs that look like auth callbacks
      if (url.includes('access_token') || url.includes('type=signup') || url.includes('type=recovery')) {
        supabase.auth.getSession().catch(() => {
          // Non-fatal: session may already be valid or tokens may have expired
        });
      }
    }

    // App opened via deep link while already running
    const sub = Linking.addEventListener('url', handleUrl);

    // App cold-started from a deep link
    Linking.getInitialURL().then((url) => {
      if (url) handleUrl({ url });
    }).catch(() => {});

    return () => sub.remove();
  }, []);

  // Hold render until AsyncStorage + saved theme are both resolved
  if (isLoading) return null;

  const isAuthenticated = user !== null;

  return (
    <ThemeProvider value={colorScheme === 'dark' ? DarkTheme : DefaultTheme}>
      {/* key forces a full remount on sign-in/out — no redirect loop */}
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
      </Stack>
    </ThemeProvider>
  );
}
