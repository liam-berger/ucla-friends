import React from 'react';
import { SectionList, StyleSheet, Text, View } from 'react-native';
import { useEventsContext } from '../../context/EventsContext';
import { useApp } from '../../context/AppContext';
import { EventCard } from '../../components/events/EventCard';
import { EmptyState } from '../../components/ui/EmptyState';
import { ScreenWrapper } from '../../components/ui/ScreenWrapper';
import Colors from '../../constants/Colors';
import { FONT_SIZE, SPACING } from '../../constants/Layout';
import { useColorScheme } from '../../components/useColorScheme';
import { EventItem } from '../../types/models';

export default function MyEventsScreen() {
  const { events, joinedIds } = useEventsContext();
  const { user } = useApp();
  const scheme = useColorScheme() ?? 'light';

  const created = events.filter((e) => e.hostId === user?.id);
  const joined = events.filter((e) => joinedIds.includes(e.id) && e.hostId !== user?.id);

  const sections = [
    { title: 'Created by You', data: created },
    { title: 'Joined', data: joined },
  ].filter((s) => s.data.length > 0);

  if (sections.length === 0) {
    return (
      <ScreenWrapper>
        <EmptyState
          icon="📅"
          title="Nothing here yet"
          message="Create an event or join one from the feed."
        />
      </ScreenWrapper>
    );
  }

  return (
    <ScreenWrapper>
      <SectionList
        sections={sections}
        keyExtractor={(item: EventItem) => item.id}
        renderItem={({ item }) => (
          <EventCard event={item} isJoined={joinedIds.includes(item.id)} />
        )}
        renderSectionHeader={({ section }) => (
          <View style={[styles.sectionHeader, { backgroundColor: Colors[scheme].background }]}>
            <Text style={[styles.sectionTitle, { color: Colors[scheme].muted }]}>
              {section.title.toUpperCase()}
            </Text>
          </View>
        )}
        contentContainerStyle={styles.content}
        showsVerticalScrollIndicator={false}
      />
    </ScreenWrapper>
  );
}

const styles = StyleSheet.create({
  content: {
    paddingBottom: SPACING.xl,
  },
  sectionHeader: {
    paddingHorizontal: SPACING.lg,
    paddingTop: SPACING.md,
    paddingBottom: SPACING.xs,
  },
  sectionTitle: {
    fontSize: FONT_SIZE.xs,
    fontWeight: '700',
    letterSpacing: 1,
  },
});
