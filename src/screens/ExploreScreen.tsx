import React, { useMemo, useState } from "react";
import { Pressable, ScrollView, StyleSheet, Text, TextInput, View } from "react-native";
import { EVENT_CATEGORIES } from "../domain/events";
import type { AppScreen } from "../navigation/types";
import { palette, radii, shadows } from "../theme/palette";
import type { EventCategory, EventItem } from "../types";
import BottomNav from "../ui/BottomNav";
import { eventEmojis, getEventImageUri } from "../ui/eventVisuals";
import ScreenHeader from "../ui/ScreenHeader";
import ImageWithFallback from "../components/common/ImageWithFallback";
import { softHaptic } from "../utils/haptics";
import { useTheme } from "../theme/ThemeContext";

type Props = {
  screen: AppScreen;
  query: string;
  events: EventItem[];
  savedEventIds: string[];
  onBack: () => void;
  onChangeQuery: (value: string) => void;
  onSelectEvent: (eventId: string) => void;
  onToggleSavedEvent: (eventId: string) => void;
  onNavigate: (screen: AppScreen) => void;
};

export default function ExploreScreen({
  screen,
  query,
  events,
  savedEventIds,
  onBack,
  onChangeQuery,
  onSelectEvent,
  onToggleSavedEvent,
  onNavigate
}: Props) {
  const { colors, isDark } = useTheme();
  const [categoryFilter, setCategoryFilter] = useState<EventCategory | "All">("All");
  const [sortMode, setSortMode] = useState<"soon" | "popular">("soon");
  const visibleEvents = useMemo(() => {
    const categoryFilteredEvents = categoryFilter === "All"
      ? events
      : events.filter((event) => event.category === categoryFilter);

    return [...categoryFilteredEvents].sort((a, b) => {
      if (sortMode === "popular") {
        return b.attendees.length - a.attendees.length;
      }

      return a.startsAt.localeCompare(b.startsAt);
    });
  }, [categoryFilter, events, sortMode]);

  return (
    <>
      <ScreenHeader title="Explore Events" onBack={onBack} />

      <ScrollView style={[styles.contentArea, { backgroundColor: colors.background }]} contentContainerStyle={styles.contentPadding}>
        <View style={[styles.introCard, { backgroundColor: colors.cream, borderColor: colors.border }]}>
          <Text style={[styles.kicker, { color: colors.accent }]}>DISCOVER</Text>
          <Text style={[styles.title, { color: colors.foreground }]}>Search the campus calendar.</Text>
          <Text style={[styles.subtitle, { color: colors.muted }]}>Find coffee hangs, study rooms, runs, meals, and whatever weird little plan someone just made.</Text>
        </View>

        <TextInput
          style={[
            styles.input,
            {
              backgroundColor: colors.input,
              borderColor: colors.border,
              color: colors.foreground
            }
          ]}
          value={query}
          onChangeText={onChangeQuery}
          placeholder="Search by title, location, or category"
          placeholderTextColor={colors.muted}
        />

        <View style={styles.sortRow}>
          <Pressable
            style={[
              styles.sortChip,
              { backgroundColor: colors.cream, borderColor: colors.border },
              sortMode === "soon" && { backgroundColor: colors.foreground, borderColor: colors.foreground }
            ]}
            onPress={() => setSortMode("soon")}
          >
            <Text style={[styles.sortChipText, { color: sortMode === "soon" ? colors.background : colors.foreground }]}>
              Soon
            </Text>
          </Pressable>
          <Pressable
            style={[
              styles.sortChip,
              { backgroundColor: colors.cream, borderColor: colors.border },
              sortMode === "popular" && { backgroundColor: colors.foreground, borderColor: colors.foreground }
            ]}
            onPress={() => setSortMode("popular")}
          >
            <Text style={[styles.sortChipText, { color: sortMode === "popular" ? colors.background : colors.foreground }]}>
              Popular
            </Text>
          </Pressable>
        </View>

        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.filterRow}>
          {(["All", ...EVENT_CATEGORIES] as Array<EventCategory | "All">).map((item) => (
            <Pressable
              key={item}
              style={[
                styles.filterChip,
                {
                  backgroundColor: isDark ? colors.card : "rgba(255,255,255,0.68)",
                  borderColor: colors.border
                },
                categoryFilter === item && { backgroundColor: colors.accent, borderColor: colors.accent }
              ]}
              onPress={() => {
                softHaptic();
                setCategoryFilter(item);
              }}
            >
              <Text
                style={[
                  styles.filterChipText,
                  { color: categoryFilter === item ? "#FFFFFF" : colors.foreground }
                ]}
              >
                {item}
              </Text>
            </Pressable>
          ))}
        </ScrollView>

        {visibleEvents.map((event) => {
          const isSaved = savedEventIds.includes(event.id);

          return (
            <Pressable
              key={`explore-${event.id}`}
              style={[styles.myEventCard, { backgroundColor: colors.card, borderColor: colors.border }]}
              onPress={() => onSelectEvent(event.id)}
            >
              <View style={[styles.imageWrap, { backgroundColor: colors.sand }]}>
                <ImageWithFallback uri={getEventImageUri(event)} alt={event.title} style={styles.myEventImage} />
                <View style={[styles.categoryBadge, { backgroundColor: isDark ? "rgba(29, 26, 23, 0.9)" : "rgba(255, 249, 237, 0.92)" }]}>
                  <Text style={[styles.categoryBadgeText, { color: colors.foreground }]}>{event.category}</Text>
                </View>
                <Pressable
                  style={[styles.saveBadge, { backgroundColor: isDark ? "rgba(23, 27, 34, 0.92)" : "rgba(255, 249, 237, 0.92)" }]}
                  onPress={(pressEvent) => {
                    pressEvent.stopPropagation();
                    onToggleSavedEvent(event.id);
                  }}
                >
                  <Text style={[styles.saveBadgeText, { color: isSaved ? colors.accent : colors.foreground }]}>
                    {isSaved ? "Saved" : "Save"}
                  </Text>
                </Pressable>
              </View>
              <View style={styles.myEventBody}>
                <Text style={[styles.myEventTime, { color: colors.accent }]}>{event.startsAt}</Text>
                <Text style={[styles.myEventTitle, { color: colors.foreground }]}>{eventEmojis[event.id] ?? "✨"} {event.title}</Text>
                <Text style={[styles.myEventMeta, { color: colors.muted }]}>{event.location}</Text>
              </View>
            </Pressable>
          );
        })}

        {visibleEvents.length === 0 ? (
          <Text style={[styles.detailBody, { color: colors.muted }]}>No events match your search.</Text>
        ) : null}
      </ScrollView>

      <BottomNav screen={screen} onNavigate={onNavigate} />
    </>
  );
}

const styles = StyleSheet.create({
  contentArea: {
    flex: 1,
    backgroundColor: palette.background
  },
  contentPadding: {
    paddingHorizontal: 16,
    paddingBottom: 124,
    gap: 12
  },
  introCard: {
    backgroundColor: palette.cream,
    borderRadius: radii.lg,
    borderWidth: 1,
    borderColor: palette.border,
    padding: 18,
    ...shadows.soft
  },
  kicker: {
    color: palette.accent,
    fontSize: 11,
    fontWeight: "900",
    letterSpacing: 1.2
  },
  title: {
    color: palette.foreground,
    fontSize: 27,
    fontWeight: "900",
    lineHeight: 31,
    marginTop: 5
  },
  subtitle: {
    color: palette.muted,
    lineHeight: 20,
    marginTop: 8
  },
  input: {
    backgroundColor: "rgba(255,255,255,0.72)",
    borderWidth: 1,
    borderColor: palette.border,
    borderRadius: radii.pill,
    paddingHorizontal: 16,
    paddingVertical: 13,
    color: palette.foreground
  },
  sortRow: {
    flexDirection: "row",
    gap: 8
  },
  sortChip: {
    flex: 1,
    borderRadius: radii.pill,
    borderWidth: 1,
    borderColor: palette.border,
    backgroundColor: palette.cream,
    paddingVertical: 10,
    alignItems: "center"
  },
  sortChipActive: {
    backgroundColor: palette.foreground,
    borderColor: palette.foreground
  },
  sortChipText: {
    color: palette.foreground,
    fontWeight: "900"
  },
  sortChipTextActive: {
    color: palette.cream
  },
  filterRow: {
    gap: 8,
    paddingRight: 16
  },
  filterChip: {
    borderRadius: radii.pill,
    borderWidth: 1,
    borderColor: palette.border,
    backgroundColor: "rgba(255,255,255,0.68)",
    paddingHorizontal: 13,
    paddingVertical: 8
  },
  filterChipActive: {
    backgroundColor: palette.accent,
    borderColor: palette.accent
  },
  filterChipText: {
    color: palette.foreground,
    fontWeight: "800",
    fontSize: 12
  },
  filterChipTextActive: {
    color: "#FFFFFF"
  },
  myEventCard: {
    backgroundColor: palette.card,
    borderRadius: radii.lg,
    borderWidth: 1,
    borderColor: palette.border,
    overflow: "hidden",
    ...shadows.soft
  },
  imageWrap: {
    position: "relative"
  },
  myEventImage: {
    width: "100%",
    height: 142
  },
  categoryBadge: {
    position: "absolute",
    top: 12,
    left: 12,
    backgroundColor: "rgba(255, 249, 237, 0.92)",
    borderRadius: radii.pill,
    paddingHorizontal: 12,
    paddingVertical: 7
  },
  categoryBadgeText: {
    color: palette.foreground,
    fontSize: 11,
    fontWeight: "900"
  },
  saveBadge: {
    position: "absolute",
    top: 12,
    right: 12,
    borderRadius: radii.pill,
    paddingHorizontal: 12,
    paddingVertical: 7
  },
  saveBadgeText: {
    fontSize: 11,
    fontWeight: "900"
  },
  myEventBody: {
    padding: 15,
    gap: 5
  },
  myEventTime: {
    color: palette.accent,
    fontSize: 12,
    fontWeight: "900"
  },
  myEventTitle: {
    fontWeight: "900",
    color: palette.foreground,
    fontSize: 20,
    lineHeight: 24
  },
  myEventMeta: {
    color: palette.muted,
    fontSize: 12
  },
  detailBody: {
    fontSize: 13,
    color: palette.muted,
    lineHeight: 20
  }
});
