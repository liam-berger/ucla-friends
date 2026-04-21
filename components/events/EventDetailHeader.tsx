import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { EventItem } from '../../types/models';
import { Badge } from '../ui/Badge';
import { Avatar } from '../ui/Avatar';
import { CATEGORY_COLORS } from './categoryColors';
import { formatEventTime } from './formatEventTime';
import Colors from '../../constants/Colors';
import { BORDER_RADIUS, FONT_SIZE, SPACING } from '../../constants/Layout';
import { useColorScheme } from '../useColorScheme';

interface EventDetailHeaderProps {
  event: EventItem;
}

export function EventDetailHeader({ event }: EventDetailHeaderProps) {
  const scheme = useColorScheme() ?? 'light';
  const colors = Colors[scheme];
  const isFull = event.attendees.length >= event.maxSize;
  const catColor = CATEGORY_COLORS[event.category];
  const fillPercent = Math.min(event.attendees.length / event.maxSize, 1);

  return (
    <View style={styles.container}>
      {/* Category + host row */}
      <View style={styles.topRow}>
        <Badge label={event.category} color={catColor} />
      </View>

      <Text style={[styles.title, { color: colors.text }]}>{event.title}</Text>

      <View style={styles.hostRow}>
        <Avatar displayName={event.hostName} size={24} />
        <Text style={[styles.host, { color: colors.muted }]}>Hosted by {event.hostName}</Text>
      </View>

      {/* Meta card */}
      <View style={[styles.metaCard, { backgroundColor: colors.surfaceVariant }]}>
        <MetaRow emoji="🕐" label={formatEventTime(event.startsAt)} color={colors.text} />
        <View style={[styles.divider, { backgroundColor: colors.border }]} />
        <MetaRow emoji="📍" label={event.location} color={colors.text} />
        <View style={[styles.divider, { backgroundColor: colors.border }]} />

        {/* Capacity with inline bar */}
        <View style={styles.capacityRow}>
          <Text style={styles.emoji}>👥</Text>
          <View style={styles.capacityContent}>
            <View style={styles.capacityLabelRow}>
              <Text style={[styles.metaLabel, { color: isFull ? '#d32f2f' : colors.text }]}>
                {event.attendees.length} / {event.maxSize} attending
                {isFull ? ' · Full' : ''}
              </Text>
            </View>
            <View style={[styles.capacityBar, { backgroundColor: colors.border }]}>
              <View
                style={[
                  styles.capacityFill,
                  { width: `${fillPercent * 100}%`, backgroundColor: isFull ? '#d32f2f' : catColor },
                ]}
              />
            </View>
          </View>
        </View>
      </View>

      {event.description ? (
        <Text style={[styles.description, { color: colors.text }]}>{event.description}</Text>
      ) : null}
    </View>
  );
}

function MetaRow({ emoji, label, color }: { emoji: string; label: string; color: string }) {
  return (
    <View style={styles.metaRow}>
      <Text style={styles.emoji}>{emoji}</Text>
      <Text style={[styles.metaLabel, { color }]} numberOfLines={2}>{label}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    padding: SPACING.lg,
    gap: SPACING.md,
  },
  topRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACING.sm,
  },
  title: {
    fontSize: FONT_SIZE.xxl,
    fontWeight: '800',
    lineHeight: 36,
    letterSpacing: -0.3,
  },
  hostRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACING.sm,
    marginTop: -SPACING.xs,
  },
  host: {
    fontSize: FONT_SIZE.sm,
  },
  metaCard: {
    borderRadius: BORDER_RADIUS.md,
    overflow: 'hidden',
  },
  metaRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: SPACING.sm + 2,
    paddingHorizontal: SPACING.md,
    gap: SPACING.sm,
  },
  emoji: {
    fontSize: 16,
    width: 22,
    textAlign: 'center',
  },
  metaLabel: {
    flex: 1,
    fontSize: FONT_SIZE.md,
    lineHeight: 22,
  },
  divider: {
    height: StyleSheet.hairlineWidth,
    marginHorizontal: SPACING.md,
  },
  capacityRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: SPACING.sm + 2,
    paddingHorizontal: SPACING.md,
    gap: SPACING.sm,
  },
  capacityContent: {
    flex: 1,
    gap: 6,
  },
  capacityLabelRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  capacityBar: {
    height: 4,
    borderRadius: 2,
    overflow: 'hidden',
  },
  capacityFill: {
    height: '100%',
    borderRadius: 2,
  },
  description: {
    fontSize: FONT_SIZE.md,
    lineHeight: 26,
    opacity: 0.88,
  },
});
