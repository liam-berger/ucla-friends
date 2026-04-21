import React, { createContext, useCallback, useContext, useReducer, useState } from 'react';
import { ChatMessage } from '../types/models';
import { fetchMessages, sendMessage as svcSend } from '../services/chatService';
import { chatReducer, ChatState } from '../store/reducers';

interface ChatContextValue {
  messages: ChatState;
  isLoading: boolean;
  hasMore: Record<string, boolean>;
  loadMessages: (conversationId: string) => Promise<void>;
  loadMoreMessages: (conversationId: string) => Promise<void>;
  sendMessage: (message: ChatMessage) => Promise<void>;
  retryMessage: (message: ChatMessage) => Promise<void>;
}

const ChatContext = createContext<ChatContextValue>({
  messages: {},
  isLoading: false,
  hasMore: {},
  loadMessages: async () => {},
  loadMoreMessages: async () => {},
  sendMessage: async () => {},
  retryMessage: async () => {},
});

export function ChatProvider({ children }: { children: React.ReactNode }) {
  const [messages, dispatch] = useReducer(chatReducer, {});
  const [isLoading, setIsLoading] = useState(false);
  const [hasMore, setHasMore] = useState<Record<string, boolean>>({});

  const loadMessages = useCallback(async (conversationId: string) => {
    setIsLoading(true);
    try {
      const result = await fetchMessages(conversationId);
      dispatch({ type: 'SET_MESSAGES', conversationId, payload: result.messages });
      setHasMore((prev) => ({ ...prev, [conversationId]: result.hasMore }));
    } finally {
      setIsLoading(false);
    }
  }, []);

  const loadMoreMessages = useCallback(async (conversationId: string) => {
    const existing = messages[conversationId];
    if (!existing || existing.length === 0) return;
    // Cursor = the sentAt of the oldest local message
    const oldest = existing[0];
    if (!oldest) return;

    const result = await fetchMessages(conversationId, oldest.sentAt);
    if (result.messages.length > 0) {
      dispatch({ type: 'PREPEND_MESSAGES', conversationId, payload: result.messages });
    }
    setHasMore((prev) => ({ ...prev, [conversationId]: result.hasMore }));
  }, [messages]);

  const attemptSend = useCallback(async (message: ChatMessage) => {
    try {
      await svcSend(message);
      dispatch({
        type: 'UPDATE_MESSAGE_STATUS',
        conversationId: message.conversationId,
        messageId: message.id,
        status: 'sent',
      });
    } catch {
      dispatch({
        type: 'UPDATE_MESSAGE_STATUS',
        conversationId: message.conversationId,
        messageId: message.id,
        status: 'failed',
      });
    }
  }, []);

  const sendMessage = useCallback(async (message: ChatMessage) => {
    dispatch({ type: 'APPEND_MESSAGE', payload: { ...message, status: 'sending' } });
    await attemptSend(message);
  }, [attemptSend]);

  const retryMessage = useCallback(async (message: ChatMessage) => {
    // If already retrying (status was just set to 'sending' by a prior tap), bail.
    const current = messages[message.conversationId]?.find((m) => m.id === message.id);
    if (current?.status === 'sending') return;

    dispatch({
      type: 'UPDATE_MESSAGE_STATUS',
      conversationId: message.conversationId,
      messageId: message.id,
      status: 'sending',
    });
    await attemptSend(message);
  }, [attemptSend, messages]);

  return (
    <ChatContext.Provider
      value={{ messages, isLoading, hasMore, loadMessages, loadMoreMessages, sendMessage, retryMessage }}
    >
      {children}
    </ChatContext.Provider>
  );
}

export function useChatContext() {
  return useContext(ChatContext);
}
