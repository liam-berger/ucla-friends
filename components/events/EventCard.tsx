import { useRouter } from 'expo-router';
import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { EventItem } from '../../types/models';
import { Badge } from '../ui/Badge';
import { Card } from '../ui/Card';
import { CATEGORY_COLORS } from './categoryColors';
import { formatEventTime } from './formatEventTime';
import Colors from '../../constants/Colors';
import { FONT_SIZE, SPACING } from '../../constants/Layout';
import { useColorScheme } from '../useColorScheme';

interface EventCardProps {
  event: EventItem;
  isJoined?: boolean;
}

export function EventCard({ event, isJoined }: EventCardProps) {
  const router = useRouter();
  const scheme = useColorScheme() ?? 'light';
  const isFull = event.attendees.length >= event.maxSize;

  return (
    <Pressable
      onPress={() => router.push({ pathname: '/events/[id]', params: { id: event.id } } as any)}
      style={({ pressed }) => [styles.pressable, pressed && { opacity: 0.85 }]}
    >
      <Card style={styles.card}>
        <View style={styles.top}>
          <Badge
            label={event.category}
            color={CATEGORY_COLORS[event.category]}
          />
          {isJoined && (
            <Badge label="Joined" color="#2e7d32" />
          )}
        </View>

        <Text style={[styles.title, { color: Colors[scheme].text }]} numberOfLines={2}>
          {event.title}
        </Text>

        <View style={styles.meta}>
          <Text style={[styles.metaText, { color: Colors[scheme].muted }]}>
            🕐 {formatEventTime(event.startsAt)}
          </Text>
          <Text style={[styles.metaText, { color: Colors[scheme].muted }]} numberOfLines={1}>
            📍 {event.location}
          </Text>
        </View>

        <View style={styles.footer}>
          <Text style={[styles.host, { color: Colors[scheme].muted }]}>
            by {event.hostName}
          </Text>
          <View style={[styles.attendeePill, isFull && styles.fullPill]}>
            <Text style={[styles.attendeeText, isFull && styles.fullText]}>
              {event.attendees.length}/{event.maxSize} {isFull ? '· Full' : ''}
            </Text>
          </View>
        </View>
      </Card>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  pressable: {
    marginHorizontal: SPACING.md,
    marginVertical: SPACING.xs,
  },
  card: {
    gap: SPACING.sm,
  },
  top: {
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
    gap: 2,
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
  attendeePill: {
    backgroundColor: '#e8f0fe',
    borderRadius: 99,
    paddingVertical: 2,
    paddingHorizontal: SPACING.sm,
  },
  fullPill: {
    backgroundColor: '#fce8e6',
  },
  attendeeText: {
    fontSize: FONT_SIZE.xs,
    color: '#1a73e8',
    fontWeight: '600',
  },
  fullText: {
    color: '#d32f2f',
  },
});
