import React from 'react';
import {
  ActivityIndicator,
  Platform,
  Pressable,
  StyleProp,
  StyleSheet,
  Text,
  ViewStyle,
} from 'react-native';
import * as Haptics from 'expo-haptics';
import { UCLA_BLUE, UCLA_BLUE_LIGHT } from '../../constants/Colors';
import { BORDER_RADIUS, FONT_SIZE, SPACING } from '../../constants/Layout';
import { useColorScheme } from '../useColorScheme';

type Variant = 'primary' | 'secondary' | 'danger' | 'ghost';

interface ButtonProps {
  label: string;
  onPress: () => void;
  variant?: Variant;
  loading?: boolean;
  disabled?: boolean;
  style?: StyleProp<ViewStyle>;
  fullWidth?: boolean;
}

export function Button({
  label,
  onPress,
  variant = 'primary',
  loading = false,
  disabled = false,
  style,
  fullWidth = false,
}: ButtonProps) {
  const scheme = useColorScheme() ?? 'light';
  const primary = scheme === 'dark' ? UCLA_BLUE_LIGHT : UCLA_BLUE;
  const isDisabled = disabled || loading;

  async function handlePress() {
    if (isDisabled) return;
    try { await Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light); } catch {}
    onPress();
  }

  const bgColor: Record<Variant, string> = {
    primary: primary,
    secondary: 'transparent',
    danger: '#d32f2f',
    ghost: 'transparent',
  };

  const labelColor: Record<Variant, string> = {
    primary: '#fff',
    secondary: primary,
    danger: '#fff',
    ghost: primary,
  };

  return (
    <Pressable
      onPress={handlePress}
      disabled={isDisabled}
      style={({ pressed }) => [
        styles.base,
        { backgroundColor: bgColor[variant] },
        variant === 'secondary' && { borderWidth: 1.5, borderColor: primary },
        fullWidth && styles.fullWidth,
        isDisabled && styles.disabled,
        pressed && !isDisabled && { opacity: 0.78 },
        style,
      ]}
    >
      {loading ? (
        <ActivityIndicator color={variant === 'primary' || variant === 'danger' ? '#fff' : primary} size="small" />
      ) : (
        <Text style={[styles.label, { color: labelColor[variant] }]}>{label}</Text>
      )}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  base: {
    paddingVertical: SPACING.sm + 3,
    paddingHorizontal: SPACING.lg,
    borderRadius: BORDER_RADIUS.md,
    alignItems: 'center',
    justifyContent: 'center',
    minHeight: 46,
    ...(Platform.OS === 'web' ? { cursor: 'pointer' as any, userSelect: 'none' as any } : {}),
  },
  fullWidth: {
    alignSelf: 'stretch',
  },
  disabled: {
    opacity: 0.4,
  },
  label: {
    fontSize: FONT_SIZE.md,
    fontWeight: '600',
    letterSpacing: 0.1,
  },
});
