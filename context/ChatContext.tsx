import React, { createContext, useCallback, useContext, useReducer, useState } from 'react';
import { ChatMessage } from '../types/models';
import { fetchMessages, sendMessage as svcSend } from '../services/chatService';
import { chatReducer, ChatState } from '../store/reducers';

interface ChatContextValue {
  messages: ChatState;
  isLoading: boolean;
  loadMessages: (conversationId: string) => Promise<void>;
  sendMessage: (message: ChatMessage) => Promise<void>;
}

const ChatContext = createContext<ChatContextValue>({
  messages: {},
  isLoading: false,
  loadMessages: async () => {},
  sendMessage: async () => {},
});

export function ChatProvider({ children }: { children: React.ReactNode }) {
  const [messages, dispatch] = useReducer(chatReducer, {});
  const [isLoading, setIsLoading] = useState(false);

  const loadMessages = useCallback(async (conversationId: string) => {
    setIsLoading(true);
    try {
      const data = await fetchMessages(conversationId);
      dispatch({ type: 'SET_MESSAGES', conversationId, payload: data });
    } finally {
      setIsLoading(false);
    }
  }, []);

  const sendMessage = useCallback(async (message: ChatMessage) => {
    // Optimistic update first so the UI feels instant
    dispatch({ type: 'APPEND_MESSAGE', payload: message });
    try {
      await svcSend(message);
    } catch {
      // Message stays in local state; will be visible until next reload.
      // Future improvement: mark failed messages with an error indicator.
    }
  }, []);

  return (
    <ChatContext.Provider value={{ messages, isLoading, loadMessages, sendMessage }}>
      {children}
    </ChatContext.Provider>
  );
}

export function useChatContext() {
  return useContext(ChatContext);
}
