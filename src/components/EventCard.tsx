import React from "react";
import { Pressable, StyleSheet, Text, View } from "react-native";
import { getJoinEventState } from "../domain/eventState";
import { EventItem } from "../types";

type Props = {
  event: EventItem;
  userId: string;
  onJoin: (eventId: string) => void;
};

export default function EventCard({ event, userId, onJoin }: Props) {
  const joinState = getJoinEventState(event, userId);

  return (
    <View style={styles.card}>
      <Text style={styles.title}>{event.title}</Text>
      <Text style={styles.meta}>{event.category} - {event.startsAt}</Text>
      <Text style={styles.location}>{event.location}</Text>
      <Text style={styles.description}>{event.description}</Text>
      <Text style={styles.meta}>Host: {event.hostName}</Text>
      <Text style={styles.meta}>Attendees: {event.attendees.length}/{event.maxSize}</Text>
      <Pressable
        style={[styles.button, joinState.disabled && styles.disabled]}
        disabled={joinState.disabled}
        onPress={() => onJoin(event.id)}
      >
        <Text style={styles.buttonText}>{joinState.label === "Join" ? "Join Event" : joinState.label}</Text>
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: "#FFFFFF",
    borderRadius: 14,
    borderWidth: 1,
    borderColor: "#E5E7EB",
    padding: 12,
    gap: 4
  },
  title: {
    fontWeight: "700",
    fontSize: 17,
    color: "#111827"
  },
  meta: {
    color: "#4B5563",
    fontSize: 13
  },
  location: {
    color: "#1F2937",
    fontWeight: "600"
  },
  description: {
    color: "#374151",
    marginVertical: 4
  },
  button: {
    marginTop: 6,
    backgroundColor: "#0B4F6C",
    borderRadius: 10,
    paddingVertical: 10,
    alignItems: "center"
  },
  disabled: {
    opacity: 0.5
  },
  buttonText: {
    color: "white",
    fontWeight: "700"
  }
});
