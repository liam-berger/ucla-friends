import React from "react";
import { Pressable, ScrollView, StyleSheet, Text, TextInput, View } from "react-native";
import { getReportReasonLabel, REPORT_REASONS } from "../domain/moderation";
import { palette } from "../theme/palette";
import type { ModerationEntry, ReportReason } from "../types";
import AppButton from "../ui/AppButton";
import ScreenHeader from "../ui/ScreenHeader";

type Props = {
  target: Pick<ModerationEntry, "targetType" | "targetId" | "targetLabel"> | null;
  reason: ReportReason | null;
  notes: string;
  isSaving: boolean;
  alreadyReported: boolean;
  onBack: () => void;
  onChangeReason: (reason: ReportReason) => void;
  onChangeNotes: (notes: string) => void;
  onSubmit: () => void;
};

export default function ReportScreen({
  target,
  reason,
  notes,
  isSaving,
  alreadyReported,
  onBack,
  onChangeReason,
  onChangeNotes,
  onSubmit
}: Props) {
  return (
    <>
      <ScreenHeader title="Report" onBack={onBack} />

      <ScrollView style={styles.contentArea} contentContainerStyle={styles.contentPadding}>
        <View style={styles.targetCard}>
          <Text style={styles.eyebrow}>{target?.targetType === "user" ? "User" : "Event"}</Text>
          <Text style={styles.targetTitle}>{target?.targetLabel ?? "No target selected"}</Text>
        </View>

        <Text style={styles.sectionTitle}>Reason</Text>
        <View style={styles.reasonWrap}>
          {REPORT_REASONS.map((item) => (
            <Pressable
              key={item.value}
              onPress={() => onChangeReason(item.value)}
              style={[styles.reasonChip, reason === item.value && styles.reasonChipActive]}
            >
              <Text style={[styles.reasonText, reason === item.value && styles.reasonTextActive]}>
                {getReportReasonLabel(item.value)}
              </Text>
            </Pressable>
          ))}
        </View>

        <Text style={styles.sectionTitle}>Notes</Text>
        <TextInput
          value={notes}
          onChangeText={onChangeNotes}
          multiline
          style={styles.notesInput}
          placeholder="Add details for moderators..."
          placeholderTextColor={palette.muted}
        />

        <AppButton
          label={alreadyReported ? "Report Already Submitted" : isSaving ? "Submitting..." : "Submit Report"}
          variant="danger"
          onPress={onSubmit}
          disabled={isSaving || !target || !reason || alreadyReported}
        />
        {alreadyReported ? (
          <Text style={styles.helperText}>You can only submit one open report for this user or event.</Text>
        ) : null}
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
  targetCard: {
    backgroundColor: palette.card,
    borderColor: palette.border,
    borderWidth: 1,
    borderRadius: 14,
    padding: 14
  },
  eyebrow: {
    color: palette.muted,
    fontSize: 11,
    fontWeight: "800",
    textTransform: "uppercase"
  },
  targetTitle: {
    color: palette.foreground,
    fontSize: 20,
    fontWeight: "900",
    marginTop: 4
  },
  sectionTitle: {
    color: palette.foreground,
    fontSize: 14,
    fontWeight: "800",
    marginTop: 8
  },
  reasonWrap: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 8
  },
  reasonChip: {
    backgroundColor: "#FFFFFF",
    borderColor: palette.border,
    borderWidth: 1,
    borderRadius: 999,
    paddingHorizontal: 12,
    paddingVertical: 8
  },
  reasonChipActive: {
    backgroundColor: palette.primary,
    borderColor: palette.primary
  },
  reasonText: {
    color: palette.foreground,
    fontSize: 12,
    fontWeight: "700"
  },
  reasonTextActive: {
    color: "#FFFFFF"
  },
  notesInput: {
    minHeight: 120,
    backgroundColor: palette.input,
    borderColor: palette.border,
    borderWidth: 1,
    borderRadius: 12,
    paddingHorizontal: 12,
    paddingVertical: 11,
    color: palette.foreground,
    textAlignVertical: "top"
  },
  helperText: {
    color: palette.muted,
    fontSize: 12,
    textAlign: "center"
  }
});
