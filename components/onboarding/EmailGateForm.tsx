import React, { useRef, useState } from 'react';
import { Pressable, StyleSheet, Text, TextInput, View } from 'react-native';
import { FontAwesome } from '@expo/vector-icons';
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
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});

  const passwordRef = useRef<TextInput>(null);
  const confirmRef = useRef<TextInput>(null);

  function switchMode(next: 'signup' | 'login') {
    setMode(next);
    setErrors({});
    setPassword('');
    setConfirm('');
    setShowPassword(false);
    setShowConfirm(false);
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

      {/* Tab switcher */}
      <View style={[styles.tabs, { backgroundColor: colors.surfaceVariant }]}>
        {(['signup', 'login'] as const).map((m) => {
          const active = mode === m;
          return (
            <Pressable
              key={m}
              style={[styles.tab, active && { backgroundColor: colors.surface, shadowOpacity: 0.08 }]}
              onPress={() => switchMode(m)}
              accessibilityRole="tab"
              accessibilityState={{ selected: active }}
            >
              <Text style={[styles.tabLabel, { color: active ? colors.text : colors.muted }]}>
                {m === 'signup' ? 'Create Account' : 'Log In'}
              </Text>
            </Pressable>
          );
        })}
      </View>

      {/* Form */}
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
          onSubmitEditing={() => passwordRef.current?.focus()}
        />

        {/* Password with show/hide toggle */}
        <View>
          <AppTextInput
            ref={passwordRef}
            label="Password"
            placeholder={isLogin ? 'Your password' : 'At least 8 characters'}
            value={password}
            onChangeText={(t) => { setPassword(t); setErrors((p) => ({ ...p, password: '' })); }}
            error={errors.password}
            secureTextEntry={!showPassword}
            returnKeyType={isLogin ? 'done' : 'next'}
            onSubmitEditing={isLogin ? handleSubmit : () => confirmRef.current?.focus()}
          />
          <Pressable
            onPress={() => setShowPassword((v) => !v)}
            style={styles.eyeButton}
            accessibilityLabel={showPassword ? 'Hide password' : 'Show password'}
          >
            <FontAwesome name={showPassword ? 'eye-slash' : 'eye'} size={16} color={colors.muted} />
          </Pressable>
        </View>

        {!isLogin && (
          <View>
            <AppTextInput
              ref={confirmRef}
              label="Confirm Password"
              placeholder="Re-enter password"
              value={confirm}
              onChangeText={(t) => { setConfirm(t); setErrors((p) => ({ ...p, confirm: '' })); }}
              error={errors.confirm}
              secureTextEntry={!showConfirm}
              returnKeyType="done"
              onSubmitEditing={handleSubmit}
            />
            <Pressable
              onPress={() => setShowConfirm((v) => !v)}
              style={styles.eyeButton}
              accessibilityLabel={showConfirm ? 'Hide password' : 'Show password'}
            >
              <FontAwesome name={showConfirm ? 'eye-slash' : 'eye'} size={16} color={colors.muted} />
            </Pressable>
          </View>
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
  eyeButton: {
    position: 'absolute',
    right: SPACING.md,
    // Anchor from top so the icon stays centred on the input even when
    // an error message adds height below it.
    // label ~18 + gap 4 + (inputMinHeight 46 / 2) - (pressable ~24 / 2) ≈ 33
    top: 33,
    padding: 4,
  },
  hint: {
    fontSize: FONT_SIZE.xs,
    textAlign: 'center',
  },
});
