import { FontAwesome } from '@expo/vector-icons';
import { useLocalSearchParams, useRouter } from 'expo-router';
import React from 'react';
import { Pressable, ScrollView, StyleSheet, Text } from 'react-native';
import { EventDetailHeader } from '../../../components/events/EventDetailHeader';
import { JoinButton } from '../../../components/events/JoinButton';
import { EmptyState } from '../../../components/ui/EmptyState';
import { ScreenWrapper } from '../../../components/ui/ScreenWrapper';
import { useEventDetail } from '../../../hooks/useEventDetail';
import Colors, { UCLA_BLUE } from '../../../constants/Colors';
import { FONT_SIZE, SPACING } from '../../../constants/Layout';
import { useColorScheme } from '../../../components/useColorScheme';
import { ModerationTargetType } from '../../../types/enums';

export default function EventDetailScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const event = useEventDetail(id ?? '');
  const router = useRouter();
  const scheme = useColorScheme() ?? 'light';
  const colors = Colors[scheme];

  if (!event) {
    return (
      <ScreenWrapper>
        <EmptyState icon="🔎" title="Event not found" message="It may have been removed." />
      </ScreenWrapper>
    );
  }

  function openReport() {
    router.push({
      pathname: '/moderation/report',
      params: {
        targetType: ModerationTargetType.Event,
        targetId: event!.id,
        targetLabel: event!.title,
      },
    } as any);
  }

  return (
    <ScreenWrapper>
      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.scroll}>
        <EventDetailHeader event={event} />
        <JoinButton event={event} />

        <Pressable
          onPress={openReport}
          style={({ pressed }) => [styles.reportRow, { opacity: pressed ? 0.6 : 1 }]}
        >
          <FontAwesome name="flag" size={13} color={colors.muted} />
          <Text style={[styles.reportLabel, { color: colors.muted }]}>Report this event</Text>
        </Pressable>
      </ScrollView>

      <Pressable
        onPress={() => router.push({ pathname: '/events/[id]/chat', params: { id: event.id } } as any)}
        style={({ pressed }) => [styles.fab, { opacity: pressed ? 0.8 : 1 }]}
      >
        <FontAwesome name="comments" size={22} color="#fff" />
      </Pressable>
    </ScreenWrapper>
  );
}

const styles = StyleSheet.create({
  scroll: {
    paddingBottom: 100,
  },
  reportRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACING.xs,
    paddingHorizontal: SPACING.lg,
    paddingTop: SPACING.xs,
  },
  reportLabel: {
    fontSize: FONT_SIZE.xs,
  },
  fab: {
    position: 'absolute',
    right: SPACING.lg,
    bottom: SPACING.lg + 20,
    backgroundColor: UCLA_BLUE,
    width: 56,
    height: 56,
    borderRadius: 28,
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.2,
    shadowRadius: 6,
    elevation: 5,
  },
});
