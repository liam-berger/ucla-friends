import { useLocalSearchParams } from 'expo-router';
import React from 'react';
import { StyleSheet, View } from 'react-native';
import { MessageList } from '../../../components/chat/MessageList';
import { MessageInput } from '../../../components/chat/MessageInput';
import { ScreenWrapper } from '../../../components/ui/ScreenWrapper';
import { useChat } from '../../../hooks/useChat';
import { useApp } from '../../../context/AppContext';

export default function ChatScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { messages, sendMessage } = useChat(id ?? '');
  const { user } = useApp();

  return (
    <ScreenWrapper>
      <View style={styles.container}>
        <MessageList messages={messages} currentUserId={user?.id ?? ''} />
        <MessageInput onSend={sendMessage} />
      </View>
    </ScreenWrapper>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
});
