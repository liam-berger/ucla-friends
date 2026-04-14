import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { SyncStatus } from '../../types/enums';
import { useApp } from '../../context/AppContext';
import { BORDER_RADIUS, FONT_SIZE, SPACING } from '../../constants/Layout';

const STATUS_CONFIG: Record<SyncStatus, { color: string; label: string }> = {
  [SyncStatus.Online]: { color: '#2e7d32', label: 'Synced' },
  [SyncStatus.Offline]: { color: '#b71c1c', label: 'Offline' },
  [SyncStatus.Syncing]: { color: '#e65100', label: 'Syncing…' },
};

export function SyncStatusBadge() {
  const { syncStatus } = useApp();
  const config = STATUS_CONFIG[syncStatus];

  return (
    <View style={[styles.badge, { backgroundColor: config.color + '22' }]}>
      <View style={[styles.dot, { backgroundColor: config.color }]} />
      <Text style={[styles.label, { color: config.color }]}>{config.label}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  badge: {
    flexDirection: 'row',
    alignItems: 'center',
    borderRadius: BORDER_RADIUS.full,
    paddingVertical: SPACING.xs,
    paddingHorizontal: SPACING.sm,
    gap: 4,
    marginRight: SPACING.sm,
  },
  dot: {
    width: 6,
    height: 6,
    borderRadius: 3,
  },
  label: {
    fontSize: FONT_SIZE.xs,
    fontWeight: '600',
  },
});
