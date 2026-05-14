import React from "react";
import { ScrollView, StyleSheet, Text, View } from "react-native";
import ScreenHeader from "../ui/ScreenHeader";
import { useTheme } from "../theme/ThemeContext";

type Props = {
  onBack: () => void;
};

export default function PrivacyScreen({ onBack }: Props) {
  const { colors } = useTheme();

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      <ScreenHeader title="Privacy Policy" onBack={onBack} />
      <ScrollView
        contentContainerStyle={styles.content}
        showsVerticalScrollIndicator={false}
      >
        <Text style={[styles.meta, { color: colors.muted }]}>Last updated: May 12, 2026</Text>

        <Text style={[styles.body, { color: colors.foreground }]}>
          Bruin Plans is a student-built event and group chat app for UCLA students. This policy
          explains what data the app collects, why it is used, and how users can delete their account.
        </Text>

        <Text style={[styles.h2, { color: colors.accent }]}>Data We Collect</Text>
        <Bullet color={colors.foreground}>
          Account data: UCLA email address through Supabase Auth, user ID, display name, year,
          profile photo URL, about section, and static trust rating.
        </Bullet>
        <Bullet color={colors.foreground}>
          Event data: event title, description, category, location, time, host, attendees, capacity,
          and event photo URL.
        </Bullet>
        <Bullet color={colors.foreground}>
          Chat data: messages, message photos, replies, reactions, sender, and event chat ID.
        </Bullet>
        <Bullet color={colors.foreground}>
          Safety data: reports submitted by users, report reason, optional report notes, target user
          or event, and report status.
        </Bullet>
        <Bullet color={colors.foreground}>
          Beta reliability data: first-party analytics events such as app open, sign in, event view,
          save, create, join, message send, notification opt-in, and report submit. The app does not
          intentionally track message text, report notes, email addresses, or image URLs in
          analytics events.
        </Bullet>
        <Bullet color={colors.foreground}>
          Notification data: Expo push token, platform, device name, enabled state, delivery status,
          and related event/message IDs.
        </Bullet>

        <Text style={[styles.h2, { color: colors.accent }]}>How We Use Data</Text>
        <Bullet color={colors.foreground}>To authenticate UCLA students and restore sessions.</Bullet>
        <Bullet color={colors.foreground}>
          To show public event listings, attendee lists, user profiles, and joined event chats.
        </Bullet>
        <Bullet color={colors.foreground}>To upload and display profile, event, and chat photos.</Bullet>
        <Bullet color={colors.foreground}>
          To send optional push notifications for joined event chats, event joins, and host updates.
        </Bullet>
        <Bullet color={colors.foreground}>
          To review reports, block abusive behavior, and moderate user-generated content.
        </Bullet>
        <Bullet color={colors.foreground}>
          To understand beta reliability and improve the app without collecting message text or
          report notes for analytics.
        </Bullet>

        <Text style={[styles.h2, { color: colors.accent }]}>User-Generated Content And Safety</Text>
        <Text style={[styles.body, { color: colors.foreground }]}>
          Bruin Plans includes user-generated profiles, events, images, messages, replies, and
          reactions. Users can report people and events from inside the app. Users can also block
          other users; blocked users' hosted events and chat messages are hidden from the blocker,
          and blocked users cannot send push notifications to that blocker.
        </Text>

        <Text style={[styles.h2, { color: colors.accent }]}>Third-Party Services</Text>
        <Text style={[styles.body, { color: colors.foreground }]}>
          Bruin Plans uses Supabase for authentication, database, realtime sync, storage, Edge
          Functions, and first-party analytics tables. Bruin Plans uses Expo services for app builds
          and optional push notification delivery.
        </Text>

        <Text style={[styles.h2, { color: colors.accent }]}>Data Deletion</Text>
        <Text style={[styles.body, { color: colors.foreground }]}>
          Users can delete their account in the app from Profile → Delete Account. Account deletion
          removes the user's profile, hosted events, messages, saved events, push tokens, reports
          submitted by the user, blocking records, and uploaded files in that user's storage folders
          where available.
        </Text>
        <Text style={[styles.body, { color: colors.foreground }]}>
          Some limited records may be retained if required for legal, security, abuse-prevention, or
          operational reasons.
        </Text>

        <Text style={[styles.h2, { color: colors.accent }]}>Contact</Text>
        <Text style={[styles.body, { color: colors.foreground }]}>
          For privacy, safety, or support requests, email: parsailes@g.ucla.edu
        </Text>

        <Text style={[styles.h2, { color: colors.accent }]}>UCLA Affiliation</Text>
        <Text style={[styles.body, { color: colors.foreground }]}>
          Bruin Plans is not an official UCLA application and is not operated by UCLA.
        </Text>
      </ScrollView>
    </View>
  );
}

function Bullet({ children, color }: { children: React.ReactNode; color: string }) {
  return (
    <View style={styles.bulletRow}>
      <Text style={[styles.bulletDot, { color }]}>•</Text>
      <Text style={[styles.bulletText, { color }]}>{children}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1
  },
  content: {
    padding: 20,
    paddingBottom: 48,
    gap: 6
  },
  meta: {
    fontSize: 13,
    marginBottom: 8
  },
  h2: {
    fontSize: 17,
    fontWeight: "800",
    marginTop: 18,
    marginBottom: 4
  },
  body: {
    fontSize: 15,
    lineHeight: 22,
    marginBottom: 4
  },
  bulletRow: {
    flexDirection: "row",
    paddingLeft: 4,
    marginBottom: 4
  },
  bulletDot: {
    fontSize: 16,
    width: 16,
    lineHeight: 22
  },
  bulletText: {
    flex: 1,
    fontSize: 15,
    lineHeight: 22
  }
});
