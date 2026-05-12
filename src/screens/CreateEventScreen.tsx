import React, { useState } from "react";
import { Modal, Pressable, ScrollView, StyleSheet, Text, TextInput, View } from "react-native";
import { EVENT_CATEGORY_EMOJIS } from "../domain/events";
import { palette, radii, shadows } from "../theme/palette";
import type { EventCategory } from "../types";
import AppButton from "../ui/AppButton";
import ScreenHeader from "../ui/ScreenHeader";
import ImageWithFallback from "../components/common/ImageWithFallback";
import { impactHaptic, softHaptic } from "../utils/haptics";
import { defaultEventImagesByCategory } from "../ui/eventVisuals";
import { useTheme } from "../theme/ThemeContext";

type Props = {
  title: string;
  location: string;
  date: string;
  time: string;
  description: string;
  groupSize: number;
  category: EventCategory;
  imageUri: string;
  isEditing: boolean;
  isSaving: boolean;
  onBack: () => void;
  onChangeTitle: (value: string) => void;
  onChangeLocation: (value: string) => void;
  onChangeDate: (value: string) => void;
  onChangeTime: (value: string) => void;
  onChangeDescription: (value: string) => void;
  onChangeGroupSize: (value: number) => void;
  onChangeCategory: (value: EventCategory) => void;
  onPickImage: () => void;
  onCreateEvent: () => void;
};

const createCategories = Object.entries(EVENT_CATEGORY_EMOJIS).map(([label, emoji]) => ({
  label: label as EventCategory,
  emoji
}));

const dateOptions = ["Today", "Tomorrow", "Friday", "Saturday", "Sunday", "Next week"];
const timeOptions = [
  "8:00 AM",
  "9:30 AM",
  "11:00 AM",
  "12:30 PM",
  "2:00 PM",
  "3:30 PM",
  "5:00 PM",
  "6:30 PM",
  "8:00 PM",
  "9:30 PM"
];

function formatGroupSize(value: number): string {
  return value >= 50 ? "50+" : String(value);
}

export default function CreateEventScreen({
  title,
  location,
  date,
  time,
  description,
  groupSize,
  category,
  imageUri,
  isEditing,
  isSaving,
  onBack,
  onChangeTitle,
  onChangeLocation,
  onChangeDate,
  onChangeTime,
  onChangeDescription,
  onChangeGroupSize,
  onChangeCategory,
  onPickImage,
  onCreateEvent
}: Props) {
  const { colors } = useTheme();
  const [groupSizeModalOpen, setGroupSizeModalOpen] = useState(false);
  const [groupSizeDraft, setGroupSizeDraft] = useState(String(groupSize));
  const previewImageUri = imageUri || defaultEventImagesByCategory[category];

  const commitGroupSizeDraft = () => {
    const parsedSize = Number.parseInt(groupSizeDraft, 10);
    if (Number.isNaN(parsedSize)) {
      setGroupSizeModalOpen(false);
      return;
    }

    onChangeGroupSize(Math.min(50, Math.max(2, parsedSize)));
    impactHaptic();
    setGroupSizeModalOpen(false);
  };

  return (
    <>
      <ScreenHeader title={isEditing ? "Edit Event" : "Create Event"} onBack={onBack} />

      <ScrollView style={[styles.contentArea, { backgroundColor: colors.background }]} contentContainerStyle={styles.contentPadding}>
        <Text style={[styles.inputLabel, { color: colors.foreground }]}>Event Title</Text>
        <TextInput
          style={[styles.input, { backgroundColor: colors.input, borderColor: colors.border, color: colors.foreground }]}
          value={title}
          onChangeText={onChangeTitle}
          placeholder='e.g. "Coffee at Kerckhoff"'
          placeholderTextColor={colors.muted}
        />

        <Text style={[styles.inputLabel, { color: colors.foreground }]}>Event Photo</Text>
        <Pressable style={[styles.photoPicker, { backgroundColor: colors.card, borderColor: colors.border }]} onPress={onPickImage}>
          <ImageWithFallback uri={previewImageUri} alt="Selected event photo" style={styles.photoPreview} />
          <View style={styles.photoOverlay}>
            <Text style={styles.photoPickerText}>{imageUri ? "Change photo" : "Default photo - tap to override"}</Text>
          </View>
        </Pressable>

        <Text style={[styles.inputLabel, { color: colors.foreground }]}>Category</Text>
        <View style={styles.categoriesWrap}>
          {createCategories.map((item) => (
            <Pressable
              key={item.label}
              style={[
                styles.categoryChip,
                { backgroundColor: colors.card, borderColor: colors.border },
                category === item.label && { backgroundColor: colors.foreground, borderColor: colors.foreground }
              ]}
              onPress={() => {
                softHaptic();
                onChangeCategory(item.label);
              }}
            >
              <Text style={[styles.categoryChipText, { color: category === item.label ? colors.background : colors.foreground }]}>
                {item.emoji} {item.label}
              </Text>
            </Pressable>
          ))}
        </View>

        <Text style={[styles.inputLabel, { color: colors.foreground }]}>When</Text>
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.wheelRow}>
          {dateOptions.map((item) => (
            <Pressable
              key={item}
              style={[
                styles.wheelChip,
                { backgroundColor: colors.cream, borderColor: colors.border },
                date === item && { backgroundColor: colors.foreground, borderColor: colors.foreground }
              ]}
              onPress={() => {
                softHaptic();
                onChangeDate(item);
              }}
            >
              <Text style={[styles.wheelChipText, { color: date === item ? colors.background : colors.foreground }]}>
                {item}
              </Text>
            </Pressable>
          ))}
        </ScrollView>
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.wheelRow}>
          {timeOptions.map((item) => (
            <Pressable
              key={item}
              style={[
                styles.wheelChip,
                { backgroundColor: colors.cream, borderColor: colors.border },
                time === item && { backgroundColor: colors.foreground, borderColor: colors.foreground }
              ]}
              onPress={() => {
                softHaptic();
                onChangeTime(item);
              }}
            >
              <Text style={[styles.wheelChipText, { color: time === item ? colors.background : colors.foreground }]}>
                {item}
              </Text>
            </Pressable>
          ))}
        </ScrollView>

        <Text style={[styles.inputLabel, { color: colors.foreground }]}>Location</Text>
        <TextInput
          style={[styles.input, { backgroundColor: colors.input, borderColor: colors.border, color: colors.foreground }]}
          value={location}
          onChangeText={onChangeLocation}
          placeholder="Building, dorm, or place name"
          placeholderTextColor={colors.muted}
        />

        <Text style={[styles.inputLabel, { color: colors.foreground }]}>Group Size Limit</Text>
        <View style={[styles.sizeCard, { backgroundColor: colors.cream, borderColor: colors.border }]}>
          <Pressable
            onPress={() => {
              impactHaptic();
              onChangeGroupSize(Math.max(2, groupSize - 1));
            }}
            style={[styles.sizeButton, { borderColor: colors.foreground }]}
          >
            <Text style={[styles.sizeButtonText, { color: colors.foreground }]}>−</Text>
          </Pressable>
          <Pressable
            onPress={() => {
              setGroupSizeDraft(String(groupSize));
              setGroupSizeModalOpen(true);
              softHaptic();
            }}
          >
            <Text style={[styles.sizeValue, { color: colors.foreground }]}>{formatGroupSize(groupSize)}</Text>
          </Pressable>
          <Pressable
            onPress={() => {
              impactHaptic();
              onChangeGroupSize(Math.min(50, groupSize + 1));
            }}
            style={[styles.sizeButton, { borderColor: colors.foreground }]}
          >
            <Text style={[styles.sizeButtonText, { color: colors.foreground }]}>＋</Text>
          </Pressable>
        </View>

        <Text style={[styles.inputLabel, { color: colors.foreground }]}>Description (optional)</Text>
        <TextInput
          style={[styles.input, styles.textarea, { backgroundColor: colors.input, borderColor: colors.border, color: colors.foreground }]}
          value={description}
          onChangeText={onChangeDescription}
          multiline
          placeholder="Add details, vibe, or what to bring..."
          placeholderTextColor={colors.muted}
        />

        <Text style={[styles.inputLabel, { color: colors.foreground }]}>Visibility</Text>
        <View style={[styles.visibilityNotice, { backgroundColor: colors.card, borderColor: colors.border }]}>
          <Text style={[styles.visibilityTitle, { color: colors.foreground }]}>🌍 Public events for this beta</Text>
          <Text style={[styles.visibilityText, { color: colors.muted }]}>Private and invite-only events will be added in a later phase.</Text>
        </View>

        <AppButton
          label={isSaving ? "Saving..." : isEditing ? "Save Event" : "Create Event"}
          onPress={onCreateEvent}
          disabled={isSaving}
        />
      </ScrollView>

      <Modal transparent visible={groupSizeModalOpen} animationType="fade">
        <View style={styles.modalScrim}>
          <View style={[styles.modalCard, { backgroundColor: colors.cream }]}>
            <Text style={[styles.modalTitle, { color: colors.foreground }]}>Set group size</Text>
            <Text style={[styles.modalBody, { color: colors.muted }]}>Choose between 2 and 50. The app displays 50 as 50+.</Text>
            <TextInput
              style={[styles.modalInput, { backgroundColor: colors.card, borderColor: colors.border, color: colors.foreground }]}
              value={groupSizeDraft}
              keyboardType="number-pad"
              onChangeText={setGroupSizeDraft}
              autoFocus
            />
            <View style={styles.modalActions}>
              <Pressable style={[styles.modalButton, { backgroundColor: colors.card }]} onPress={() => setGroupSizeModalOpen(false)}>
                <Text style={[styles.modalButtonText, { color: colors.foreground }]}>Cancel</Text>
              </Pressable>
              <Pressable style={[styles.modalButton, { backgroundColor: colors.foreground }]} onPress={commitGroupSizeDraft}>
                <Text style={[styles.modalButtonText, { color: colors.background }]}>Save</Text>
              </Pressable>
            </View>
          </View>
        </View>
      </Modal>
    </>
  );
}

const styles = StyleSheet.create({
  contentArea: {
    flex: 1
  },
  contentPadding: {
    paddingHorizontal: 16,
    paddingTop: 2,
    paddingBottom: 124,
    gap: 10
  },
  inputLabel: {
    marginTop: 8,
    fontSize: 13,
    fontWeight: "700",
    color: palette.foreground
  },
  input: {
    backgroundColor: "rgba(255,255,255,0.72)",
    borderWidth: 1,
    borderColor: palette.border,
    borderRadius: radii.md,
    paddingHorizontal: 12,
    paddingVertical: 11,
    color: palette.foreground
  },
  photoPicker: {
    borderWidth: 1,
    borderColor: palette.border,
    borderRadius: 14,
    backgroundColor: palette.card,
    minHeight: 150,
    overflow: "hidden",
    alignItems: "center",
    justifyContent: "center"
  },
  photoPickerText: {
    color: "#FFFFFF",
    fontWeight: "900",
    fontSize: 12
  },
  photoPreview: {
    width: "100%",
    height: 160
  },
  photoOverlay: {
    position: "absolute",
    right: 10,
    bottom: 10,
    backgroundColor: "rgba(32, 27, 22, 0.72)",
    borderRadius: radii.pill,
    paddingHorizontal: 12,
    paddingVertical: 7
  },
  categoriesWrap: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 8,
    marginTop: 3
  },
  categoryChip: {
    backgroundColor: palette.card,
    borderColor: palette.border,
    borderWidth: 1,
    borderRadius: 999,
    paddingHorizontal: 12,
    paddingVertical: 8
  },
  categoryChipActive: {
    backgroundColor: palette.foreground,
    borderColor: palette.foreground
  },
  categoryChipText: {
    color: palette.foreground,
    fontWeight: "600",
    fontSize: 12
  },
  categoryChipTextActive: {
    color: "white"
  },
  wheelRow: {
    flexDirection: "row",
    gap: 8,
    paddingRight: 16
  },
  wheelChip: {
    borderRadius: radii.pill,
    borderWidth: 1,
    borderColor: palette.border,
    backgroundColor: palette.cream,
    paddingHorizontal: 14,
    paddingVertical: 10
  },
  wheelChipActive: {
    backgroundColor: palette.foreground,
    borderColor: palette.foreground
  },
  wheelChipText: {
    color: palette.foreground,
    fontWeight: "800",
    fontSize: 12
  },
  wheelChipTextActive: {
    color: palette.cream
  },
  sizeCard: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 1,
    borderColor: palette.border,
    borderRadius: radii.lg,
    backgroundColor: palette.cream,
    paddingVertical: 12,
    gap: 20,
    marginTop: 3
  },
  sizeButton: {
    width: 42,
    height: 42,
    borderRadius: 21,
    borderWidth: 1,
    borderColor: palette.foreground,
    alignItems: "center",
    justifyContent: "center"
  },
  sizeButtonText: {
    color: palette.foreground,
    fontSize: 24,
    fontWeight: "700"
  },
  sizeValue: {
    fontSize: 34,
    fontWeight: "900",
    color: palette.foreground,
    minWidth: 40,
    textAlign: "center"
  },
  textarea: {
    minHeight: 84,
    textAlignVertical: "top"
  },
  visibilityNotice: {
    flex: 1,
    borderWidth: 1,
    borderColor: palette.border,
    borderRadius: radii.lg,
    backgroundColor: palette.card,
    padding: 12
  },
  visibilityTitle: {
    fontWeight: "700",
    color: palette.foreground,
    marginBottom: 3
  },
  visibilityText: {
    fontSize: 12,
    color: palette.muted
  },
  modalScrim: {
    flex: 1,
    backgroundColor: "rgba(32, 27, 22, 0.28)",
    justifyContent: "center",
    paddingHorizontal: 24
  },
  modalCard: {
    backgroundColor: palette.cream,
    borderRadius: radii.lg,
    padding: 18,
    ...shadows.raised
  },
  modalTitle: {
    color: palette.foreground,
    fontSize: 22,
    fontWeight: "900"
  },
  modalBody: {
    color: palette.muted,
    marginTop: 6,
    lineHeight: 20
  },
  modalInput: {
    marginTop: 14,
    borderRadius: radii.md,
    backgroundColor: palette.card,
    borderWidth: 1,
    borderColor: palette.border,
    paddingHorizontal: 14,
    paddingVertical: 12,
    fontSize: 22,
    color: palette.foreground,
    fontWeight: "900",
    textAlign: "center"
  },
  modalActions: {
    flexDirection: "row",
    gap: 10,
    marginTop: 14
  },
  modalButton: {
    flex: 1,
    borderRadius: radii.pill,
    backgroundColor: palette.card,
    paddingVertical: 12,
    alignItems: "center"
  },
  modalButtonPrimary: {
    backgroundColor: palette.foreground
  },
  modalButtonText: {
    color: palette.foreground,
    fontWeight: "900"
  },
  modalButtonTextPrimary: {
    color: palette.cream
  }
});
