import React from "react";
import { Pressable, StyleSheet, Text, View } from "react-native";
import type { AppScreen } from "../navigation/types";
import { palette, radii, shadows } from "../theme/palette";
import { useTheme } from "../theme/ThemeContext";

type Props = {
  screen: AppScreen;
  onNavigate: (screen: AppScreen) => void;
};

export default function BottomNav({ screen, onNavigate }: Props) {
  const { colors, isDark } = useTheme();
  const navItemTone = {
    backgroundColor: isDark ? "rgba(248,244,234,0.04)" : "rgba(255,255,255,0.18)",
    borderColor: colors.border
  };
  const navItemActiveTone = {
    backgroundColor: isDark ? "rgba(255,138,85,0.16)" : "rgba(232,111,58,0.14)",
    borderColor: isDark ? "rgba(255,138,85,0.46)" : "rgba(232,111,58,0.42)"
  };

  return (
    <View
      style={[
        styles.bottomNav,
        {
          backgroundColor: isDark ? "rgba(23, 27, 34, 0.96)" : "rgba(255, 249, 237, 0.97)",
          borderColor: colors.border
        }
      ]}
    >
      <Pressable style={[styles.navItem, navItemTone, screen === "feed" && navItemActiveTone]} onPress={() => onNavigate("feed")}>
        <Text style={[styles.navIcon, { color: colors.muted }, screen === "feed" && { color: colors.accent }]}>Home</Text>
        <Text style={[styles.navLabel, { color: colors.muted }, screen === "feed" && { color: colors.foreground }]}>Feed</Text>
      </Pressable>
      <Pressable style={[styles.navItem, navItemTone, screen === "explore" && navItemActiveTone]} onPress={() => onNavigate("explore")}>
        <Text style={[styles.navIcon, { color: colors.muted }, screen === "explore" && { color: colors.accent }]}>Find</Text>
        <Text style={[styles.navLabel, { color: colors.muted }, screen === "explore" && { color: colors.foreground }]}>Explore</Text>
      </Pressable>
      <Pressable style={[styles.navItem, navItemTone]} onPress={() => onNavigate("create")}>
        <View style={[styles.plusBubble, { backgroundColor: colors.foreground }]}>
          <Text style={[styles.plusText, { color: colors.background }]}>+</Text>
        </View>
      </Pressable>
      <Pressable style={[styles.navItem, navItemTone, screen === "messages" && navItemActiveTone]} onPress={() => onNavigate("messages")}>
        <Text style={[styles.navIcon, { color: colors.muted }, screen === "messages" && { color: colors.accent }]}>Chat</Text>
        <Text style={[styles.navLabel, { color: colors.muted }, screen === "messages" && { color: colors.foreground }]}>Chats</Text>
      </Pressable>
      <Pressable style={[styles.navItem, navItemTone, screen === "profile" && navItemActiveTone]} onPress={() => onNavigate("profile")}>
        <Text style={[styles.navIcon, { color: colors.muted }, screen === "profile" && { color: colors.accent }]}>Me</Text>
        <Text style={[styles.navLabel, { color: colors.muted }, screen === "profile" && { color: colors.foreground }]}>Profile</Text>
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  bottomNav: {
    position: "absolute",
    bottom: 14,
    left: 14,
    right: 14,
    backgroundColor: "rgba(255, 249, 237, 0.94)",
    borderWidth: 1,
    borderColor: "rgba(255,255,255,0.72)",
    borderRadius: radii.xl,
    flexDirection: "row",
    paddingBottom: 8,
    paddingTop: 8,
    ...shadows.raised
  },
  navItem: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    gap: 2,
    borderRadius: radii.lg,
    borderWidth: 1,
    borderColor: "rgba(127,117,104,0.18)",
    marginHorizontal: 2,
    paddingVertical: 5,
    backgroundColor: "rgba(255,255,255,0.18)"
  },
  navIcon: {
    fontSize: 10,
    color: palette.muted
  },
  navLabel: {
    fontSize: 11,
    color: palette.muted,
    fontWeight: "600"
  },
  navActive: {
    color: palette.accent
  },
  plusBubble: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: palette.foreground,
    marginTop: -24,
    alignItems: "center",
    justifyContent: "center",
    ...shadows.soft
  },
  plusText: {
    color: "white",
    fontSize: 24,
    lineHeight: 24,
    marginTop: -2
  }
});
