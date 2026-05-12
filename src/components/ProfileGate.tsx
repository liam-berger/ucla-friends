import React, { useMemo, useState } from "react";
import { Pressable, StyleSheet, Text, TextInput, View } from "react-native";
import { DEFAULT_PROFILE_RATING } from "../domain/profile";
import { UserProfile } from "../types";

type Props = {
  onDone: (user: UserProfile) => void;
};

export default function ProfileGate({ onDone }: Props) {
  const [displayName, setDisplayName] = useState("");
  const [year, setYear] = useState("");
  const [pfpUrl, setPfpUrl] = useState("");
  const [about, setAbout] = useState("");

  const canSubmit = useMemo(() => {
    return displayName.trim().length > 1 && year.trim().length > 0 && about.trim().length > 0;
  }, [about, displayName, year]);

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Set up your Friends profile</Text>
      <Text style={styles.subtitle}>Add a few details so other Bruins know who they are meeting.</Text>
      <TextInput
        placeholder="Display name"
        placeholderTextColor="#6B7280"
        style={styles.input}
        value={displayName}
        onChangeText={setDisplayName}
      />
      <TextInput
        placeholder="Year (e.g., 2nd Year, Grad)"
        placeholderTextColor="#6B7280"
        style={styles.input}
        value={year}
        onChangeText={setYear}
      />
      <TextInput
        placeholder="Profile photo URL"
        placeholderTextColor="#6B7280"
        style={styles.input}
        value={pfpUrl}
        onChangeText={setPfpUrl}
        autoCapitalize="none"
      />
      <TextInput
        placeholder="About you"
        placeholderTextColor="#6B7280"
        style={styles.input}
        value={about}
        onChangeText={setAbout}
      />
      <Pressable
        style={[styles.button, !canSubmit && styles.buttonDisabled]}
        disabled={!canSubmit}
        onPress={() =>
          onDone({
            id: `usr-${Date.now()}`,
            displayName: displayName.trim(),
            year: year.trim(),
            pfpUrl: pfpUrl.trim(),
            about: about.trim(),
            rating: DEFAULT_PROFILE_RATING
          })
        }
      >
        <Text style={styles.buttonText}>Continue</Text>
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    width: "100%",
    padding: 20,
    gap: 10,
    backgroundColor: "#FFFDF9",
    borderRadius: 16,
    borderWidth: 1,
    borderColor: "#E5E7EB"
  },
  title: {
    fontSize: 22,
    fontWeight: "700",
    color: "#111827"
  },
  subtitle: {
    color: "#4B5563",
    marginBottom: 8
  },
  input: {
    borderWidth: 1,
    borderColor: "#D1D5DB",
    borderRadius: 12,
    paddingHorizontal: 12,
    paddingVertical: 10,
    color: "#111827",
    backgroundColor: "#FFFFFF"
  },
  button: {
    marginTop: 8,
    backgroundColor: "#0B4F6C",
    borderRadius: 12,
    paddingVertical: 12,
    alignItems: "center"
  },
  buttonDisabled: {
    opacity: 0.5
  },
  buttonText: {
    color: "#FFFFFF",
    fontWeight: "700"
  }
});
