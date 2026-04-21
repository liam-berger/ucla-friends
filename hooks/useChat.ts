import { useCallback, useEffect } from 'react';
import { useChatContext } from '../context/ChatContext';
import { useApp } from '../context/AppContext';
import { ChatMessage } from '../types/models';

export function useChat(conversationId: string) {
  const { messages, isLoading, loadMessages, sendMessage: ctxSend } = useChatContext();
  const { user } = useApp();

  useEffect(() => {
    loadMessages(conversationId);
  }, [conversationId, loadMessages]);

  const sendMessage = useCallback(async (text: string) => {
    if (!user || !text.trim()) return;

    const message: ChatMessage = {
      id: `msg-${Date.now()}-${Math.random().toString(36).slice(2)}`,
      conversationId,
      sender: user.displayName,
      senderId: user.id,
      text: text.trim(),
      sentAt: new Date().toISOString(),
    };

    await ctxSend(message);
  }, [conversationId, user, ctxSend]);

  return {
    messages: messages[conversationId] ?? [],
    isLoading,
    sendMessage,
  };
}
