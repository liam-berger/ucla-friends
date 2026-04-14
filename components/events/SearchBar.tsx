import React, { useState } from 'react';
import { Pressable, StyleSheet, TextInput, View } from 'react-native';
import { FontAwesome } from '@expo/vector-icons';
import Colors from '../../constants/Colors';
import { BORDER_RADIUS, FONT_SIZE, SPACING } from '../../constants/Layout';
import { useColorScheme } from '../useColorScheme';
import { useDebounce } from '../../hooks/useDebounce';

interface SearchBarProps {
  onSearch: (query: string) => void;
}

export function SearchBar({ onSearch }: SearchBarProps) {
  const scheme = useColorScheme() ?? 'light';
  const colors = Colors[scheme];
  const [value, setValue] = useState('');
  const debounced = useDebounce(value, 300);

  React.useEffect(() => {
    onSearch(debounced);
  }, [debounced, onSearch]);

  return (
    <View style={[styles.container, { backgroundColor: colors.card, borderColor: colors.border }]}>
      <FontAwesome name="search" size={14} color={colors.muted} style={styles.icon} />
      <TextInput
        style={[styles.input, { color: colors.text }]}
        placeholder="Search events…"
        placeholderTextColor={colors.muted}
        value={value}
        onChangeText={setValue}
        returnKeyType="search"
        clearButtonMode="while-editing"
      />
      {value.length > 0 && (
        <Pressable onPress={() => { setValue(''); onSearch(''); }}>
          <FontAwesome name="times-circle" size={14} color={colors.muted} />
        </Pressable>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1,
    borderRadius: BORDER_RADIUS.md,
    paddingHorizontal: SPACING.md,
    marginHorizontal: SPACING.md,
    marginTop: SPACING.sm,
    height: 40,
    gap: SPACING.sm,
  },
  icon: {
    marginRight: 2,
  },
  input: {
    flex: 1,
    fontSize: FONT_SIZE.md,
    paddingVertical: 0,
  },
});
