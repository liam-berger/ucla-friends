import React, { useRef } from 'react';
import { FlatList, StyleSheet } from 'react-native';
import { ChatMessage } from '../../types/models';
import { ChatBubble } from './ChatBubble';
import { EmptyState } from '../ui/EmptyState';
import { SPACING } from '../../constants/Layout';

interface MessageListProps {
  messages: ChatMessage[];
  currentUserId: string;
}

export function MessageList({ messages, currentUserId }: MessageListProps) {
  const flatListRef = useRef<FlatList>(null);

  return (
    <FlatList
      ref={flatListRef}
      data={messages}
      keyExtractor={(item) => item.id}
      renderItem={({ item }) => (
        <ChatBubble message={item} isOwn={item.senderId === currentUserId} />
      )}
      ListEmptyComponent={
        <EmptyState title="No messages yet" message="Be the first to say something!" />
      }
      contentContainerStyle={styles.content}
      onContentSizeChange={() => flatListRef.current?.scrollToEnd({ animated: true })}
      showsVerticalScrollIndicator={false}
    />
  );
}

const styles = StyleSheet.create({
  content: {
    flexGrow: 1,
    paddingVertical: SPACING.sm,
  },
});
