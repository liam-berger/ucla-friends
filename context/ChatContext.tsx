import React, { createContext, useCallback, useContext, useReducer } from 'react';
import { ChatMessage } from '../types/models';
import { fetchMessages, sendMessage as svcSend } from '../services/chatService';
import { chatReducer, ChatState } from '../store/reducers';

interface ChatContextValue {
  messages: ChatState;
  loadMessages: (conversationId: string) => Promise<void>;
  sendMessage: (message: ChatMessage) => Promise<void>;
}

const ChatContext = createContext<ChatContextValue>({
  messages: {},
  loadMessages: async () => {},
  sendMessage: async () => {},
});

export function ChatProvider({ children }: { children: React.ReactNode }) {
  const [messages, dispatch] = useReducer(chatReducer, {});

  const loadMessages = useCallback(async (conversationId: string) => {
    const data = await fetchMessages(conversationId);
    dispatch({ type: 'SET_MESSAGES', conversationId, payload: data });
  }, []);

  const sendMessage = useCallback(async (message: ChatMessage) => {
    dispatch({ type: 'APPEND_MESSAGE', payload: message });
    try {
      await svcSend(message);
    } catch {
      // message stays in local state; sync on next load
    }
  }, []);

  return (
    <ChatContext.Provider value={{ messages, loadMessages, sendMessage }}>
      {children}
    </ChatContext.Provider>
  );
}

export function useChatContext() {
  return useContext(ChatContext);
}
