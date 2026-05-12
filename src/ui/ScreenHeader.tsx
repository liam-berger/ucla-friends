import React from "react";
import { Pressable, StyleSheet, Text, View } from "react-native";
import { palette } from "../theme/palette";
import { useTheme } from "../theme/ThemeContext";

type Props = {
  title: string;
  onBack: () => void;
  rightLabel?: string;
};

export default function ScreenHeader({ title, onBack, rightLabel }: Props) {
  const { colors } = useTheme();

  return (
    <View style={[styles.screenHeader, { backgroundColor: colors.cream, borderColor: colors.border }]}>
      <Pressable onPress={onBack}>
        <Text style={[styles.backIcon, { color: colors.foreground }]}>{"<"}</Text>
      </Pressable>
      <Text style={[styles.screenTitle, { color: colors.foreground }]}>{title}</Text>
      {rightLabel ? <Text style={[styles.rightLabel, { color: colors.accent }]}>{rightLabel}</Text> : null}
    </View>
  );
}

const styles = StyleSheet.create({
  screenHeader: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderBottomWidth: 1,
    borderColor: palette.border,
    backgroundColor: "rgba(255, 249, 237, 0.88)"
  },
  backIcon: {
    fontSize: 24,
    color: palette.foreground,
    fontWeight: "700"
  },
  screenTitle: {
    fontSize: 16,
    color: palette.foreground,
    fontWeight: "700",
    flex: 1
  },
  rightLabel: {
    color: palette.accent,
    fontWeight: "700"
  }
});
