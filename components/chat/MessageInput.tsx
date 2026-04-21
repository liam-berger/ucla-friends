import React, { useState } from 'react';
import { Pressable, StyleSheet, TextInput, View } from 'react-native';
import { FontAwesome } from '@expo/vector-icons';
import Colors, { UCLA_BLUE } from '../../constants/Colors';
import { BORDER_RADIUS, FONT_SIZE, SPACING } from '../../constants/Layout';
import { useColorScheme } from '../useColorScheme';

interface MessageInputProps {
  onSend: (text: string) => Promise<void> | void;
}

export function MessageInput({ onSend }: MessageInputProps) {
  const scheme = useColorScheme() ?? 'light';
  const colors = Colors[scheme];
  const [text, setText] = useState('');
  const [isSending, setIsSending] = useState(false);

  async function handleSend() {
    const trimmed = text.trim();
    // Guard: no empty sends, no concurrent sends
    if (!trimmed || isSending) return;

    setIsSending(true);
    // Clear immediately so the input feels responsive
    setText('');
    try {
      await onSend(trimmed);
    } finally {
      setIsSending(false);
    }
  }

  const canSend = text.trim().length > 0 && !isSending;

  return (
    <View style={[styles.container, { borderTopColor: colors.border, backgroundColor: colors.background }]}>
      <TextInput
        style={[styles.input, { backgroundColor: colors.card, color: colors.text, borderColor: colors.border }]}
        placeholder="Message…"
        placeholderTextColor={colors.muted}
        value={text}
        onChangeText={setText}
        multiline
        maxLength={500}
        returnKeyType="send"
        onSubmitEditing={handleSend}
        submitBehavior="blurAndSubmit"
        editable={!isSending}
      />
      <Pressable
        onPress={handleSend}
        disabled={!canSend}
        style={({ pressed }) => [
          styles.sendButton,
          { backgroundColor: canSend ? UCLA_BLUE : colors.border },
          pressed && canSend && { opacity: 0.8 },
        ]}
        accessibilityLabel="Send message"
        accessibilityRole="button"
      >
        <FontAwesome name="send" size={16} color="#fff" />
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    padding: SPACING.sm,
    borderTopWidth: 1,
    gap: SPACING.sm,
  },
  input: {
    flex: 1,
    borderWidth: 1,
    borderRadius: BORDER_RADIUS.lg,
    paddingVertical: SPACING.sm,
    paddingHorizontal: SPACING.md,
    fontSize: FONT_SIZE.md,
    maxHeight: 100,
  },
  sendButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
