import { useRouter } from 'expo-router';
import React from 'react';
import { Platform, Pressable, StyleSheet, Text, View } from 'react-native';
import Animated, { useAnimatedStyle, useSharedValue, withSpring } from 'react-native-reanimated';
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

  const scale = useSharedValue(1);
  const animStyle = useAnimatedStyle(() => ({ transform: [{ scale: scale.value }] }));

  function onPressIn() {
    scale.value = withSpring(0.97, { damping: 15, stiffness: 300 });
  }
  function onPressOut() {
    scale.value = withSpring(1, { damping: 15, stiffness: 300 });
  }

  return (
    <Animated.View style={[styles.pressable, animStyle]}>
      <Pressable
        onPress={() => router.push({ pathname: '/events/[id]', params: { id: event.id } } as any)}
        onPressIn={onPressIn}
        onPressOut={onPressOut}
      >
        <View style={[
          styles.card,
          { backgroundColor: colors.surface },
          scheme === 'dark' && { borderWidth: StyleSheet.hairlineWidth, borderColor: colors.border },
        ]}>
          <View style={styles.topRow}>
            <Badge label={event.category} color={CATEGORY_COLORS[event.category]} />
            {isJoined && <Badge label="Joined" color="#2e7d32" />}
            {isFull && !isJoined && <Badge label="Full" color="#b71c1c" />}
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
                {event.attendees.length}/{event.maxSize}
              </Text>
            </View>
          </View>
        </View>
      </Pressable>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  pressable: {
    marginHorizontal: SPACING.md,
    marginVertical: SPACING.xs,
    ...(Platform.OS === 'web' ? { cursor: 'pointer' as any } : {}),
  },
  card: {
    borderRadius: BORDER_RADIUS.md,
    padding: SPACING.md,
    gap: SPACING.sm,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.08,
    shadowRadius: 8,
    elevation: 3,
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
    gap: 4,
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
