import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { ChatMessage } from '../../types/models';
import { Avatar } from '../ui/Avatar';
import { UCLA_BLUE } from '../../constants/Colors';
import { BORDER_RADIUS, FONT_SIZE, SPACING } from '../../constants/Layout';

interface ChatBubbleProps {
  message: ChatMessage;
  isOwn: boolean;
}

export function ChatBubble({ message, isOwn }: ChatBubbleProps) {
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

      <View style={[styles.bubble, isOwn ? styles.bubbleOwn : styles.bubbleOther]}>
        {!isOwn && (
          <Text style={styles.senderName}>{message.sender}</Text>
        )}
        <Text style={[styles.text, isOwn && styles.textOwn]}>{message.text}</Text>
        <Text style={[styles.time, isOwn && styles.timeOwn]}>{time}</Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    marginHorizontal: SPACING.md,
    marginVertical: SPACING.xs,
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
  bubbleOwn: {
    backgroundColor: UCLA_BLUE,
    borderBottomRightRadius: 4,
  },
  bubbleOther: {
    backgroundColor: '#f0f0f0',
    borderBottomLeftRadius: 4,
  },
  senderName: {
    fontSize: FONT_SIZE.xs,
    fontWeight: '700',
    color: '#444',
    marginBottom: 2,
  },
  text: {
    fontSize: FONT_SIZE.md,
    color: '#1a1a1a',
    lineHeight: 20,
  },
  textOwn: {
    color: '#fff',
  },
  time: {
    fontSize: 10,
    color: '#888',
    alignSelf: 'flex-end',
    marginTop: 2,
  },
  timeOwn: {
    color: 'rgba(255,255,255,0.65)',
  },
});
