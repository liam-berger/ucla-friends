import { useRouter } from 'expo-router';
import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { EventItem } from '../../types/models';
import { Badge } from '../ui/Badge';
import { CATEGORY_COLORS } from './categoryColors';
import { formatEventTime } from './formatEventTime';
import Colors from '../../constants/Colors';
import { BORDER_RADIUS, FONT_SIZE, SPACING } from '../../constants/Layout';
import { useColorScheme } from '../useColorScheme';

interface EventCardProps {
  event: EventItem;
  isJoined?: boolean;
}

export function EventCard({ event, isJoined }: EventCardProps) {
  const router = useRouter();
  const scheme = useColorScheme() ?? 'light';
  const colors = Colors[scheme];
  const isFull = event.attendees.length >= event.maxSize;
  const fillPercent = Math.min(event.attendees.length / event.maxSize, 1);

  return (
    <Pressable
      onPress={() => router.push({ pathname: '/events/[id]', params: { id: event.id } } as any)}
      style={({ pressed }) => [styles.pressable, { opacity: pressed ? 0.85 : 1 }]}
    >
      <View style={[styles.card, { backgroundColor: colors.surface }]}>
        {/* Top row: category + joined badge */}
        <View style={styles.topRow}>
          <Badge label={event.category} color={CATEGORY_COLORS[event.category]} />
          {isJoined && <Badge label="Joined" color="#2e7d32" />}
        </View>

        <Text style={[styles.title, { color: colors.text }]} numberOfLines={2}>
          {event.title}
        </Text>

        <View style={styles.meta}>
          <Text style={[styles.metaText, { color: colors.textSecondary }]}>
            🕐 {formatEventTime(event.startsAt)}
          </Text>
          <Text style={[styles.metaText, { color: colors.textSecondary }]} numberOfLines={1}>
            📍 {event.location}
          </Text>
        </View>

        {/* Footer: host + capacity bar */}
        <View style={styles.footer}>
          <Text style={[styles.host, { color: colors.muted }]}>by {event.hostName}</Text>
          <View style={styles.capacityBlock}>
            <View style={[styles.capacityBar, { backgroundColor: colors.border }]}>
              <View
                style={[
                  styles.capacityFill,
                  {
                    width: `${fillPercent * 100}%`,
                    backgroundColor: isFull ? '#d32f2f' : CATEGORY_COLORS[event.category],
                  },
                ]}
              />
            </View>
            <Text style={[styles.capacityText, { color: isFull ? '#d32f2f' : colors.muted }]}>
              {event.attendees.length}/{event.maxSize}{isFull ? ' · Full' : ''}
            </Text>
          </View>
        </View>
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  pressable: {
    marginHorizontal: SPACING.md,
    marginVertical: SPACING.xs,
  },
  card: {
    borderRadius: BORDER_RADIUS.md,
    padding: SPACING.md,
    gap: SPACING.sm,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.07,
    shadowRadius: 6,
    elevation: 2,
  },
  topRow: {
    flexDirection: 'row',
    gap: SPACING.xs,
    flexWrap: 'wrap',
  },
  title: {
    fontSize: FONT_SIZE.lg,
    fontWeight: '700',
    lineHeight: 24,
  },
  meta: {
    gap: 3,
  },
  metaText: {
    fontSize: FONT_SIZE.sm,
  },
  footer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: SPACING.xs,
  },
  host: {
    fontSize: FONT_SIZE.xs,
  },
  capacityBlock: {
    alignItems: 'flex-end',
    gap: 3,
  },
  capacityBar: {
    width: 60,
    height: 4,
    borderRadius: 2,
    overflow: 'hidden',
  },
  capacityFill: {
    height: '100%',
    borderRadius: 2,
  },
  capacityText: {
    fontSize: 10,
    fontWeight: '600',
  },
});
