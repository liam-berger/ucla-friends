import { ChatMessage } from '../types/models';
import { SEED_MESSAGES } from '../store/seedData';
import { supabase } from './supabase';

export async function fetchMessages(conversationId: string): Promise<ChatMessage[]> {
  if (!supabase) return SEED_MESSAGES[conversationId] ?? [];

  const { data, error } = await supabase
    .from('messages')
    .select('*')
    .eq('conversation_id', conversationId)
    .order('sent_at', { ascending: true });

  if (error || !data) return SEED_MESSAGES[conversationId] ?? [];

  return data.map(rowToMessage);
}

export async function sendMessage(message: ChatMessage): Promise<void> {
  if (!supabase) return;

  await supabase.from('messages').insert({
    id: message.id,
    conversation_id: message.conversationId,
    sender: message.sender,
    sender_id: message.senderId,
    text: message.text,
    sent_at: message.sentAt,
  });
}

function rowToMessage(row: Record<string, unknown>): ChatMessage {
  return {
    id: row.id as string,
    conversationId: row.conversation_id as string,
    sender: row.sender as string,
    senderId: row.sender_id as string,
    text: row.text as string,
    sentAt: row.sent_at as string,
  };
}
