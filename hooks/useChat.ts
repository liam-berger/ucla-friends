import { useCallback, useEffect } from 'react';
import { useChatContext } from '../context/ChatContext';
import { useApp } from '../context/AppContext';
import { ChatMessage } from '../types/models';
import { generateId } from '../utils/id';

export function useChat(conversationId: string) {
  const {
    messages,
    isLoading,
    hasMore,
    loadMessages,
    loadMoreMessages,
    sendMessage: ctxSend,
    retryMessage,
  } = useChatContext();
  const { user } = useApp();

  useEffect(() => {
    loadMessages(conversationId);
  }, [conversationId, loadMessages]);

  const sendMessage = useCallback(async (text: string) => {
    if (!user || !text.trim()) return;

    const message: ChatMessage = {
      id: generateId(),
      conversationId,
      sender: user.displayName,
      senderId: user.id,
      text: text.trim(),
      sentAt: new Date().toISOString(),
    };

    await ctxSend(message);
  }, [conversationId, user, ctxSend]);

  const loadMore = useCallback(() => {
    loadMoreMessages(conversationId);
  }, [conversationId, loadMoreMessages]);

  return {
    messages: messages[conversationId] ?? [],
    isLoading,
    hasMore: hasMore[conversationId] ?? false,
    sendMessage,
    retryMessage,
    loadMore,
  };
}
