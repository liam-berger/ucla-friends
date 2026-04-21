import { useRouter } from 'expo-router';
import { useEffect, useState } from 'react';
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
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    async function handleCallback() {
      if (supabase) {
        try {
          const { data } = await supabase.auth.getSession();
          if (!data.session) {
            // Link expired or already used — stay on this screen with an error
            // for 2 s, then fall through to onboarding so the user can re-auth.
            setFailed(true);
            await new Promise((r) => setTimeout(r, 2000));
          }
        } catch {
          setFailed(true);
          await new Promise((r) => setTimeout(r, 2000));
        }
      }
      router.replace('/');
    }

    handleCallback();
  }, [router]);

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      {failed ? (
        <Text style={[styles.text, { color: '#d32f2f' }]}>
          Verification link expired or already used. Please sign in again.
        </Text>
      ) : (
        <>
          <ActivityIndicator size="large" color={colors.primary} />
          <Text style={[styles.text, { color: colors.muted }]}>Verifying your email…</Text>
        </>
      )}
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
