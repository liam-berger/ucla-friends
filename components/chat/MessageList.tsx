import React, { useEffect, useRef } from 'react';
import { FlatList, Pressable, StyleSheet, Text } from 'react-native';
import { ChatMessage } from '../../types/models';
import { ChatBubble } from './ChatBubble';
import { EmptyState } from '../ui/EmptyState';
import { UCLA_BLUE } from '../../constants/Colors';
import { FONT_SIZE, SPACING } from '../../constants/Layout';

interface MessageListProps {
  messages: ChatMessage[];
  currentUserId: string;
  onRetry?: (message: ChatMessage) => void;
  hasMore?: boolean;
  onLoadMore?: () => void;
}

export function MessageList({ messages, currentUserId, onRetry, hasMore, onLoadMore }: MessageListProps) {
  const flatListRef = useRef<FlatList>(null);
  // Track the ID of the bottom-most message. Scroll to end only when it changes
  // (a new message was appended). Prepending older messages changes messages[0],
  // not the last element, so the scroll is correctly suppressed.
  const lastMessageId = messages[messages.length - 1]?.id;
  const prevLastId = useRef<string | undefined>(undefined);

  useEffect(() => {
    if (lastMessageId && lastMessageId !== prevLastId.current) {
      flatListRef.current?.scrollToEnd({ animated: true });
      prevLastId.current = lastMessageId;
    }
  }, [lastMessageId]);

  return (
    <FlatList
      ref={flatListRef}
      data={messages}
      keyExtractor={(item) => item.id}
      renderItem={({ item }) => (
        <ChatBubble
          message={item}
          isOwn={item.senderId === currentUserId}
          onRetry={onRetry}
        />
      )}
      ListHeaderComponent={
        hasMore && onLoadMore ? (
          <Pressable onPress={onLoadMore} style={styles.loadMoreBtn}>
            <Text style={[styles.loadMoreText, { color: UCLA_BLUE }]}>Load earlier messages</Text>
          </Pressable>
        ) : null
      }
      ListEmptyComponent={
        <EmptyState icon="💬" title="No messages yet" message="Be the first to say something!" />
      }
      contentContainerStyle={styles.content}
      showsVerticalScrollIndicator={false}
    />
  );
}

const styles = StyleSheet.create({
  content: {
    flexGrow: 1,
    paddingVertical: SPACING.sm,
  },
  loadMoreBtn: {
    alignItems: 'center',
    paddingVertical: SPACING.sm,
    marginBottom: SPACING.xs,
  },
  loadMoreText: {
    fontSize: FONT_SIZE.sm,
    fontWeight: '600',
  },
});
