import React, { useState } from "react";
import { Pressable, StyleSheet, Text, TextInput, View } from "react-native";
import { EVENT_CATEGORIES } from "../domain/events";
import { EventCategory, EventItem } from "../types";

type Props = {
  hostId: string;
  hostName: string;
  onCreate: (event: EventItem) => void;
};

const categoryOptions: EventCategory[] = [...EVENT_CATEGORIES];

export default function EventForm({ hostId, hostName, onCreate }: Props) {
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [location, setLocation] = useState("");
  const [startsAt, setStartsAt] = useState("");
  const [maxSize, setMaxSize] = useState("6");
  const [category, setCategory] = useState<EventCategory>("Food");

  const canCreate = title.trim() && location.trim() && startsAt.trim() && Number(maxSize) > 1;

  return (
    <View style={styles.card}>
      <Text style={styles.cardTitle}>Create Event</Text>
      <TextInput style={styles.input} placeholder="Title" value={title} onChangeText={setTitle} />
      <TextInput style={styles.input} placeholder="Description" value={description} onChangeText={setDescription} />
      <TextInput style={styles.input} placeholder="Location" value={location} onChangeText={setLocation} />
      <TextInput style={styles.input} placeholder="Start time (e.g. Today, 8:00 PM)" value={startsAt} onChangeText={setStartsAt} />
      <TextInput
        style={styles.input}
        placeholder="Group size"
        value={maxSize}
        onChangeText={setMaxSize}
        keyboardType="number-pad"
      />
      <View style={styles.row}>
        {categoryOptions.map((option) => (
          <Pressable
            key={option}
            onPress={() => setCategory(option)}
            style={[styles.pill, category === option && styles.pillActive]}
          >
            <Text style={[styles.pillText, category === option && styles.pillTextActive]}>{option}</Text>
          </Pressable>
        ))}
      </View>
      <Pressable
        style={[styles.createButton, !canCreate && styles.disabled]}
        disabled={!Boolean(canCreate)}
        onPress={() => {
          onCreate({
            id: `evt-${Date.now()}`,
            title: title.trim(),
            description: description.trim() || "No description provided.",
            location: location.trim(),
            startsAt: startsAt.trim(),
            maxSize: Number(maxSize),
            category,
            hostId,
            hostName,
            attendeeIds: [hostId],
            attendees: [hostName]
          });
          setTitle("");
          setDescription("");
          setLocation("");
          setStartsAt("");
          setMaxSize("6");
          setCategory("Food");
        }}
      >
        <Text style={styles.createText}>Post Event</Text>
      </Pressable>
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
  cardTitle: {
    fontWeight: "700",
    fontSize: 16,
    color: "#111827"
  },
  input: {
    borderWidth: 1,
    borderColor: "#D1D5DB",
    borderRadius: 10,
    paddingHorizontal: 10,
    paddingVertical: 9
  },
  row: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 6
  },
  pill: {
    borderWidth: 1,
    borderColor: "#9CA3AF",
    borderRadius: 999,
    paddingVertical: 6,
    paddingHorizontal: 10
  },
  pillActive: {
    backgroundColor: "#0B4F6C",
    borderColor: "#0B4F6C"
  },
  pillText: {
    color: "#1F2937"
  },
  pillTextActive: {
    color: "#FFFFFF"
  },
  createButton: {
    marginTop: 4,
    backgroundColor: "#1F7A8C",
    borderRadius: 10,
    paddingVertical: 10,
    alignItems: "center"
  },
  disabled: {
    opacity: 0.45
  },
  createText: {
    color: "#FFFFFF",
    fontWeight: "700"
  }
});
