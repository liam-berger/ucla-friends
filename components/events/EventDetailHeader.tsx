import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { EventItem } from '../../types/models';
import { Badge } from '../ui/Badge';
import { Avatar } from '../ui/Avatar';
import { CATEGORY_COLORS } from './categoryColors';
import { formatEventTime } from './formatEventTime';
import Colors from '../../constants/Colors';
import { FONT_SIZE, SPACING } from '../../constants/Layout';
import { useColorScheme } from '../useColorScheme';

interface EventDetailHeaderProps {
  event: EventItem;
}

export function EventDetailHeader({ event }: EventDetailHeaderProps) {
  const scheme = useColorScheme() ?? 'light';
  const colors = Colors[scheme];
  const isFull = event.attendees.length >= event.maxSize;

  return (
    <View style={styles.container}>
      <Badge label={event.category} color={CATEGORY_COLORS[event.category]} />

      <Text style={[styles.title, { color: colors.text }]}>{event.title}</Text>

      <View style={styles.row}>
        <Avatar displayName={event.hostName} size={28} />
        <Text style={[styles.host, { color: colors.muted }]}>by {event.hostName}</Text>
      </View>

      <View style={styles.metaBlock}>
        <Text style={[styles.metaItem, { color: colors.text }]}>
          🕐  {formatEventTime(event.startsAt)}
        </Text>
        <Text style={[styles.metaItem, { color: colors.text }]}>
          📍  {event.location}
        </Text>
        <Text style={[styles.metaItem, { color: isFull ? '#d32f2f' : colors.muted }]}>
          👥  {event.attendees.length} / {event.maxSize} attending{isFull ? ' · Full' : ''}
        </Text>
      </View>

      {event.description ? (
        <Text style={[styles.description, { color: colors.text }]}>{event.description}</Text>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    padding: SPACING.lg,
    gap: SPACING.md,
  },
  title: {
    fontSize: FONT_SIZE.xxl,
    fontWeight: '800',
    lineHeight: 34,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACING.sm,
  },
  host: {
    fontSize: FONT_SIZE.sm,
  },
  metaBlock: {
    gap: SPACING.xs,
  },
  metaItem: {
    fontSize: FONT_SIZE.md,
    lineHeight: 22,
  },
  description: {
    fontSize: FONT_SIZE.md,
    lineHeight: 24,
    opacity: 0.85,
  },
});
