import React, { useEffect, useRef, useState } from 'react';
import { Pressable, StyleSheet, TextInput, View } from 'react-native';
import { FontAwesome } from '@expo/vector-icons';
import Colors, { UCLA_BLUE, UCLA_BLUE_LIGHT } from '../../constants/Colors';
import { BORDER_RADIUS, FONT_SIZE, SPACING } from '../../constants/Layout';
import { useColorScheme } from '../useColorScheme';
import { useDebounce } from '../../hooks/useDebounce';

interface SearchBarProps {
  onSearch: (query: string) => void;
}

export function SearchBar({ onSearch }: SearchBarProps) {
  const scheme = useColorScheme() ?? 'light';
  const colors = Colors[scheme];
  const focusColor = scheme === 'dark' ? UCLA_BLUE_LIGHT : UCLA_BLUE;

  const [value, setValue] = useState('');
  const [focused, setFocused] = useState(false);
  const debounced = useDebounce(value, 300);

  const onSearchRef = useRef(onSearch);
  useEffect(() => { onSearchRef.current = onSearch; });

  useEffect(() => {
    onSearchRef.current(debounced);
  }, [debounced]);

  const borderColor = focused ? focusColor : colors.border;
  const borderWidth = focused ? 1.5 : 1;

  return (
    <View style={[
      styles.container,
      { backgroundColor: colors.card, borderColor, borderWidth },
    ]}>
      <FontAwesome
        name="search"
        size={14}
        color={focused ? focusColor : colors.muted}
        style={styles.icon}
      />
      <TextInput
        style={[styles.input, { color: colors.text }]}
        placeholder="Search events…"
        placeholderTextColor={colors.muted}
        value={value}
        onChangeText={setValue}
        onFocus={() => setFocused(true)}
        onBlur={() => setFocused(false)}
        returnKeyType="search"
        clearButtonMode="while-editing"
      />
      {value.length > 0 && (
        <Pressable onPress={() => { setValue(''); onSearchRef.current(''); }}>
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
    borderRadius: BORDER_RADIUS.md,
    paddingHorizontal: SPACING.md,
    marginHorizontal: SPACING.md,
    marginTop: SPACING.sm,
    height: 42,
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
