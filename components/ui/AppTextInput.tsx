import React, { forwardRef, useState } from 'react';
import {
  StyleProp,
  StyleSheet,
  Text,
  TextInput,
  TextInputProps,
  View,
  ViewStyle,
} from 'react-native';
import Colors, { UCLA_BLUE, UCLA_BLUE_LIGHT } from '../../constants/Colors';
import { BORDER_RADIUS, FONT_SIZE, SPACING } from '../../constants/Layout';
import { useColorScheme } from '../useColorScheme';

interface AppTextInputProps extends TextInputProps {
  label?: string;
  error?: string;
  containerStyle?: StyleProp<ViewStyle>;
}

export const AppTextInput = forwardRef<TextInput, AppTextInputProps>(
  function AppTextInput({ label, error, containerStyle, style, onFocus, onBlur, ...rest }, ref) {
    const scheme = useColorScheme() ?? 'light';
    const colors = Colors[scheme];
    const focusColor = scheme === 'dark' ? UCLA_BLUE_LIGHT : UCLA_BLUE;
    const [focused, setFocused] = useState(false);

    const borderColor = error ? '#d32f2f' : focused ? focusColor : colors.border;
    const borderWidth = focused || error ? 1.5 : 1;

    return (
      <View style={[styles.container, containerStyle]}>
        {label ? <Text style={[styles.label, { color: colors.text }]}>{label}</Text> : null}
        <TextInput
          ref={ref}
          placeholderTextColor={colors.muted}
          onFocus={(e) => { setFocused(true); onFocus?.(e); }}
          onBlur={(e) => { setFocused(false); onBlur?.(e); }}
          style={[
            styles.input,
            {
              backgroundColor: colors.inputBackground,
              color: colors.text,
              borderColor,
              borderWidth,
            },
            style,
          ]}
          {...rest}
        />
        {error ? <Text style={styles.error}>{error}</Text> : null}
      </View>
    );
  }
);

const styles = StyleSheet.create({
  container: {
    gap: SPACING.xs,
  },
  label: {
    fontSize: FONT_SIZE.sm,
    fontWeight: '600',
  },
  input: {
    borderRadius: BORDER_RADIUS.md,
    paddingVertical: SPACING.sm + 3,
    paddingHorizontal: SPACING.md,
    fontSize: FONT_SIZE.md,
    minHeight: 46,
  },
  error: {
    fontSize: FONT_SIZE.xs,
    color: '#d32f2f',
    marginTop: 1,
  },
});
