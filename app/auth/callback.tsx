import { useRouter } from 'expo-router';
import { useEffect } from 'react';
import { ActivityIndicator, StyleSheet, Text, View } from 'react-native';
import { supabase } from '../../services/supabase';
import Colors from '../../constants/Colors';
import { FONT_SIZE, SPACING } from '../../constants/Layout';
import { useColorScheme } from '../../components/useColorScheme';

/**
 * This route is the `emailRedirectTo` target for Supabase email verification.
 * When the user taps the verification link, the OS opens the app at this route.
 * We refresh the Supabase session (which picks up the tokens from the URL
 * fragment), then navigate back to the main app.
 */
export default function AuthCallbackScreen() {
  const router = useRouter();
  const scheme = useColorScheme() ?? 'light';
  const colors = Colors[scheme];

  useEffect(() => {
    async function handleCallback() {
      if (supabase) {
        try {
          await supabase.auth.getSession();
        } catch {
          // Non-fatal: token may have expired or session is already valid
        }
      }
      // Navigate to the root — _layout.tsx will route to tabs or onboarding
      // based on auth state
      router.replace('/');
    }

    handleCallback();
  }, [router]);

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      <ActivityIndicator size="large" color={colors.primary} />
      <Text style={[styles.text, { color: colors.muted }]}>Verifying your email…</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    gap: SPACING.md,
  },
  text: {
    fontSize: FONT_SIZE.md,
  },
});
