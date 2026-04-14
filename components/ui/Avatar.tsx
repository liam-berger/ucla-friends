import React from 'react';
import { Image, StyleSheet, Text, View } from 'react-native';
import { UCLA_BLUE } from '../../constants/Colors';
import { FONT_SIZE } from '../../constants/Layout';

interface AvatarProps {
  displayName: string;
  pfpUrl?: string;
  size?: number;
}

export function Avatar({ displayName, pfpUrl, size = 36 }: AvatarProps) {
  const initials = displayName
    .split(' ')
    .slice(0, 2)
    .map((w) => w[0]?.toUpperCase() ?? '')
    .join('');

  if (pfpUrl) {
    return (
      <Image
        source={{ uri: pfpUrl }}
        style={[styles.image, { width: size, height: size, borderRadius: size / 2 }]}
      />
    );
  }

  return (
    <View
      style={[
        styles.fallback,
        { width: size, height: size, borderRadius: size / 2, backgroundColor: UCLA_BLUE },
      ]}
    >
      <Text style={[styles.initials, { fontSize: size * 0.38 }]}>{initials}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  image: {
    resizeMode: 'cover',
  },
  fallback: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  initials: {
    color: '#fff',
    fontWeight: '700',
  },
});
