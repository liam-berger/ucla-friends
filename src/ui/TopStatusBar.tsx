import React from "react";
import { StyleSheet, Text, View } from "react-native";
import { palette } from "../theme/palette";

export default function TopStatusBar() {
  return (
    <View style={styles.statusRow}>
      <Text style={styles.statusText}>9:41</Text>
      <Text style={styles.statusText}>UCLA</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  statusRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    paddingHorizontal: 20,
    paddingTop: 8,
    paddingBottom: 6
  },
  statusText: {
    fontSize: 12,
    color: palette.foreground,
    fontWeight: "700"
  }
});
