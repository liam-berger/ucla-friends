import React, { useMemo, useState } from "react";
import { Pressable, StyleSheet, Text, TextInput, View } from "react-native";
import { EventItem, ModerationEntry } from "../types";

type Props = {
  userName: string;
  events: EventItem[];
  history: ModerationEntry[];
  onSubmit: (entry: Omit<ModerationEntry, "id" | "submittedBy" | "createdAt">) => void;
};

type Target = {
  id: string;
  label: string;
  type: "user" | "event";
};

export default function SafetyPanel({ userName, events, history, onSubmit }: Props) {
  const targets = useMemo<Target[]>(() => {
    const users = Array.from(new Set(events.flatMap((event) => [event.hostName, ...event.attendees]))).map((name) => ({
      id: `user-${name.toLowerCase()}`,
      label: name,
      type: "user" as const
    }));

    const eventTargets = events.map((event) => ({
      id: event.id,
      label: event.title,
      type: "event" as const
    }));

    return [...users, ...eventTargets];
  }, [events]);

  const [targetId, setTargetId] = useState<string>(targets[0]?.id ?? "");
  const [rating, setRating] = useState<number>(5);
  const [reason, setReason] = useState("");

  const selectedTarget = targets.find((target) => target.id === targetId);

  return (
    <View style={styles.card}>
      <Text style={styles.title}>Trust & Safety</Text>
      <Text style={styles.subtitle}>Rate good interactions and report unsafe behavior.</Text>

      <View style={styles.row}>
        {targets.map((target) => (
          <Pressable
            key={target.id}
            onPress={() => setTargetId(target.id)}
            style={[styles.pill, targetId === target.id && styles.pillActive]}
          >
            <Text style={[styles.pillText, targetId === target.id && styles.pillTextActive]}>
              {target.type === "user" ? `User: ${target.label}` : `Event: ${target.label}`}
            </Text>
          </Pressable>
        ))}
      </View>

      <View style={styles.row}>
        {[1, 2, 3, 4, 5].map((value) => (
          <Pressable
            key={value}
            onPress={() => setRating(value)}
            style={[styles.starPill, rating === value && styles.starPillActive]}
          >
            <Text style={[styles.starText, rating === value && styles.starTextActive]}>{value}</Text>
          </Pressable>
        ))}
      </View>

      <TextInput
        style={styles.input}
        placeholder="Optional report reason (e.g., no-show, harassment, unsafe location)"
        placeholderTextColor="#6B7280"
        value={reason}
        onChangeText={setReason}
        multiline
      />

      <Pressable
        style={[styles.submitButton, !selectedTarget && styles.disabled]}
        disabled={!selectedTarget}
        onPress={() => {
          if (!selectedTarget) return;
          onSubmit({
            targetType: selectedTarget.type,
            targetId: selectedTarget.id,
            targetLabel: selectedTarget.label,
            reportReason: "other",
            notes: reason.trim(),
            status: "open",
            rating
          });
          setReason("");
          setRating(5);
        }}
      >
        <Text style={styles.submitText}>Submit Rating / Report</Text>
      </Pressable>

      <Text style={styles.historyTitle}>Recent submissions by {userName}</Text>
      <View style={styles.historyBox}>
        {history.length === 0 && <Text style={styles.empty}>No safety submissions yet.</Text>}
        {history.slice(0, 4).map((entry) => (
          <Text key={entry.id} style={styles.historyLine}>
            {entry.targetType === "user" ? "User" : "Event"}: {entry.targetLabel} | Rating {entry.rating}/5
            {entry.notes ? ` | Report: ${entry.notes}` : ""}
          </Text>
        ))}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: "#FFFFFF",
    borderWidth: 1,
    borderColor: "#E5E7EB",
    borderRadius: 14,
    padding: 12,
    gap: 8
  },
  title: {
    fontSize: 18,
    fontWeight: "700",
    color: "#0F172A"
  },
  subtitle: {
    color: "#4B5563",
    fontSize: 13
  },
  row: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 6
  },
  pill: {
    borderWidth: 1,
    borderColor: "#D1D5DB",
    borderRadius: 999,
    paddingVertical: 6,
    paddingHorizontal: 10
  },
  pillActive: {
    backgroundColor: "#C2410C",
    borderColor: "#C2410C"
  },
  pillText: {
    fontSize: 12,
    color: "#1F2937"
  },
  pillTextActive: {
    color: "#FFFFFF"
  },
  starPill: {
    borderWidth: 1,
    borderColor: "#D1D5DB",
    width: 34,
    height: 34,
    borderRadius: 17,
    alignItems: "center",
    justifyContent: "center"
  },
  starPillActive: {
    backgroundColor: "#F59E0B",
    borderColor: "#F59E0B"
  },
  starText: {
    color: "#374151",
    fontWeight: "700"
  },
  starTextActive: {
    color: "#FFFFFF"
  },
  input: {
    borderWidth: 1,
    borderColor: "#D1D5DB",
    borderRadius: 10,
    paddingHorizontal: 10,
    paddingVertical: 8,
    color: "#111827",
    minHeight: 60
  },
  submitButton: {
    backgroundColor: "#C2410C",
    borderRadius: 10,
    paddingVertical: 10,
    alignItems: "center"
  },
  submitText: {
    color: "#FFFFFF",
    fontWeight: "700"
  },
  disabled: {
    opacity: 0.5
  },
  historyTitle: {
    color: "#111827",
    fontWeight: "700",
    marginTop: 4
  },
  historyBox: {
    gap: 4
  },
  historyLine: {
    color: "#374151",
    fontSize: 12
  },
  empty: {
    color: "#6B7280",
    fontSize: 12
  }
});
