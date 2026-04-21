import { useLocalSearchParams } from 'expo-router';
import React from 'react';
import { ActivityIndicator, StyleSheet, Text, View } from 'react-native';
import { MessageList } from '../../../components/chat/MessageList';
import { MessageInput } from '../../../components/chat/MessageInput';
import { ScreenWrapper } from '../../../components/ui/ScreenWrapper';
import { useChat } from '../../../hooks/useChat';
import { useApp } from '../../../context/AppContext';
import { useEventDetail } from '../../../hooks/useEventDetail';
import Colors from '../../../constants/Colors';
import { FONT_SIZE, SPACING } from '../../../constants/Layout';
import { useColorScheme } from '../../../components/useColorScheme';

export default function ChatScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { messages, isLoading, hasMore, sendMessage, retryMessage, loadMore } = useChat(id ?? '');
  const { user } = useApp();
  const event = useEventDetail(id ?? '');
  const scheme = useColorScheme() ?? 'light';
  const colors = Colors[scheme];

  return (
    <ScreenWrapper>
      <View style={styles.container}>
        {/* Participant info bar */}
        {event && (
          <View style={[styles.infoBar, { backgroundColor: colors.surface, borderBottomColor: colors.border }]}>
            <Text style={[styles.infoText, { color: colors.muted }]}>
              {event.attendees.length} {event.attendees.length === 1 ? 'person' : 'people'} in this chat
            </Text>
          </View>
        )}

        {isLoading ? (
          <View style={styles.loadingContainer}>
            <ActivityIndicator size="small" color={colors.primary} />
          </View>
        ) : (
          <MessageList
            messages={messages}
            currentUserId={user?.id ?? ''}
            onRetry={retryMessage}
            hasMore={hasMore}
            onLoadMore={loadMore}
          />
        )}

        <MessageInput onSend={sendMessage} />
      </View>
    </ScreenWrapper>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  infoBar: {
    paddingHorizontal: SPACING.md,
    paddingVertical: SPACING.xs,
    borderBottomWidth: StyleSheet.hairlineWidth,
    alignItems: 'center',
  },
  infoText: {
    fontSize: FONT_SIZE.xs,
    fontWeight: '500',
  },
  loadingContainer: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
