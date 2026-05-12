import React, { useMemo, useState } from "react";
import { FlatList, Pressable, StyleSheet, Text, View } from "react-native";
import { EVENT_CATEGORIES } from "../domain/events";
import { EventCategory, EventItem } from "../types";
import EventCard from "./EventCard";

type Props = {
  events: EventItem[];
  userId: string;
  onJoin: (eventId: string) => void;
};

const filters: Array<EventCategory | "All"> = ["All", ...EVENT_CATEGORIES];

export default function EventFeed({ events, userId, onJoin }: Props) {
  const [selectedFilter, setSelectedFilter] = useState<EventCategory | "All">("All");

  const filteredEvents = useMemo(() => {
    if (selectedFilter === "All") return events;
    return events.filter((event) => event.category === selectedFilter);
  }, [events, selectedFilter]);

  return (
    <View style={styles.wrap}>
      <Text style={styles.heading}>Discover Events</Text>
      <View style={styles.filterRow}>
        {filters.map((filter) => (
          <Pressable
            key={filter}
            onPress={() => setSelectedFilter(filter)}
            style={[styles.filterPill, selectedFilter === filter && styles.activePill]}
          >
            <Text style={[styles.filterText, selectedFilter === filter && styles.activeText]}>{filter}</Text>
          </Pressable>
        ))}
      </View>
      <FlatList
        data={filteredEvents}
        contentContainerStyle={styles.list}
        keyExtractor={(item) => item.id}
        renderItem={({ item }) => <EventCard event={item} userId={userId} onJoin={onJoin} />}
        ListEmptyComponent={<Text style={styles.empty}>No events in this category yet.</Text>}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: {
    flex: 1,
    gap: 8
  },
  heading: {
    fontSize: 19,
    fontWeight: "700",
    color: "#0F172A"
  },
  filterRow: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 6
  },
  filterPill: {
    borderWidth: 1,
    borderColor: "#D1D5DB",
    borderRadius: 999,
    paddingVertical: 6,
    paddingHorizontal: 10,
    backgroundColor: "#FFFFFF"
  },
  activePill: {
    backgroundColor: "#1F7A8C",
    borderColor: "#1F7A8C"
  },
  filterText: {
    color: "#1F2937"
  },
  activeText: {
    color: "#FFFFFF"
  },
  list: {
    gap: 10,
    paddingBottom: 120
  },
  empty: {
    color: "#6B7280",
    marginTop: 20
  }
});
