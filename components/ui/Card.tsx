import React from 'react';
import { StyleProp, StyleSheet, View, ViewStyle } from 'react-native';
import { BORDER_RADIUS, SPACING } from '../../constants/Layout';
import { useColorScheme } from '../useColorScheme';
import Colors from '../../constants/Colors';

interface CardProps {
  children: React.ReactNode;
  style?: StyleProp<ViewStyle>;
}

export function Card({ children, style }: CardProps) {
  const scheme = useColorScheme() ?? 'light';
  return (
    <View style={[styles.card, { backgroundColor: Colors[scheme].card }, style]}>
      {children}
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    borderRadius: BORDER_RADIUS.md,
    padding: SPACING.md,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.08,
    shadowRadius: 4,
    elevation: 2,
  },
});
