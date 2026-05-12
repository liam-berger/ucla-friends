import React from "react";
import { ScrollView, StyleSheet, Text, View } from "react-native";
import { getReportReasonLabel, isReportReason } from "../domain/moderation";
import { palette } from "../theme/palette";
import type { ModerationEntry } from "../types";
import ScreenHeader from "../ui/ScreenHeader";

type Props = {
  entries: ModerationEntry[];
  onBack: () => void;
};

export default function ModerationQueueScreen({ entries, onBack }: Props) {
  return (
    <>
      <ScreenHeader title="Moderation Queue" onBack={onBack} />

      <ScrollView style={styles.contentArea} contentContainerStyle={styles.contentPadding}>
        {entries.map((entry) => (
          <View key={entry.id} style={styles.reportCard}>
            <View style={styles.reportHeader}>
              <Text style={styles.reportType}>{entry.targetType}</Text>
              <Text style={styles.status}>{entry.status}</Text>
            </View>
            <Text style={styles.target}>{entry.targetLabel}</Text>
            <Text style={styles.meta}>
              Reason: {isReportReason(entry.reportReason) ? getReportReasonLabel(entry.reportReason) : entry.reportReason}
            </Text>
            {entry.notes ? <Text style={styles.notes}>{entry.notes}</Text> : null}
            <Text style={styles.meta}>Submitted by {entry.submittedBy}</Text>
          </View>
        ))}

        {entries.length === 0 ? <Text style={styles.empty}>No reports yet.</Text> : null}
      </ScrollView>
    </>
  );
}

const styles = StyleSheet.create({
  contentArea: {
    flex: 1
  },
  contentPadding: {
    paddingHorizontal: 16,
    paddingBottom: 110,
    gap: 10
  },
  reportCard: {
    backgroundColor: palette.card,
    borderWidth: 1,
    borderColor: palette.border,
    borderRadius: 14,
    padding: 14,
    gap: 5
  },
  reportHeader: {
    flexDirection: "row",
    justifyContent: "space-between"
  },
  reportType: {
    color: palette.primary,
    fontSize: 11,
    fontWeight: "900",
    textTransform: "uppercase"
  },
  status: {
    color: "#B45309",
    fontSize: 11,
    fontWeight: "800",
    textTransform: "uppercase"
  },
  target: {
    color: palette.foreground,
    fontSize: 18,
    fontWeight: "900"
  },
  meta: {
    color: palette.muted,
    fontSize: 12
  },
  notes: {
    color: palette.foreground,
    lineHeight: 18
  },
  empty: {
    color: palette.muted,
    textAlign: "center",
    marginTop: 20
  }
});
