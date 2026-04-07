import { ChatMessage, EventItem, ModerationEntry, UserProfile } from '@/src/types/domain';

const SUPABASE_URL = process.env.EXPO_PUBLIC_SUPABASE_URL;
const SUPABASE_ANON_KEY = process.env.EXPO_PUBLIC_SUPABASE_ANON_KEY;

export const backendConfigured = Boolean(SUPABASE_URL && SUPABASE_ANON_KEY);

async function supabaseFetch(path: string, init: RequestInit = {}) {
  if (!SUPABASE_URL || !SUPABASE_ANON_KEY) {
    throw new Error('Supabase is not configured.');
  }

  const response = await fetch(`${SUPABASE_URL}/rest/v1/${path}`, {
    ...init,
    headers: {
      apikey: SUPABASE_ANON_KEY,
      Authorization: `Bearer ${SUPABASE_ANON_KEY}`,
      'Content-Type': 'application/json',
      Prefer: 'return=representation',
      ...init.headers,
    },
  });

  if (!response.ok) {
    const text = await response.text();
    throw new Error(`Supabase request failed (${response.status}): ${text}`);
  }

  if (response.status === 204) {
    return null;
  }

  return response.json();
}

export async function createProfile(profile: UserProfile) {
  await supabaseFetch('profiles', {
    method: 'POST',
    body: JSON.stringify({
      id: profile.id,
      email: profile.email,
      display_name: profile.displayName,
      year: profile.year,
      pfp_url: profile.pfpUrl,
    }),
  });
}

export async function saveEvent(event: EventItem) {
  await supabaseFetch('events', {
    method: 'POST',
    body: JSON.stringify({
      id: event.id,
      title: event.title,
      description: event.description,
      host_name: event.hostName,
      host_id: event.hostId,
      category: event.category,
      location: event.location,
      starts_at: event.startsAt,
      max_size: event.maxSize,
      attendees: event.attendees,
    }),
  });
}

export async function saveMessage(message: ChatMessage) {
  await supabaseFetch('chat_messages', {
    method: 'POST',
    body: JSON.stringify({
      id: message.id,
      conversation_id: message.conversationId,
      sender: message.sender,
      sender_id: message.senderId,
      text: message.text,
      sent_at: message.sentAt,
    }),
  });
}

export async function saveModeration(entry: ModerationEntry) {
  await supabaseFetch('moderation_entries', {
    method: 'POST',
    body: JSON.stringify({
      id: entry.id,
      target_type: entry.targetType,
      target_id: entry.targetId,
      target_label: entry.targetLabel,
      rating: entry.rating,
      report_reason: entry.reportReason,
      submitted_by: entry.submittedBy,
      created_at: entry.createdAt,
    }),
  });
}
