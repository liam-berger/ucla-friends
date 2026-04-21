import React, { useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { AppTextInput } from '../ui/AppTextInput';
import { Button } from '../ui/Button';
import Colors, { UCLA_BLUE, UCLA_GOLD } from '../../constants/Colors';
import { BORDER_RADIUS, FONT_SIZE, SPACING } from '../../constants/Layout';
import { useColorScheme } from '../useColorScheme';

interface EmailGateFormProps {
  onSignUp: (email: string, password: string) => void;
  onSignIn: (email: string, password: string) => void;
  loading?: boolean;
}

function isEduEmail(email: string) {
  return /^[^\s@]+@[^\s@]+\.edu$/i.test(email.trim());
}

export function EmailGateForm({ onSignUp, onSignIn, loading = false }: EmailGateFormProps) {
  const scheme = useColorScheme() ?? 'light';
  const colors = Colors[scheme];

  const [mode, setMode] = useState<'signup' | 'login'>('signup');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirm, setConfirm] = useState('');
  const [errors, setErrors] = useState<Record<string, string>>({});

  function switchMode(next: 'signup' | 'login') {
    setMode(next);
    setErrors({});
    setConfirm('');
  }

  function validate() {
    const e: Record<string, string> = {};
    if (!isEduEmail(email)) e.email = 'Please enter a valid .edu email address.';
    if (password.length < 8) e.password = 'Password must be at least 8 characters.';
    if (mode === 'signup' && password !== confirm) e.confirm = 'Passwords do not match.';
    return e;
  }

  function handleSubmit() {
    const e = validate();
    if (Object.keys(e).length > 0) { setErrors(e); return; }
    const trimmedEmail = email.trim().toLowerCase();
    if (mode === 'signup') {
      onSignUp(trimmedEmail, password);
    } else {
      onSignIn(trimmedEmail, password);
    }
  }

  const isLogin = mode === 'login';

  return (
    <View style={styles.container}>
      {/* Wordmark */}
      <View style={styles.header}>
        <Text style={styles.wordmark}>
          <Text style={{ color: UCLA_BLUE }}>UCLA </Text>
          <Text style={{ color: UCLA_GOLD }}>Friends</Text>
        </Text>
        <Text style={[styles.tagline, { color: colors.muted }]}>Find your people. Make plans.</Text>
      </View>

      {/* Login / Sign-up tab switcher */}
      <View style={[styles.tabs, { backgroundColor: colors.surfaceVariant }]}>
        <Pressable
          style={[
            styles.tab,
            !isLogin && { backgroundColor: colors.surface, shadowOpacity: 0.08 },
          ]}
          onPress={() => switchMode('signup')}
          accessibilityRole="tab"
          accessibilityState={{ selected: !isLogin }}
        >
          <Text style={[styles.tabLabel, { color: !isLogin ? colors.text : colors.muted }]}>
            Create Account
          </Text>
        </Pressable>
        <Pressable
          style={[
            styles.tab,
            isLogin && { backgroundColor: colors.surface, shadowOpacity: 0.08 },
          ]}
          onPress={() => switchMode('login')}
          accessibilityRole="tab"
          accessibilityState={{ selected: isLogin }}
        >
          <Text style={[styles.tabLabel, { color: isLogin ? colors.text : colors.muted }]}>
            Log In
          </Text>
        </Pressable>
      </View>

      {/* Form fields */}
      <View style={styles.form}>
        <AppTextInput
          label="Campus Email"
          placeholder="you@ucla.edu"
          value={email}
          onChangeText={(t) => { setEmail(t); setErrors((p) => ({ ...p, email: '' })); }}
          error={errors.email}
          keyboardType="email-address"
          autoCapitalize="none"
          autoCorrect={false}
          returnKeyType="next"
        />

        <AppTextInput
          label="Password"
          placeholder={isLogin ? 'Your password' : 'At least 8 characters'}
          value={password}
          onChangeText={(t) => { setPassword(t); setErrors((p) => ({ ...p, password: '' })); }}
          error={errors.password}
          secureTextEntry
          returnKeyType={isLogin ? 'done' : 'next'}
          onSubmitEditing={isLogin ? handleSubmit : undefined}
        />

        {/* Confirm password only shown during sign-up */}
        {!isLogin && (
          <AppTextInput
            label="Confirm Password"
            placeholder="Re-enter password"
            value={confirm}
            onChangeText={(t) => { setConfirm(t); setErrors((p) => ({ ...p, confirm: '' })); }}
            error={errors.confirm}
            secureTextEntry
            returnKeyType="done"
            onSubmitEditing={handleSubmit}
          />
        )}

        <Button
          label={isLogin ? 'Log In' : 'Continue'}
          onPress={handleSubmit}
          loading={loading}
          fullWidth
        />

        {!isLogin && (
          <Text style={[styles.hint, { color: colors.muted }]}>
            Any .edu email works during beta.
          </Text>
        )}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: 'center',
    padding: SPACING.xl,
    gap: SPACING.xl,
  },
  header: {
    alignItems: 'center',
    gap: SPACING.sm,
  },
  wordmark: {
    fontSize: 38,
    fontWeight: '800',
    letterSpacing: -1,
  },
  tagline: {
    fontSize: FONT_SIZE.md,
  },
  tabs: {
    flexDirection: 'row',
    borderRadius: BORDER_RADIUS.md,
    padding: 3,
  },
  tab: {
    flex: 1,
    paddingVertical: SPACING.sm,
    borderRadius: BORDER_RADIUS.md - 2,
    alignItems: 'center',
    // shadow visible only on active tab (iOS)
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowRadius: 2,
    shadowOpacity: 0,
    elevation: 1,
  },
  tabLabel: {
    fontSize: FONT_SIZE.sm,
    fontWeight: '600',
  },
  form: {
    gap: SPACING.md,
  },
  hint: {
    fontSize: FONT_SIZE.xs,
    textAlign: 'center',
  },
});
