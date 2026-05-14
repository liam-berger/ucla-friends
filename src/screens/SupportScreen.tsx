import React from "react";
import { Linking, Pressable, ScrollView, StyleSheet, Text, View } from "react-native";
import ScreenHeader from "../ui/ScreenHeader";
import { useTheme } from "../theme/ThemeContext";

const SUPPORT_EMAIL = "parsailes@g.ucla.edu";

type Props = {
  onBack: () => void;
};

export default function SupportScreen({ onBack }: Props) {
  const { colors } = useTheme();

  const onEmailPress = () => {
    void Linking.openURL(`mailto:${SUPPORT_EMAIL}`);
  };

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      <ScreenHeader title="Contact Support" onBack={onBack} />
      <ScrollView
        contentContainerStyle={styles.content}
        showsVerticalScrollIndicator={false}
      >
        <Text style={[styles.body, { color: colors.foreground }]}>
          Bruin Plans is a student-built social planning app for UCLA students. If you need help
          with the app, encounter a bug, want to report safety issues, or want your data removed,
          contact us.
        </Text>

        <Text style={[styles.h2, { color: colors.accent }]}>Support Contact</Text>
        <Pressable
          onPress={onEmailPress}
          style={[styles.contactCard, { backgroundColor: colors.cream, borderColor: colors.border }]}
        >
          <Text style={[styles.contactLabel, { color: colors.muted }]}>Email</Text>
          <Text style={[styles.contactEmail, { color: colors.accent }]}>{SUPPORT_EMAIL}</Text>
          <Text style={[styles.contactHint, { color: colors.muted }]}>Tap to open in Mail</Text>
        </Pressable>
        <Text style={[styles.body, { color: colors.foreground }]}>
          We aim to respond within 3 business days.
        </Text>

        <Text style={[styles.h2, { color: colors.accent }]}>Common Issues</Text>

        <Text style={[styles.h3, { color: colors.foreground }]}>Account deletion</Text>
        <Text style={[styles.body, { color: colors.foreground }]}>
          Open the app, go to Profile, then tap Delete Account. This removes your profile, hosted
          events, messages, saved events, push tokens, reports, blocking records, and uploaded
          files.
        </Text>

        <Text style={[styles.h3, { color: colors.foreground }]}>Reporting a user or event</Text>
        <Text style={[styles.body, { color: colors.foreground }]}>
          From an event detail screen, use the report option. From a user's profile, you can report
          or block them. Reports go to our moderation queue for review.
        </Text>

        <Text style={[styles.h3, { color: colors.foreground }]}>Login problems</Text>
        <Text style={[styles.body, { color: colors.foreground }]}>
          Bruin Plans is restricted to UCLA email addresses (@ucla.edu and @g.ucla.edu). If email
          confirmation is enabled, check your inbox after sign up to confirm your account before
          logging in.
        </Text>

        <Text style={[styles.h3, { color: colors.foreground }]}>Bugs and feature requests</Text>
        <Text style={[styles.body, { color: colors.foreground }]}>
          Email the address above with a short description and screenshot if relevant.
        </Text>

        <Text style={[styles.h2, { color: colors.accent }]}>UCLA Affiliation</Text>
        <Text style={[styles.body, { color: colors.foreground }]}>
          Bruin Plans is not an official UCLA application and is not operated by UCLA.
        </Text>
      </ScrollView>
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
  h2: {
    fontSize: 17,
    fontWeight: "800",
    marginTop: 18,
    marginBottom: 4
  },
  h3: {
    fontSize: 15,
    fontWeight: "700",
    marginTop: 12,
    marginBottom: 2
  },
  body: {
    fontSize: 15,
    lineHeight: 22,
    marginBottom: 4
  },
  contactCard: {
    borderRadius: 12,
    borderWidth: 1,
    padding: 14,
    marginTop: 8,
    marginBottom: 6
  },
  contactLabel: {
    fontSize: 13,
    fontWeight: "700",
    textTransform: "uppercase",
    letterSpacing: 0.5
  },
  contactEmail: {
    fontSize: 17,
    fontWeight: "800",
    marginTop: 2
  },
  contactHint: {
    fontSize: 12,
    marginTop: 4
  }
});
