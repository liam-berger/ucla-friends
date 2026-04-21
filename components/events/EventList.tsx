import React from 'react';
import { ActivityIndicator, FlatList, StyleSheet, View } from 'react-native';
import { EventItem } from '../../types/models';
import { EventCard } from './EventCard';
import { EmptyState } from '../ui/EmptyState';
import { UCLA_BLUE } from '../../constants/Colors';
import { SPACING } from '../../constants/Layout';

interface EventListProps {
  events: EventItem[];
  joinedIds: string[];
  isLoading?: boolean;
  refreshing?: boolean;
  onRefresh?: () => void;
  header?: React.ReactElement;
}

export function EventList({
  events,
  joinedIds,
  isLoading,
  refreshing = false,
  onRefresh,
  header,
}: EventListProps) {
  if (isLoading) {
    return (
      <View style={styles.loader}>
        <ActivityIndicator color={UCLA_BLUE} size="large" />
      </View>
    );
  }

  return (
    <FlatList
      data={events}
      keyExtractor={(item) => item.id}
      renderItem={({ item }) => (
        <EventCard event={item} isJoined={joinedIds.includes(item.id)} />
      )}
      ListHeaderComponent={header}
      ListEmptyComponent={
        <EmptyState
          icon="🔍"
          title="No events found"
          message="Try a different filter or be the first to create one!"
        />
      }
      contentContainerStyle={styles.content}
      refreshing={refreshing}
      onRefresh={onRefresh}
      showsVerticalScrollIndicator={false}
    />
  );
}

const styles = StyleSheet.create({
  loader: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: SPACING.xl,
  },
  content: {
    flexGrow: 1,
    paddingBottom: SPACING.xl,
  },
});
