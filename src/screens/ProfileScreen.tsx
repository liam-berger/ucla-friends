import React from "react";
import { Linking, Pressable, ScrollView, StyleSheet, Text, TextInput, View } from "react-native";
import { getHostedEvents } from "../domain/eventState";
import type { AppScreen } from "../navigation/types";
import { palette, radii, shadows } from "../theme/palette";
import type { EventItem, UserProfile } from "../types";
import AppButton from "../ui/AppButton";
import BottomNav from "../ui/BottomNav";
import { eventEmojis, getEventImageUri } from "../ui/eventVisuals";
import ScreenHeader from "../ui/ScreenHeader";
import ImageWithFallback from "../components/common/ImageWithFallback";
import { initials } from "../utils/user";
import { useTheme } from "../theme/ThemeContext";
import { getProfileImageUri } from "../ui/profileVisuals";

const PRIVACY_POLICY_URL = "https://github.com/liamgd/ucla-friends/blob/main/docs/privacy-policy.md";
const SUPPORT_URL = "https://github.com/liamgd/ucla-friends/issues";

function openExternalUrl(url: string): void {
  void Linking.openURL(url);
}

type Props = {
  screen: AppScreen;
  profile: UserProfile;
  isCurrentUser: boolean;
  events: EventItem[];
  reportCount: number;
  displayNameDraft: string;
  yearDraft: string;
  aboutDraft: string;
  isDarkMode: boolean;
  notificationStatus: "idle" | "registered" | "denied" | "unsupported" | "error";
  notificationMessage: string;
  isSaving: boolean;
  onBack: () => void;
  onNavigate: (screen: AppScreen) => void;
  onChangeDisplayName: (value: string) => void;
  onChangeYear: (value: string) => void;
  onChangeAbout: (value: string) => void;
  onToggleTheme: () => void;
  onEnableNotifications: () => void;
  onSaveProfile: () => void;
  onChangePhoto: () => void;
  onOpenModerationQueue: () => void;
  onReport: () => void;
  onBlock: () => void;
  onSignOut: () => void;
  onDeleteAccount: () => void;
};

export default function ProfileScreen({
  screen,
  profile,
  isCurrentUser,
  events,
  reportCount,
  displayNameDraft,
  yearDraft,
  aboutDraft,
  isDarkMode,
  notificationStatus,
  notificationMessage,
  isSaving,
  onBack,
  onNavigate,
  onChangeDisplayName,
  onChangeYear,
  onChangeAbout,
  onToggleTheme,
  onEnableNotifications,
  onSaveProfile,
  onChangePhoto,
  onOpenModerationQueue,
  onReport,
  onBlock,
  onSignOut,
  onDeleteAccount
}: Props) {
  const { colors } = useTheme();
  const hostedEvents = getHostedEvents(events, profile.id);
  const ratingText = `${profile.rating.toFixed(1)} trusted by Bruins`;

  return (
    <>
      <ScreenHeader title="Profile" onBack={onBack} />

      <ScrollView style={[styles.contentArea, { backgroundColor: colors.background }]} contentContainerStyle={styles.contentPadding}>
        <View style={styles.profileTopGradient} />
        <View style={[styles.profileCard, { backgroundColor: colors.cream, borderColor: colors.border }]}>
          <Pressable disabled={!isCurrentUser} onPress={onChangePhoto}>
            <ImageWithFallback
              uri={getProfileImageUri(profile)}
              alt={profile.displayName}
              style={styles.profileAvatar}
              fallbackLabel={initials(profile.displayName)}
            />
          </Pressable>
          {isCurrentUser ? (
            <Text onPress={onChangePhoto} style={[styles.changePhotoLink, { color: colors.accent }]}>
              Upload profile photo
            </Text>
          ) : null}
          <Text style={[styles.profileName, { color: colors.foreground }]}>{profile.displayName}</Text>
          <Text style={[styles.profileMeta, { color: colors.muted }]}>{profile.year}</Text>
          <Text style={styles.profileRating}>★★★★★ {ratingText}</Text>
        </View>

        {isCurrentUser ? (
          <View style={[styles.editCard, { backgroundColor: colors.cream, borderColor: colors.border }]}>
            <Text style={[styles.detailSectionTitle, { color: colors.foreground }]}>Edit Profile</Text>
            <Pressable
              style={[styles.themeToggle, { backgroundColor: colors.card, borderColor: colors.border }]}
              onPress={onToggleTheme}
            >
              <Text style={[styles.themeToggleText, { color: colors.foreground }]}>
                {isDarkMode ? "Switch to Light Mode" : "Switch to Dark Mode"}
              </Text>
            </Pressable>
            <Text style={[styles.inputLabel, { color: colors.foreground }]}>Display name</Text>
            <TextInput
              style={[styles.input, { backgroundColor: colors.input, borderColor: colors.border, color: colors.foreground }]}
              value={displayNameDraft}
              onChangeText={onChangeDisplayName}
              placeholder="Your display name"
              placeholderTextColor={colors.muted}
            />
            <Text style={[styles.inputLabel, { color: colors.foreground }]}>Year</Text>
            <TextInput
              style={[styles.input, { backgroundColor: colors.input, borderColor: colors.border, color: colors.foreground }]}
              value={yearDraft}
              onChangeText={onChangeYear}
              placeholder="e.g. Third year"
              placeholderTextColor={colors.muted}
            />
            <Text style={[styles.inputLabel, { color: colors.foreground }]}>About</Text>
            <TextInput
              style={[styles.input, styles.aboutInput, { backgroundColor: colors.input, borderColor: colors.border, color: colors.foreground }]}
              value={aboutDraft}
              onChangeText={onChangeAbout}
              multiline
              placeholder="What should other Bruins know about you?"
              placeholderTextColor={colors.muted}
            />
            <AppButton label={isSaving ? "Saving..." : "Save Profile"} onPress={onSaveProfile} disabled={isSaving} />
          </View>
        ) : null}

        {isCurrentUser ? (
          <View style={[styles.notificationCard, { backgroundColor: colors.cream, borderColor: colors.border }]}>
            <View>
              <Text style={[styles.notificationKicker, { color: colors.accent }]}>IPHONE BETA</Text>
              <Text style={[styles.notificationTitle, { color: colors.foreground }]}>Notifications</Text>
            </View>
            <Text style={[styles.notificationBody, { color: colors.muted }]}>{notificationMessage}</Text>
            <View style={[styles.notificationStatusPill, { backgroundColor: colors.card, borderColor: colors.border }]}>
              <Text style={[styles.notificationStatusText, { color: colors.foreground }]}>
                Status: {notificationStatus}
              </Text>
            </View>
            <AppButton
              label={notificationStatus === "registered" ? "Refresh Notification Token" : "Enable Notifications"}
              variant="secondary"
              onPress={onEnableNotifications}
              disabled={isSaving}
            />
          </View>
        ) : null}

        {isCurrentUser ? (
          <View style={[styles.notificationCard, { backgroundColor: colors.cream, borderColor: colors.border }]}>
            <View>
              <Text style={[styles.notificationKicker, { color: colors.accent }]}>SAFETY</Text>
              <Text style={[styles.notificationTitle, { color: colors.foreground }]}>Privacy & Support</Text>
            </View>
            <Text style={[styles.notificationBody, { color: colors.muted }]}>
              Report unsafe content from profiles or events, block users from their profile, and delete your account here anytime.
            </Text>
            <AppButton
              label="Privacy Policy"
              variant="secondary"
              onPress={() => openExternalUrl(PRIVACY_POLICY_URL)}
              disabled={isSaving}
            />
            <AppButton
              label="Contact Support"
              variant="secondary"
              onPress={() => openExternalUrl(SUPPORT_URL)}
              disabled={isSaving}
            />
          </View>
        ) : null}

        <View style={styles.profileStatsRow}>
          <View style={[styles.profileStatCard, { backgroundColor: colors.card, borderColor: colors.border }]}>
            <Text style={[styles.profileStatValue, { color: colors.foreground }]}>{events.length}</Text>
            <Text style={[styles.profileStatLabel, { color: colors.muted }]}>Events</Text>
          </View>
          <View style={[styles.profileStatCard, { backgroundColor: colors.card, borderColor: colors.border }]}>
            <Text style={[styles.profileStatValue, { color: colors.foreground }]}>{hostedEvents.length}</Text>
            <Text style={[styles.profileStatLabel, { color: colors.muted }]}>Hosted</Text>
          </View>
          <View style={[styles.profileStatCard, { backgroundColor: colors.card, borderColor: colors.border }]}>
            <Text style={[styles.profileStatValue, { color: colors.foreground }]}>{reportCount}</Text>
            <Text style={[styles.profileStatLabel, { color: colors.muted }]}>Reports</Text>
          </View>
        </View>

        <Text style={[styles.detailSectionTitle, { color: colors.foreground }]}>About</Text>
        <View style={[styles.cardBlock, { backgroundColor: colors.cream, borderColor: colors.border }]}>
          <Text style={[styles.detailBody, { color: colors.muted }]}>{profile.about}</Text>
        </View>

        <Text style={[styles.detailSectionTitle, { color: colors.foreground }]}>{isCurrentUser ? "My Events" : "Hosted Events"}</Text>
        {hostedEvents.slice(0, 2).map((event) => (
          <View key={`profile-${event.id}`} style={[styles.myEventCard, { backgroundColor: colors.card, borderColor: colors.border }]}>
            <ImageWithFallback uri={getEventImageUri(event)} alt={event.title} style={styles.myEventImage} />
            <View style={styles.myEventBody}>
              <Text style={[styles.myEventTitle, { color: colors.foreground }]}>{eventEmojis[event.id] ?? "✨"} {event.title}</Text>
              <Text style={[styles.myEventMeta, { color: colors.muted }]}>{event.startsAt}</Text>
            </View>
          </View>
        ))}
        {hostedEvents.length === 0 ? (
          <Text style={[styles.emptyText, { color: colors.muted }]}>
            {isCurrentUser ? "You have not hosted an event yet." : "No hosted events yet."}
          </Text>
        ) : null}

        {!isCurrentUser ? (
          <>
            <AppButton label="Report User" variant="danger" onPress={onReport} disabled={isSaving} />
            <AppButton label="Block User" variant="secondary" onPress={onBlock} disabled={isSaving} />
          </>
        ) : null}
        {isCurrentUser ? (
          <>
            <AppButton label="Moderation Queue" variant="secondary" onPress={onOpenModerationQueue} disabled={isSaving} />
            <AppButton label={isSaving ? "Working..." : "Sign Out"} variant="secondary" onPress={onSignOut} disabled={isSaving} />
            <AppButton label="Delete Account" variant="danger" onPress={onDeleteAccount} disabled={isSaving} />
          </>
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
    paddingTop: 2,
    paddingBottom: 124,
    gap: 10
  },
  profileTopGradient: {
    height: 118,
    borderRadius: radii.xl,
    backgroundColor: palette.apricot,
    opacity: 0.82
  },
  profileCard: {
    marginTop: -50,
    alignItems: "center",
    backgroundColor: palette.cream,
    borderRadius: radii.xl,
    borderWidth: 1,
    borderColor: palette.border,
    padding: 16,
    ...shadows.soft
  },
  profileAvatar: {
    width: 88,
    height: 88,
    borderRadius: 44,
    marginTop: -44,
    borderWidth: 4,
    borderColor: "#FFFFFF"
  },
  profileName: {
    marginTop: 8,
    fontSize: 24,
    fontWeight: "900",
    color: palette.foreground
  },
  changePhotoLink: {
    color: palette.accent,
    fontSize: 12,
    fontWeight: "800",
    marginTop: 8
  },
  profileMeta: {
    color: palette.muted,
    marginTop: 2
  },
  profileRating: {
    marginTop: 8,
    color: "#A75C1D",
    fontWeight: "900"
  },
  profileStatsRow: {
    flexDirection: "row",
    gap: 8
  },
  editCard: {
    backgroundColor: palette.cream,
    borderRadius: radii.lg,
    borderWidth: 1,
    borderColor: palette.border,
    padding: 12,
    gap: 8,
    ...shadows.soft
  },
  notificationCard: {
    backgroundColor: palette.cream,
    borderRadius: radii.lg,
    borderWidth: 1,
    borderColor: palette.border,
    padding: 12,
    gap: 8,
    ...shadows.soft
  },
  notificationKicker: {
    fontSize: 10,
    fontWeight: "900",
    letterSpacing: 1.1
  },
  notificationTitle: {
    fontSize: 18,
    fontWeight: "900"
  },
  notificationBody: {
    fontSize: 12,
    lineHeight: 18
  },
  notificationStatusPill: {
    borderRadius: radii.pill,
    borderWidth: 1,
    paddingHorizontal: 12,
    paddingVertical: 8,
    alignSelf: "flex-start"
  },
  notificationStatusText: {
    fontSize: 11,
    fontWeight: "900"
  },
  themeToggle: {
    borderWidth: 1,
    borderRadius: radii.pill,
    paddingHorizontal: 14,
    paddingVertical: 11,
    alignItems: "center"
  },
  themeToggleText: {
    fontWeight: "900",
    fontSize: 12
  },
  inputLabel: {
    color: palette.foreground,
    fontSize: 12,
    fontWeight: "800"
  },
  input: {
    backgroundColor: "rgba(255,255,255,0.75)",
    borderWidth: 1,
    borderColor: palette.border,
    borderRadius: radii.md,
    paddingHorizontal: 12,
    paddingVertical: 10,
    color: palette.foreground
  },
  aboutInput: {
    minHeight: 90,
    textAlignVertical: "top"
  },
  profileStatCard: {
    flex: 1,
    backgroundColor: palette.card,
    borderRadius: radii.lg,
    borderWidth: 1,
    borderColor: palette.border,
    padding: 12,
    alignItems: "center"
  },
  profileStatValue: {
    fontSize: 20,
    fontWeight: "900",
    color: palette.foreground
  },
  profileStatLabel: {
    fontSize: 12,
    color: palette.muted,
    marginTop: 2
  },
  detailSectionTitle: {
    fontSize: 14,
    fontWeight: "800",
    color: palette.foreground,
    marginTop: 10
  },
  cardBlock: {
    backgroundColor: palette.cream,
    borderRadius: radii.lg,
    borderWidth: 1,
    borderColor: palette.border,
    padding: 12
  },
  detailBody: {
    fontSize: 13,
    color: palette.muted,
    lineHeight: 20
  },
  myEventCard: {
    flexDirection: "row",
    backgroundColor: palette.card,
    borderRadius: radii.lg,
    borderWidth: 1,
    borderColor: palette.border,
    overflow: "hidden"
  },
  myEventImage: {
    width: 92,
    height: 92
  },
  myEventBody: {
    flex: 1,
    padding: 12,
    justifyContent: "center",
    gap: 4
  },
  myEventTitle: {
    fontWeight: "800",
    color: palette.foreground
  },
  myEventMeta: {
    color: palette.muted,
    fontSize: 12
  },
  emptyText: {
    color: palette.muted,
    fontSize: 12
  }
});
