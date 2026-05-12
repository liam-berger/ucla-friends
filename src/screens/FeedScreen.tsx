import React from "react";
import { Pressable, ScrollView, StyleSheet, Text, View } from "react-native";
import { FEED_FILTER_OPTIONS, type EventFeedFilter } from "../domain/events";
import { getJoinEventState } from "../domain/eventState";
import type { AppScreen } from "../navigation/types";
import { palette, radii, shadows } from "../theme/palette";
import type { EventItem } from "../types";
import BottomNav from "../ui/BottomNav";
import { eventEmojis, getEventImageUri } from "../ui/eventVisuals";
import ImageWithFallback from "../components/common/ImageWithFallback";
import { initials } from "../utils/user";
import { softHaptic } from "../utils/haptics";
import { useTheme } from "../theme/ThemeContext";

type Props = {
  screen: AppScreen;
  backendBadge: string;
  showSyncWarning: boolean;
  syncWarningText: string;
  filter: EventFeedFilter;
  events: EventItem[];
  allEvents: EventItem[];
  userId: string;
  savedEventIds: string[];
  onChangeFilter: (filter: EventFeedFilter) => void;
  onSelectEvent: (eventId: string) => void;
  onToggleSavedEvent: (eventId: string) => void;
  onJoinEvent: (event: EventItem) => void;
  onNavigate: (screen: AppScreen) => void;
};

export default function FeedScreen({
  screen,
  backendBadge,
  showSyncWarning,
  syncWarningText,
  filter,
  events,
  allEvents,
  userId,
  savedEventIds,
  onChangeFilter,
  onSelectEvent,
  onToggleSavedEvent,
  onJoinEvent,
  onNavigate
}: Props) {
  const { colors, isDark } = useTheme();
  const goingEvents = allEvents.filter((event) => event.attendeeIds.includes(userId));
  const hostingEvents = allEvents.filter((event) => event.hostId === userId);
  const savedEvents = allEvents.filter((event) => savedEventIds.includes(event.id));
  const hubEvents = [...savedEvents, ...goingEvents, ...hostingEvents]
    .filter((event, index, self) => self.findIndex((item) => item.id === event.id) === index)
    .slice(0, 3);

  return (
    <>
      <View style={styles.heroWrap}>
        <View style={styles.heroTopLine}>
          <View style={[styles.brandMark, { backgroundColor: colors.card, borderColor: colors.border }]}>
            <Text style={[styles.brandMarkText, { color: colors.foreground }]}>U</Text>
          </View>
          <Text style={[styles.syncBadge, { color: colors.muted }]}>{backendBadge}</Text>
        </View>
        <Text style={[styles.heroKicker, { color: colors.accent }]}>UCLA SOCIAL CALENDAR</Text>
        <Text style={[styles.headerTitle, { color: colors.foreground }]}>Find your next campus thing.</Text>
        <Text style={[styles.heroSubtitle, { color: colors.muted }]}>
          Tiny groups, real Bruins, low-pressure plans around Westwood.
        </Text>
      </View>

      {showSyncWarning ? (
        <View style={styles.warningBanner}>
          <Text style={styles.warningText}>{syncWarningText}</Text>
        </View>
      ) : null}

      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        style={styles.filterScroll}
        contentContainerStyle={styles.filterRow}
      >
        {FEED_FILTER_OPTIONS.map((item) => (
          <Pressable
            key={item}
            style={[
              styles.filterChip,
              {
                backgroundColor: isDark ? colors.card : "rgba(255,255,255,0.58)",
                borderColor: colors.border
              },
              filter === item && { backgroundColor: colors.foreground, borderColor: colors.foreground }
            ]}
            onPress={() => {
              softHaptic();
              onChangeFilter(item);
            }}
          >
            <Text
              style={[
                styles.filterChipText,
                { color: colors.foreground },
                filter === item && { color: colors.background }
              ]}
            >
              {item}
            </Text>
          </Pressable>
        ))}
      </ScrollView>

      <ScrollView style={[styles.contentArea, { backgroundColor: colors.background }]} contentContainerStyle={styles.contentPadding}>
        <View style={[styles.yourEventsCard, { backgroundColor: colors.cream, borderColor: colors.border }]}>
          <View style={styles.yourEventsHeader}>
            <View>
              <Text style={[styles.yourEventsKicker, { color: colors.accent }]}>BETA HUB</Text>
              <Text style={[styles.yourEventsTitle, { color: colors.foreground }]}>Your Events</Text>
            </View>
            <Text style={[styles.yourEventsMeta, { color: colors.muted }]}>
              {goingEvents.length} going • {hostingEvents.length} hosting • {savedEvents.length} saved
            </Text>
          </View>
          {hubEvents.length > 0 ? (
            <View style={styles.hubEventList}>
              {hubEvents.map((event) => (
                <Pressable
                  key={`hub-${event.id}`}
                  style={[styles.hubEventPill, { backgroundColor: colors.card, borderColor: colors.border }]}
                  onPress={() => onSelectEvent(event.id)}
                >
                  <Text numberOfLines={1} style={[styles.hubEventTitle, { color: colors.foreground }]}>
                    {eventEmojis[event.id] ?? "✨"} {event.title}
                  </Text>
                  <Text style={[styles.hubEventMeta, { color: colors.muted }]}>{event.startsAt}</Text>
                </Pressable>
              ))}
            </View>
          ) : (
            <Text style={[styles.yourEventsEmpty, { color: colors.muted }]}>
              Join or save an event to build your beta test checklist here.
            </Text>
          )}
        </View>

        <View style={styles.sectionHeaderRow}>
          <Text style={[styles.sectionTitle, { color: colors.foreground }]}>{filter === "All" ? "Upcoming for you" : filter}</Text>
          <Text style={[styles.sectionCount, { color: colors.muted }]}>{events.length} events</Text>
        </View>

        {events.map((event, index) => {
          const joinState = getJoinEventState(event, userId);
          const isFeatureCard = index === 0;
          const isSaved = savedEventIds.includes(event.id);

          return (
            <Pressable
              key={event.id}
              onPress={() => onSelectEvent(event.id)}
              style={[
                styles.eventCard,
                { backgroundColor: colors.card, borderColor: colors.border },
                isFeatureCard && styles.mainEventCard
              ]}
            >
              <View style={[styles.imageWrap, { backgroundColor: colors.sand }]}>
                <ImageWithFallback
                  uri={getEventImageUri(event)}
                  alt={event.title}
                  style={isFeatureCard ? styles.mainEventImage : styles.smallEventImage}
                />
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
              <View style={styles.eventCardBody}>
                <Text style={[styles.eventWhen, { color: colors.accent }]}>{event.startsAt}</Text>
                <Text style={[styles.eventTitle, { color: colors.foreground }]}>
                  {eventEmojis[event.id] ?? "✨"} {event.title}
                </Text>
                <Text style={[styles.eventMeta, { color: colors.muted }]}>{event.location}</Text>
                <View style={styles.eventFooter}>
                  <View style={styles.attendeesRow}>
                    {event.attendees.slice(0, 3).map((attendee, attendeeIndex) => (
                      <View
                        key={`${event.id}-${event.attendeeIds[attendeeIndex] ?? attendeeIndex}`}
                        style={[styles.attendeeAvatar, { backgroundColor: colors.sage, borderColor: colors.card }]}
                      >
                        <Text style={[styles.attendeeInitial, { color: colors.foreground }]}>{initials(attendee)}</Text>
                      </View>
                    ))}
                    {event.attendees.length > 3 ? (
                      <View style={[styles.attendeeAvatar, { backgroundColor: colors.sand, borderColor: colors.card }]}>
                        <Text style={[styles.attendeeInitial, { color: colors.foreground }]}>+{event.attendees.length - 3}</Text>
                      </View>
                    ) : null}
                  </View>
                  <Pressable
                    disabled={joinState.disabled}
                    style={[
                      styles.joinPill,
                      { backgroundColor: colors.foreground },
                      joinState.disabled && { backgroundColor: colors.sand }
                    ]}
                    onPress={(pressEvent) => {
                      pressEvent.stopPropagation();
                      onJoinEvent(event);
                    }}
                  >
                    <Text style={[styles.joinPillText, { color: joinState.disabled ? colors.muted : colors.background }]}>
                      {joinState.label}
                    </Text>
                  </Pressable>
                </View>
              </View>
            </Pressable>
          );
        })}
        {events.length === 0 ? (
          <View style={[styles.emptyCard, { backgroundColor: colors.cream, borderColor: colors.border }]}>
            <Text style={[styles.emptyTitle, { color: colors.foreground }]}>No events here yet</Text>
            <Text style={[styles.emptyText, { color: colors.muted }]}>Try another filter or create the next campus plan.</Text>
          </View>
        ) : null}
      </ScrollView>

      <BottomNav screen={screen} onNavigate={onNavigate} />
    </>
  );
}

const styles = StyleSheet.create({
  heroWrap: {
    paddingHorizontal: 16,
    paddingTop: 10,
    paddingBottom: 14
  },
  heroTopLine: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginBottom: 18
  },
  brandMark: {
    width: 42,
    height: 42,
    borderRadius: 15,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: palette.foreground,
    borderWidth: 1,
    transform: [{ rotate: "-5deg" }]
  },
  brandMarkText: {
    color: palette.cream,
    fontSize: 20,
    fontWeight: "900"
  },
  heroKicker: {
    color: palette.accent,
    fontSize: 11,
    fontWeight: "900",
    letterSpacing: 1.4
  },
  headerTitle: {
    fontSize: 38,
    fontWeight: "900",
    color: palette.foreground,
    lineHeight: 40,
    marginTop: 5
  },
  heroSubtitle: {
    color: palette.muted,
    fontSize: 15,
    lineHeight: 21,
    marginTop: 8,
    maxWidth: 315
  },
  syncBadge: {
    color: palette.muted,
    fontSize: 12,
    fontWeight: "800"
  },
  warningBanner: {
    marginHorizontal: 16,
    backgroundColor: "#FEF3C7",
    borderColor: "#F59E0B",
    borderWidth: 1,
    borderRadius: 10,
    paddingHorizontal: 10,
    paddingVertical: 8
  },
  warningText: {
    color: "#92400E",
    fontSize: 12
  },
  filterRow: {
    paddingHorizontal: 16,
    gap: 8,
    paddingBottom: 10,
    alignItems: "center"
  },
  filterScroll: {
    maxHeight: 58
  },
  filterChip: {
    borderRadius: radii.pill,
    backgroundColor: "rgba(255,255,255,0.58)",
    borderWidth: 1,
    borderColor: palette.border,
    paddingHorizontal: 16,
    paddingVertical: 9,
    minHeight: 36,
    justifyContent: "center",
    alignSelf: "center"
  },
  filterChipActive: {
    backgroundColor: palette.foreground,
    borderColor: palette.foreground
  },
  filterChipText: {
    color: palette.foreground,
    fontWeight: "600",
    fontSize: 12
  },
  filterChipTextActive: {
    color: "white"
  },
  contentArea: {
    flex: 1
  },
  contentPadding: {
    paddingHorizontal: 16,
    paddingBottom: 124,
    gap: 14
  },
  yourEventsCard: {
    borderRadius: radii.lg,
    borderWidth: 1,
    padding: 14,
    gap: 10,
    ...shadows.soft
  },
  yourEventsHeader: {
    gap: 5
  },
  yourEventsKicker: {
    fontSize: 10,
    fontWeight: "900",
    letterSpacing: 1.1
  },
  yourEventsTitle: {
    fontSize: 21,
    fontWeight: "900"
  },
  yourEventsMeta: {
    fontSize: 12,
    fontWeight: "800"
  },
  hubEventList: {
    gap: 8
  },
  hubEventPill: {
    borderRadius: radii.md,
    borderWidth: 1,
    paddingHorizontal: 12,
    paddingVertical: 10
  },
  hubEventTitle: {
    fontWeight: "900",
    fontSize: 13
  },
  hubEventMeta: {
    fontSize: 11,
    marginTop: 2
  },
  yourEventsEmpty: {
    fontSize: 12,
    lineHeight: 18
  },
  sectionHeaderRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "flex-end"
  },
  sectionTitle: {
    fontSize: 22,
    fontWeight: "900",
    color: palette.foreground
  },
  sectionCount: {
    color: palette.muted,
    fontSize: 12,
    fontWeight: "800"
  },
  eventCard: {
    backgroundColor: palette.card,
    borderRadius: radii.lg,
    borderWidth: 1,
    borderColor: palette.border,
    overflow: "hidden",
    ...shadows.soft
  },
  mainEventCard: {
    ...shadows.raised
  },
  imageWrap: {
    position: "relative"
  },
  mainEventImage: {
    width: "100%",
    height: 218
  },
  smallEventImage: {
    width: "100%",
    height: 140
  },
  categoryBadge: {
    position: "absolute",
    left: 12,
    top: 12,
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
    right: 12,
    top: 12,
    borderRadius: radii.pill,
    paddingHorizontal: 12,
    paddingVertical: 7
  },
  saveBadgeText: {
    fontSize: 11,
    fontWeight: "900"
  },
  eventCardBody: {
    padding: 16,
    gap: 5
  },
  eventWhen: {
    color: palette.accent,
    fontSize: 12,
    fontWeight: "900",
    letterSpacing: 0.2
  },
  eventTitle: {
    fontSize: 22,
    fontWeight: "900",
    color: palette.foreground,
    lineHeight: 26
  },
  eventMeta: {
    fontSize: 14,
    color: palette.muted
  },
  eventFooter: {
    marginTop: 8,
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center"
  },
  attendeesRow: {
    flexDirection: "row",
    alignItems: "center"
  },
  attendeeAvatar: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: palette.sage,
    marginRight: -7,
    borderWidth: 2,
    borderColor: palette.card,
    alignItems: "center",
    justifyContent: "center"
  },
  moreAvatar: {
    backgroundColor: palette.sand
  },
  attendeeInitial: {
    fontSize: 10,
    fontWeight: "700",
    color: palette.foreground
  },
  joinPill: {
    borderRadius: radii.pill,
    backgroundColor: palette.foreground,
    paddingHorizontal: 17,
    paddingVertical: 10
  },
  joinPillDisabled: {
    backgroundColor: palette.sand
  },
  joinPillText: {
    color: palette.cream,
    fontWeight: "700",
    fontSize: 12
  },
  emptyCard: {
    backgroundColor: palette.cream,
    borderRadius: radii.lg,
    padding: 18,
    borderWidth: 1,
    borderColor: palette.border
  },
  emptyTitle: {
    color: palette.foreground,
    fontSize: 18,
    fontWeight: "900"
  },
  emptyText: {
    color: palette.muted,
    marginTop: 4
  }
});
