import React from "react";
import { Pressable, StyleProp, StyleSheet, Text, ViewStyle } from "react-native";
import { palette, radii } from "../theme/palette";
import { useTheme } from "../theme/ThemeContext";

type Props = {
  label: string;
  onPress?: () => void;
  variant?: "primary" | "secondary" | "danger";
  disabled?: boolean;
  style?: StyleProp<ViewStyle>;
};

export default function AppButton({
  label,
  onPress,
  variant = "primary",
  disabled = false,
  style
}: Props) {
  const { colors } = useTheme();

  return (
    <Pressable
      onPress={onPress}
      disabled={disabled}
      style={[
        styles.buttonBase,
        variant === "primary" && { backgroundColor: colors.foreground, borderColor: colors.foreground },
        variant === "secondary" && { backgroundColor: colors.cream, borderColor: colors.border },
        variant === "danger" && styles.buttonDanger,
        disabled && styles.buttonDisabled,
        style
      ]}
    >
      <Text
        style={[
        styles.buttonText,
        variant === "primary" && { color: colors.background },
        variant === "secondary" && { color: colors.foreground },
        variant === "danger" && styles.buttonTextDanger
      ]}
      >
        {label}
      </Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  buttonBase: {
    marginTop: 10,
    borderRadius: radii.pill,
    paddingVertical: 13,
    alignItems: "center",
    borderWidth: 1
  },
  buttonPrimary: {
    backgroundColor: palette.foreground,
    borderColor: palette.foreground
  },
  buttonSecondary: {
    backgroundColor: palette.cream,
    borderColor: palette.border
  },
  buttonDanger: {
    backgroundColor: "#FCE8E4",
    borderColor: "#F3B8AF"
  },
  buttonDisabled: {
    opacity: 0.5
  },
  buttonText: {
    color: "#FFFFFF",
    fontWeight: "700"
  },
  buttonTextSecondary: {
    color: palette.foreground
  },
  buttonTextDanger: {
    color: palette.danger
  }
});
