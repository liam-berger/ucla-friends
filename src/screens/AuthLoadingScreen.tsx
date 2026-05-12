import React from "react";
import { StyleSheet, Text, View } from "react-native";
import { palette } from "../theme/palette";

export default function AuthLoadingScreen() {
  return (
    <View style={styles.centerWrap}>
      <View style={styles.logoBubble}>
        <Text style={styles.logoEmoji}>🤝</Text>
      </View>
      <Text style={styles.brandTitle}>friends</Text>
      <Text style={styles.brandSubtitle}>Restoring your UCLA session...</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  centerWrap: {
    flex: 1,
    justifyContent: "center",
    paddingHorizontal: 24,
    gap: 10
  },
  logoBubble: {
    width: 82,
    height: 82,
    borderRadius: 24,
    alignSelf: "center",
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: palette.primary
  },
  logoEmoji: {
    fontSize: 40
  },
  brandTitle: {
    textAlign: "center",
    fontSize: 48,
    fontWeight: "900",
    color: palette.primary,
    marginTop: 4
  },
  brandSubtitle: {
    textAlign: "center",
    color: palette.muted,
    marginBottom: 18
  }
});
