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
import { loadSavedTheme } from '../hooks/useAppTheme';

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

  useEffect(() => {
    if (!isLoading && profile && !user) {
      setUser(profile);
    }
  }, [isLoading, profile, setUser]);

  // Hold until AsyncStorage + saved theme are both resolved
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
