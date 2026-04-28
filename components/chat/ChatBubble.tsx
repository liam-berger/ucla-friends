import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { useColorScheme } from '../useColorScheme';
import { ChatMessage } from '../../types/models';
import { Avatar } from '../ui/Avatar';
import Colors, { UCLA_BLUE, UCLA_BLUE_LIGHT } from '../../constants/Colors';
import { FONT_SIZE, SPACING } from '../../constants/Layout';

const R = 18; // base corner radius
const TAIL = 4; // flattened corner where the "tail" is

interface ChatBubbleProps {
  message: ChatMessage;
  isOwn: boolean;
  onRetry?: (message: ChatMessage) => void;
}

export function ChatBubble({ message, isOwn, onRetry }: ChatBubbleProps) {
  const scheme = useColorScheme() ?? 'light';
  const colors = Colors[scheme];
  const bubbleColor = scheme === 'dark' ? UCLA_BLUE_LIGHT : UCLA_BLUE;

  const isFailed = message.status === 'failed';
  const isSending = message.status === 'sending';

  const time = new Date(message.sentAt).toLocaleTimeString('en-US', {
    hour: 'numeric',
    minute: '2-digit',
  });

  // Own messages: flat bottom-right corner. Others: flat bottom-left corner.
  const bubbleRadius = isOwn
    ? { borderTopLeftRadius: R, borderTopRightRadius: R, borderBottomLeftRadius: R, borderBottomRightRadius: TAIL }
    : { borderTopLeftRadius: R, borderTopRightRadius: R, borderBottomLeftRadius: TAIL, borderBottomRightRadius: R };

  const bubble = (
    <View style={[
      styles.bubble,
      bubbleRadius,
      isOwn ? { backgroundColor: bubbleColor } : { backgroundColor: colors.surfaceVariant },
      isSending && styles.sending,
    ]}>
      {!isOwn && (
        <Text style={[styles.senderName, { color: colors.primary }]}>
          {message.sender}
        </Text>
      )}
      <Text style={[styles.text, { color: isOwn ? '#fff' : colors.text }]}>
        {message.text}
      </Text>
      <View style={styles.metaRow}>
        {isFailed && <Text style={styles.failedLabel}>Failed — tap to retry</Text>}
        {isSending && (
          <Text style={[styles.statusLabel, { color: isOwn ? 'rgba(255,255,255,0.5)' : colors.muted }]}>
            Sending…
          </Text>
        )}
        <Text style={[styles.time, { color: isOwn ? 'rgba(255,255,255,0.6)' : colors.muted }]}>
          {time}
        </Text>
      </View>
    </View>
  );

  return (
    <View style={[styles.row, isOwn && styles.rowOwn]}>
      {!isOwn && (
        <View style={styles.avatarSlot}>
          <Avatar displayName={message.sender} size={28} />
        </View>
      )}

      {isFailed && onRetry ? (
        <Pressable
          onPress={() => onRetry(message)}
          style={({ pressed }) => pressed && { opacity: 0.7 }}
          accessibilityLabel="Retry sending message"
          accessibilityRole="button"
        >
          {bubble}
        </Pressable>
      ) : (
        bubble
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    marginHorizontal: SPACING.md,
    marginVertical: 2,
    gap: SPACING.sm,
  },
  rowOwn: {
    flexDirection: 'row-reverse',
  },
  avatarSlot: {
    marginBottom: 2,
  },
  bubble: {
    maxWidth: '78%',
    paddingVertical: SPACING.sm,
    paddingHorizontal: SPACING.md,
    gap: 2,
  },
  sending: {
    opacity: 0.55,
  },
  senderName: {
    fontSize: FONT_SIZE.xs,
    fontWeight: '700',
    marginBottom: 2,
  },
  text: {
    fontSize: FONT_SIZE.md,
    lineHeight: 21,
  },
  metaRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'flex-end',
    gap: 6,
    marginTop: 2,
  },
  time: {
    fontSize: 10,
  },
  failedLabel: {
    fontSize: 10,
    color: '#d32f2f',
    fontWeight: '600',
  },
  statusLabel: {
    fontSize: 10,
  },
});
