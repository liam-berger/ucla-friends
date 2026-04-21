import { ChatMessage } from '../types/models';
import { SEED_MESSAGES } from '../store/seedData';
import { supabase } from './supabase';

const PAGE_SIZE = 50;

export interface FetchMessagesResult {
  messages: ChatMessage[];
  hasMore: boolean;
}

/**
 * Fetch messages with cursor-based pagination.
 * `before` is an ISO date string — only messages sent before it are returned.
 */
export async function fetchMessages(
  conversationId: string,
  before?: string,
): Promise<FetchMessagesResult> {
  if (!supabase) {
    const all = SEED_MESSAGES[conversationId] ?? [];
    // Simulate pagination on seed data
    const filtered = before
      ? all.filter((m) => m.sentAt < before)
      : all;
    const page = filtered.slice(-PAGE_SIZE);
    return { messages: page, hasMore: filtered.length > PAGE_SIZE };
  }

  let query = supabase
    .from('messages')
    .select('*')
    .eq('conversation_id', conversationId)
    .order('sent_at', { ascending: false })
    .limit(PAGE_SIZE + 1); // fetch one extra to know if there are more

  if (before) {
    query = query.lt('sent_at', before);
  }

  const { data, error } = await query;

  if (error || !data) {
    const seed = SEED_MESSAGES[conversationId] ?? [];
    return { messages: seed, hasMore: false };
  }

  const hasMore = data.length > PAGE_SIZE;
  const page = hasMore ? data.slice(0, PAGE_SIZE) : data;
  // Reverse back to chronological order (oldest first)
  return { messages: page.reverse().map(rowToMessage), hasMore };
}

export async function sendMessage(message: ChatMessage): Promise<void> {
  if (!supabase) return;

  const { error } = await supabase.from('messages').insert({
    id: message.id,
    conversation_id: message.conversationId,
    sender: message.sender,
    sender_id: message.senderId,
    text: message.text,
    sent_at: message.sentAt,
  });

  if (error) {
    throw new Error(error.message);
  }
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
