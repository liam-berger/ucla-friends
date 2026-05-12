import React from "react";
import { Pressable, ScrollView, StyleSheet, Text, View } from "react-native";
import { getJoinEventState } from "../domain/eventState";
import type { EventItem } from "../types";
import AppButton from "../ui/AppButton";
import { eventEmojis, getEventImageUri } from "../ui/eventVisuals";
import ImageWithFallback from "../components/common/ImageWithFallback";
import { initials } from "../utils/user";
import { palette, radii, shadows } from "../theme/palette";
import { useTheme } from "../theme/ThemeContext";

type Props = {
  event: EventItem;
  userId: string;
  isHost: boolean;
  isSaving: boolean;
  isSaved: boolean;
  canMessageGroup: boolean;
  onBack: () => void;
  onJoinEvent: (event: EventItem) => void;
  onToggleSaved: () => void;
  onMessageGroup: () => void;
  onEditEvent: () => void;
  onDeleteEvent: () => void;
  onReportEvent: () => void;
  onViewProfile: (profile: { id: string; displayName: string }) => void;
};

export default function EventDetailScreen({
  event,
  userId,
  isHost,
  isSaving,
  isSaved,
  canMessageGroup,
  onBack,
  onJoinEvent,
  onToggleSaved,
  onMessageGroup,
  onEditEvent,
  onDeleteEvent,
  onReportEvent,
  onViewProfile
}: Props) {
  const { colors } = useTheme();
  const joinState = getJoinEventState(event, userId);
  const maxSizeLabel = event.maxSize >= 50 ? "50+" : String(event.maxSize);

  return (
    <>
      <ScrollView style={[styles.contentArea, { backgroundColor: colors.background }]} contentContainerStyle={styles.contentPadding}>
        <View style={[styles.heroCard, { backgroundColor: colors.card }]}>
          <ImageWithFallback uri={getEventImageUri(event)} alt={event.title} style={styles.detailHero} />
          <View style={styles.heroOverlay}>
            <Pressable style={[styles.backButton, { backgroundColor: colors.card }]} onPress={onBack}>
              <Text style={[styles.backButtonText, { color: colors.foreground }]}>{"<"}</Text>
            </Pressable>
            <View style={[styles.heroBadge, { backgroundColor: colors.card }]}>
              <Text style={[styles.heroBadgeText, { color: colors.foreground }]}>{event.category}</Text>
            </View>
          </View>
        </View>

        <View style={[styles.titleCard, { backgroundColor: colors.cream, borderColor: colors.border }]}>
          <Text style={[styles.eventKicker, { color: colors.accent }]}>{event.startsAt}</Text>
          <Text style={[styles.detailTitle, { color: colors.foreground }]}>
            {eventEmojis[event.id] ?? "✨"} {event.title}
          </Text>
          <Text style={[styles.detailBody, { color: colors.muted }]}>{event.description}</Text>
        </View>

        <View style={styles.statsRow}>
          <View style={[styles.statCard, { backgroundColor: colors.cream, borderColor: colors.border }]}>
            <Text style={[styles.statLabel, { color: colors.muted }]}>When</Text>
            <Text style={[styles.statValue, { color: colors.foreground }]}>{event.startsAt}</Text>
          </View>
          <View style={[styles.statCard, { backgroundColor: colors.cream, borderColor: colors.border }]}>
            <Text style={[styles.statLabel, { color: colors.muted }]}>Spots</Text>
            <Text style={[styles.statValue, { color: colors.foreground }]}>
              {event.attendees.length}/{maxSizeLabel}
            </Text>
          </View>
        </View>

        <Pressable
          style={[styles.hostCard, { backgroundColor: colors.card, borderColor: colors.border }]}
          onPress={() => onViewProfile({ id: event.hostId, displayName: event.hostName })}
        >
          <View style={[styles.hostAvatar, { backgroundColor: colors.sage }]}>
            <Text style={[styles.attendeeInitial, { color: colors.foreground }]}>{initials(event.hostName)}</Text>
          </View>
          <View style={styles.hostInfo}>
            <Text style={[styles.hostName, { color: colors.foreground }]}>{event.hostName}</Text>
            <Text style={[styles.hostMeta, { color: colors.muted }]}>Event host • Verified student</Text>
          </View>
          <Text style={[styles.hostView, { color: colors.accent }]}>
            View
          </Text>
        </Pressable>

        <View style={[styles.peopleCard, { backgroundColor: colors.card, borderColor: colors.border }]}>
          <Text style={[styles.detailSectionTitle, { color: colors.foreground }]}>Going ({event.attendees.length})</Text>
          <View style={styles.attendeesListWrap}>
            {event.attendees.map((name, attendeeIndex) => (
              <Pressable
                key={`${event.id}-${event.attendeeIds[attendeeIndex] ?? attendeeIndex}-detail`}
                style={styles.attendeeBadge}
                onPress={() =>
                  onViewProfile({
                    id: event.attendeeIds[attendeeIndex] ?? `attendee-${attendeeIndex}`,
                    displayName: name
                  })
                }
              >
                <View style={[styles.attendeeBadgeAvatar, { backgroundColor: colors.sand }]}>
                  <Text style={[styles.attendeeInitial, { color: colors.foreground }]}>{initials(name)}</Text>
                </View>
                <Text style={[styles.attendeeBadgeName, { color: colors.foreground }]}>{name.split(" ")[0]}</Text>
              </Pressable>
            ))}
          </View>
        </View>

        <View style={[styles.locationCard, { backgroundColor: colors.cream, borderColor: colors.border }]}>
          <Text style={[styles.locationTitle, { color: colors.foreground }]}>Meeting location</Text>
          <Text style={[styles.locationText, { color: colors.muted }]}>{event.location}</Text>
        </View>

        <AppButton
          label={joinState.label === "Join" ? "Join Event" : joinState.label}
          onPress={() => onJoinEvent(event)}
          disabled={isSaving || joinState.disabled}
        />
        <AppButton
          label={isSaved ? "Saved to Your Events" : "Save Event"}
          variant="secondary"
          onPress={onToggleSaved}
          disabled={isSaving}
        />
        <AppButton
          label={canMessageGroup ? "Message Group" : "Join to Message Group"}
          variant="secondary"
          onPress={onMessageGroup}
          disabled={!canMessageGroup}
        />
        {isHost ? (
          <View style={styles.hostActions}>
            <AppButton
              label="Edit Event"
              variant="secondary"
              onPress={onEditEvent}
              disabled={isSaving}
              style={styles.hostActionButton}
            />
            <AppButton
              label="Delete Event"
              variant="danger"
              onPress={onDeleteEvent}
              disabled={isSaving}
              style={styles.hostActionButton}
            />
          </View>
        ) : null}
        <AppButton label="Report Event" variant="danger" onPress={onReportEvent} disabled={isSaving} />
      </ScrollView>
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
    paddingTop: 8,
    paddingBottom: 124,
    gap: 12
  },
  heroCard: {
    borderRadius: radii.xl,
    overflow: "hidden",
    backgroundColor: palette.card,
    ...shadows.raised
  },
  detailHero: {
    width: "100%",
    height: 320
  },
  heroOverlay: {
    position: "absolute",
    left: 12,
    right: 12,
    top: 12,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between"
  },
  backButton: {
    width: 42,
    height: 42,
    borderRadius: 21,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "rgba(255, 249, 237, 0.9)"
  },
  backButtonText: {
    color: palette.foreground,
    fontSize: 20,
    fontWeight: "900",
    marginTop: -1
  },
  heroBadge: {
    borderRadius: radii.pill,
    backgroundColor: "rgba(255, 249, 237, 0.9)",
    paddingHorizontal: 13,
    paddingVertical: 8
  },
  heroBadgeText: {
    color: palette.foreground,
    fontSize: 11,
    fontWeight: "900"
  },
  titleCard: {
    marginTop: -58,
    marginHorizontal: 14,
    backgroundColor: "rgba(255, 249, 237, 0.96)",
    borderRadius: radii.lg,
    padding: 18,
    borderWidth: 1,
    borderColor: "rgba(255,255,255,0.78)",
    ...shadows.soft
  },
  eventKicker: {
    color: palette.accent,
    fontSize: 12,
    fontWeight: "900",
    letterSpacing: 0.4,
    marginBottom: 4
  },
  detailTitle: {
    fontSize: 32,
    fontWeight: "900",
    color: palette.foreground,
    lineHeight: 36
  },
  statsRow: {
    flexDirection: "row",
    gap: 10
  },
  statCard: {
    flex: 1,
    backgroundColor: palette.cream,
    borderRadius: radii.md,
    borderWidth: 1,
    borderColor: palette.border,
    padding: 14
  },
  statLabel: {
    fontSize: 11,
    color: palette.muted,
    fontWeight: "700",
    marginBottom: 4
  },
  statValue: {
    fontSize: 16,
    color: palette.foreground,
    fontWeight: "900"
  },
  detailSectionTitle: {
    fontSize: 17,
    fontWeight: "900",
    color: palette.foreground
  },
  detailBody: {
    fontSize: 15,
    color: palette.muted,
    lineHeight: 22,
    marginTop: 10
  },
  hostCard: {
    borderRadius: radii.lg,
    backgroundColor: palette.card,
    borderWidth: 1,
    borderColor: palette.border,
    padding: 14,
    flexDirection: "row",
    alignItems: "center",
    gap: 11,
    ...shadows.soft
  },
  hostAvatar: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: palette.sage,
    alignItems: "center",
    justifyContent: "center"
  },
  hostInfo: {
    flex: 1
  },
  hostName: {
    fontWeight: "900",
    color: palette.foreground,
    fontSize: 16
  },
  hostMeta: {
    color: palette.muted,
    fontSize: 11
  },
  hostView: {
    color: palette.accent,
    fontWeight: "900"
  },
  peopleCard: {
    backgroundColor: palette.card,
    borderRadius: radii.lg,
    borderWidth: 1,
    borderColor: palette.border,
    padding: 14,
    ...shadows.soft
  },
  attendeesListWrap: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 10,
    marginTop: 8
  },
  attendeeBadge: {
    alignItems: "center",
    width: 64
  },
  attendeeBadgeAvatar: {
    width: 46,
    height: 46,
    borderRadius: 23,
    backgroundColor: palette.sand,
    alignItems: "center",
    justifyContent: "center"
  },
  attendeeInitial: {
    fontSize: 10,
    fontWeight: "700",
    color: palette.foreground
  },
  attendeeBadgeName: {
    marginTop: 4,
    fontSize: 11,
    color: palette.foreground
  },
  locationCard: {
    borderRadius: radii.lg,
    borderWidth: 1,
    borderColor: palette.border,
    backgroundColor: palette.cream,
    padding: 16
  },
  locationTitle: {
    fontWeight: "900",
    color: palette.foreground,
    marginBottom: 2
  },
  locationText: {
    color: palette.muted
  },
  hostActions: {
    flexDirection: "row",
    gap: 10
  },
  hostActionButton: {
    flex: 1
  }
});
