import React from 'react';
import { StyleSheet, Text, useColorScheme, View } from 'react-native';
import { ChatMessage } from '../../types/models';
import { Avatar } from '../ui/Avatar';
import Colors, { UCLA_BLUE, UCLA_BLUE_LIGHT } from '../../constants/Colors';
import { BORDER_RADIUS, FONT_SIZE, SPACING } from '../../constants/Layout';

interface ChatBubbleProps {
  message: ChatMessage;
  isOwn: boolean;
}

export function ChatBubble({ message, isOwn }: ChatBubbleProps) {
  const scheme = useColorScheme() ?? 'light';
  const colors = Colors[scheme];
  const bubbleColor = scheme === 'dark' ? UCLA_BLUE_LIGHT : UCLA_BLUE;

  const time = new Date(message.sentAt).toLocaleTimeString('en-US', {
    hour: 'numeric',
    minute: '2-digit',
  });

  return (
    <View style={[styles.row, isOwn && styles.rowOwn]}>
      {!isOwn && (
        <View style={styles.avatarSlot}>
          <Avatar displayName={message.sender} size={28} />
        </View>
      )}

      <View style={[
        styles.bubble,
        isOwn
          ? { backgroundColor: bubbleColor }
          : { backgroundColor: colors.surfaceVariant },
      ]}>
        {!isOwn && (
          <Text style={[styles.senderName, { color: colors.primary }]}>
            {message.sender}
          </Text>
        )}
        <Text style={[styles.text, { color: isOwn ? '#fff' : colors.text }]}>
          {message.text}
        </Text>
        <Text style={[styles.time, { color: isOwn ? 'rgba(255,255,255,0.6)' : colors.muted }]}>
          {time}
        </Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    marginHorizontal: SPACING.md,
    marginVertical: 3,
    gap: SPACING.sm,
  },
  rowOwn: {
    flexDirection: 'row-reverse',
  },
  avatarSlot: {
    marginBottom: 2,
  },
  bubble: {
    maxWidth: '75%',
    borderRadius: BORDER_RADIUS.lg,
    paddingVertical: SPACING.sm,
    paddingHorizontal: SPACING.md,
    gap: 2,
  },
  senderName: {
    fontSize: FONT_SIZE.xs,
    fontWeight: '700',
    marginBottom: 2,
  },
  text: {
    fontSize: FONT_SIZE.md,
    lineHeight: 20,
  },
  time: {
    fontSize: 10,
    alignSelf: 'flex-end',
    marginTop: 2,
  },
});
