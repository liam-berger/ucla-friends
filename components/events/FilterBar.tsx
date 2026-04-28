import React from 'react';
import { Platform, Pressable, ScrollView, StyleSheet, Text } from 'react-native';
import { EventCategory } from '../../types/enums';
import { CATEGORY_COLORS } from './categoryColors';
import { UCLA_BLUE } from '../../constants/Colors';
import { BORDER_RADIUS, FONT_SIZE, SPACING } from '../../constants/Layout';

interface FilterBarProps {
  selected: EventCategory | null;
  onSelect: (category: EventCategory | null) => void;
}

const CATEGORIES = Object.values(EventCategory);

export function FilterBar({ selected, onSelect }: FilterBarProps) {
  return (
    <ScrollView
      horizontal
      showsHorizontalScrollIndicator={false}
      contentContainerStyle={styles.container}
    >
      <Chip
        label="All"
        active={selected === null}
        color={UCLA_BLUE}
        onPress={() => onSelect(null)}
      />
      {CATEGORIES.map((cat) => (
        <Chip
          key={cat}
          label={cat}
          active={selected === cat}
          color={CATEGORY_COLORS[cat]}
          onPress={() => onSelect(selected === cat ? null : cat)}
        />
      ))}
    </ScrollView>
  );
}

function Chip({
  label,
  active,
  color,
  onPress,
}: {
  label: string;
  active: boolean;
  color: string;
  onPress: () => void;
}) {
  return (
    <Pressable
      onPress={onPress}
      style={[
        styles.chip,
        { borderColor: color },
        active && { backgroundColor: color },
      ]}
    >
      <Text style={[styles.chipLabel, { color: active ? '#fff' : color }]}>
        {label}
      </Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  container: {
    paddingHorizontal: SPACING.md,
    paddingVertical: SPACING.sm,
    gap: SPACING.sm,
    flexDirection: 'row',
  },
  chip: {
    borderWidth: 1.5,
    borderRadius: BORDER_RADIUS.full,
    paddingVertical: SPACING.xs,
    paddingHorizontal: SPACING.md,
    ...(Platform.OS === 'web' ? { cursor: 'pointer' as any, userSelect: 'none' as any } : {}),
  },
  chipLabel: {
    fontSize: FONT_SIZE.sm,
    fontWeight: '600',
  },
});
