import React, { useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { Button } from '../ui/Button';
import { useEventsContext } from '../../context/EventsContext';
import { useApp } from '../../context/AppContext';
import { EventItem } from '../../types/models';
import { SPACING } from '../../constants/Layout';

interface JoinButtonProps {
  event: EventItem;
}

export function JoinButton({ event }: JoinButtonProps) {
  const { joinedIds, joinEvent, leaveEvent } = useEventsContext();
  const { user } = useApp();
  const [loading, setLoading] = useState(false);

  const isJoined = joinedIds.includes(event.id);
  const isHost = user?.id === event.hostId;
  const isFull = event.attendees.length >= event.maxSize && !isJoined;

  async function handleJoin() {
    setLoading(true);
    try {
      await joinEvent(event.id);
    } finally {
      setLoading(false);
    }
  }

  function handleLeave() {
    leaveEvent(event.id);
  }

  if (isHost) return null; // hosts don't need to join their own event

  if (isJoined) {
    return (
      <View style={styles.container}>
        <Button label="✓ Joined" onPress={() => {}} variant="secondary" fullWidth disabled />
        <Button label="Leave Event" onPress={handleLeave} variant="ghost" fullWidth />
      </View>
    );
  }

  if (isFull) {
    return (
      <View style={styles.container}>
        <Button label="Event Full" onPress={() => {}} variant="secondary" fullWidth disabled />
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <Button label="Join Event" onPress={handleJoin} loading={loading} fullWidth />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    padding: SPACING.lg,
    gap: SPACING.sm,
  },
});
