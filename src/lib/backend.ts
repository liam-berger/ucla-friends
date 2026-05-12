import { dedupeEventAttendees } from "../domain/eventState";
import { normalizeProfileRating } from "../domain/profile";
import {
  BetaAnalyticsEventName,
  ChatMessage,
  EventItem,
  ModerationEntry,
  PushNotificationType,
  PushTokenRegistration,
  UserProfile
} from "../types";

const supabaseUrl = process.env.EXPO_PUBLIC_SUPABASE_URL;
const supabaseAnonKey = process.env.EXPO_PUBLIC_SUPABASE_ANON_KEY;

const isConfigured = Boolean(supabaseUrl && supabaseAnonKey);
let currentAccessToken: string | null = null;

type EventRow = {
  id: string;
  title: string;
  description: string;
  host_id: string;
  host_name: string;
  category: EventItem["category"];
  location: string;
  starts_at: string;
  max_size: number;
  attendee_ids: string[];
  attendees: string[];
  image_url?: string | null;
};

type MessageRow = {
  id: string;
  conversation_id: string;
  sender_id: string;
  sender: string;
  text: string;
  sent_at: string;
  image_url?: string | null;
  reply_to_message_id?: string | null;
  reactions?: Record<string, string[]> | null;
};

type ModerationRow = {
  id: string;
  target_type: "user" | "event";
  target_id: string;
  target_label: string;
  rating: number;
  report_reason: string;
  notes?: string | null;
  status?: "open" | "reviewed" | "dismissed" | null;
  submitted_by: string;
  created_at: string;
};

type ProfileRow = {
  id: string;
  display_name: string;
  year: string;
  pfp_url: string;
  about?: string | null;
  rating?: number | null;
};

type SavedEventRow = {
  event_id: string;
};

type BlockedUserRow = {
  blocked_id: string;
};

function tableUrl(path: string): string {
  return `${supabaseUrl}/rest/v1/${path}`;
}

function functionUrl(path: string): string {
  return `${supabaseUrl}/functions/v1/${path}`;
}

function baseHeaders(extra?: Record<string, string>): HeadersInit {
  const bearerToken = currentAccessToken ?? supabaseAnonKey ?? "";

  return {
    apikey: supabaseAnonKey ?? "",
    Authorization: `Bearer ${bearerToken}`,
    "Content-Type": "application/json",
    ...extra
  };
}

async function parseResponse<T>(response: Response, context: string): Promise<T> {
  if (!response.ok) {
    const body = await response.text();
    throw new Error(`${context} failed (${response.status}): ${body}`);
  }
  const text = await response.text();
  if (!text) {
    return undefined as T;
  }
  return JSON.parse(text) as T;
}

function toEvent(row: EventRow): EventItem {
  return dedupeEventAttendees({
    id: row.id,
    title: row.title,
    description: row.description,
    hostId: row.host_id,
    hostName: row.host_name,
    category: row.category,
    location: row.location,
    startsAt: row.starts_at,
    maxSize: row.max_size,
    attendeeIds: row.attendee_ids ?? [],
    attendees: row.attendees ?? [],
    imageUrl: row.image_url ?? undefined
  });
}

function toMessage(row: MessageRow): ChatMessage {
  return {
    id: row.id,
    conversationId: row.conversation_id,
    senderId: row.sender_id,
    sender: row.sender,
    text: row.text,
    sentAt: row.sent_at,
    imageUrl: row.image_url ?? undefined,
    replyToMessageId: row.reply_to_message_id ?? undefined,
    reactions: row.reactions ?? undefined
  };
}

function toModerationEntry(row: ModerationRow): ModerationEntry {
  return {
    id: row.id,
    targetType: row.target_type,
    targetId: row.target_id,
    targetLabel: row.target_label,
    rating: row.rating,
    reportReason: row.report_reason as ModerationEntry["reportReason"],
    notes: row.notes ?? "",
    status: row.status ?? "open",
    submittedBy: row.submitted_by,
    createdAt: row.created_at
  };
}

function toProfile(row: ProfileRow): UserProfile {
  return {
    id: row.id,
    displayName: row.display_name,
    year: row.year,
    pfpUrl: row.pfp_url,
    about: row.about ?? "UCLA student looking for low-pressure plans, good conversations, and new campus friends.",
    rating: normalizeProfileRating(row.rating)
  };
}

export function isBackendConfigured(): boolean {
  return isConfigured;
}

export function setBackendAccessToken(token: string | null): void {
  currentAccessToken = token;
}

export async function loadEvents(): Promise<EventItem[]> {
  const response = await fetch(tableUrl("events?select=*&order=created_at.desc"), {
    headers: baseHeaders()
  });
  const rows = await parseResponse<EventRow[]>(response, "Load events");
  return rows.map(toEvent);
}

export async function loadSavedEventIds(userId: string): Promise<string[]> {
  const response = await fetch(
    tableUrl(`saved_events?user_id=eq.${encodeURIComponent(userId)}&select=event_id&order=created_at.desc`),
    {
      headers: baseHeaders()
    }
  );
  const rows = await parseResponse<SavedEventRow[]>(response, "Load saved events");
  return rows.map((row) => row.event_id);
}

export async function saveEventForUser(userId: string, eventId: string): Promise<void> {
  const response = await fetch(tableUrl("saved_events?on_conflict=user_id,event_id"), {
    method: "POST",
    headers: baseHeaders({ Prefer: "resolution=merge-duplicates,return=minimal" }),
    body: JSON.stringify({
      user_id: userId,
      event_id: eventId
    })
  });
  await parseResponse<unknown>(response, "Save event");
}

export async function removeSavedEventForUser(userId: string, eventId: string): Promise<void> {
  const response = await fetch(
    tableUrl(`saved_events?user_id=eq.${encodeURIComponent(userId)}&event_id=eq.${encodeURIComponent(eventId)}`),
    {
      method: "DELETE",
      headers: baseHeaders({ Prefer: "return=minimal" })
    }
  );
  await parseResponse<unknown>(response, "Unsave event");
}

export async function loadBlockedUserIds(userId: string): Promise<string[]> {
  const response = await fetch(
    tableUrl(`blocked_users?blocker_id=eq.${encodeURIComponent(userId)}&select=blocked_id&order=created_at.desc`),
    {
      headers: baseHeaders()
    }
  );
  const rows = await parseResponse<BlockedUserRow[]>(response, "Load blocked users");
  return rows.map((row) => row.blocked_id);
}

export async function blockUser(blockerId: string, blockedId: string): Promise<void> {
  const response = await fetch(tableUrl("blocked_users?on_conflict=blocker_id,blocked_id"), {
    method: "POST",
    headers: baseHeaders({ Prefer: "resolution=merge-duplicates,return=minimal" }),
    body: JSON.stringify({
      blocker_id: blockerId,
      blocked_id: blockedId
    })
  });
  await parseResponse<unknown>(response, "Block user");
}

export async function deleteAccount(): Promise<void> {
  const response = await fetch(functionUrl("delete-account"), {
    method: "POST",
    headers: baseHeaders()
  });
  await parseResponse<unknown>(response, "Delete account");
}

export async function loadProfile(profileId: string): Promise<UserProfile | null> {
  const response = await fetch(
    tableUrl(`profiles?id=eq.${encodeURIComponent(profileId)}&select=*&limit=1`),
    {
      headers: baseHeaders()
    }
  );
  const rows = await parseResponse<ProfileRow[]>(response, "Load profile");
  return rows[0] ? toProfile(rows[0]) : null;
}

export async function createEvent(event: EventItem): Promise<void> {
  const payload = eventPayload(event);

  const response = await fetch(tableUrl("events"), {
    method: "POST",
    headers: baseHeaders({ Prefer: "return=minimal" }),
    body: JSON.stringify(payload)
  });

  if (response.ok) return;

  const body = await response.text();
  if (!body.includes("image_url")) {
    throw new Error(`Create event failed (${response.status}): ${body}`);
  }

  const fallbackResponse = await fetch(tableUrl(`events?id=eq.${encodeURIComponent(event.id)}`), {
    method: "POST",
    headers: baseHeaders({ Prefer: "return=minimal" }),
    body: JSON.stringify(eventPayload(event, false))
  });
  await parseResponse<unknown>(fallbackResponse, "Create event");
}

function eventPayload(event: EventItem, includeImageUrl = true) {
  const payload = {
    id: event.id,
    title: event.title,
    description: event.description,
    host_id: event.hostId,
    host_name: event.hostName,
    category: event.category,
    location: event.location,
    starts_at: event.startsAt,
    max_size: event.maxSize,
    attendee_ids: event.attendeeIds,
    attendees: event.attendees,
    image_url: event.imageUrl ?? null
  };

  if (includeImageUrl) return payload;

  return {
    id: payload.id,
    title: payload.title,
    description: payload.description,
    host_id: payload.host_id,
    host_name: payload.host_name,
    category: payload.category,
    location: payload.location,
    starts_at: payload.starts_at,
    max_size: payload.max_size,
    attendee_ids: payload.attendee_ids,
    attendees: payload.attendees
  };
}

export async function updateEvent(event: EventItem): Promise<void> {
  const response = await fetch(tableUrl(`events?id=eq.${encodeURIComponent(event.id)}`), {
    method: "PATCH",
    headers: baseHeaders({ Prefer: "return=minimal" }),
    body: JSON.stringify(eventPayload(event))
  });

  if (response.ok) return;

  const body = await response.text();
  if (!body.includes("image_url")) {
    throw new Error(`Update event failed (${response.status}): ${body}`);
  }

  const fallbackResponse = await fetch(tableUrl(`events?id=eq.${encodeURIComponent(event.id)}`), {
    method: "PATCH",
    headers: baseHeaders({ Prefer: "return=minimal" }),
    body: JSON.stringify(eventPayload(event, false))
  });
  await parseResponse<unknown>(fallbackResponse, "Update event");
}

export async function deleteEvent(eventId: string): Promise<void> {
  const response = await fetch(tableUrl(`events?id=eq.${encodeURIComponent(eventId)}`), {
    method: "DELETE",
    headers: baseHeaders({ Prefer: "return=minimal" })
  });
  await parseResponse<unknown>(response, "Delete event");
}

export async function updateEventAttendees(
  eventId: string,
  attendeeIds: string[],
  attendees: string[]
): Promise<void> {
  const response = await fetch(tableUrl(`events?id=eq.${encodeURIComponent(eventId)}`), {
    method: "PATCH",
    headers: baseHeaders({ Prefer: "return=minimal" }),
    body: JSON.stringify({
      attendee_ids: attendeeIds,
      attendees
    })
  });
  await parseResponse<unknown>(response, "Update event attendees");
}

export async function loadMessages(): Promise<ChatMessage[]> {
  const response = await fetch(tableUrl("messages?select=*&order=created_at.asc"), {
    headers: baseHeaders()
  });
  const rows = await parseResponse<MessageRow[]>(response, "Load messages");
  return rows.map(toMessage);
}

export async function createMessage(message: ChatMessage): Promise<void> {
  const response = await fetch(tableUrl("messages"), {
    method: "POST",
    headers: baseHeaders({ Prefer: "return=minimal" }),
    body: JSON.stringify(messagePayload(message))
  });

  if (response.ok) return;

  const body = await response.text();
  if (!body.includes("image_url") && !body.includes("reply_to_message_id") && !body.includes("reactions")) {
    throw new Error(`Create message failed (${response.status}): ${body}`);
  }

  const fallbackResponse = await fetch(tableUrl("messages"), {
    method: "POST",
    headers: baseHeaders({ Prefer: "return=minimal" }),
    body: JSON.stringify(messagePayload(message, false))
  });
  await parseResponse<unknown>(fallbackResponse, "Create message");
}

function messagePayload(message: ChatMessage, includeExtended = true) {
  const payload = {
    id: message.id,
    conversation_id: message.conversationId,
    sender_id: message.senderId,
    sender: message.sender,
    text: message.text,
    sent_at: message.sentAt,
    image_url: message.imageUrl ?? null,
    reply_to_message_id: message.replyToMessageId ?? null,
    reactions: message.reactions ?? {}
  };

  if (includeExtended) return payload;

  return {
    id: payload.id,
    conversation_id: payload.conversation_id,
    sender_id: payload.sender_id,
    sender: payload.sender,
    text: payload.text,
    sent_at: payload.sent_at
  };
}

export async function updateMessage(message: ChatMessage): Promise<void> {
  const response = await fetch(tableUrl(`messages?id=eq.${encodeURIComponent(message.id)}`), {
    method: "PATCH",
    headers: baseHeaders({ Prefer: "return=minimal" }),
    body: JSON.stringify(messagePayload(message))
  });
  await parseResponse<unknown>(response, "Update message");
}

export async function loadModerationEntries(): Promise<ModerationEntry[]> {
  const response = await fetch(tableUrl("moderation_entries?select=*&order=created_at.desc"), {
    headers: baseHeaders()
  });
  const rows = await parseResponse<ModerationRow[]>(response, "Load moderation entries");
  return rows.map(toModerationEntry);
}

export async function createModerationEntry(
  entry: Omit<ModerationEntry, "createdAt">
): Promise<void> {
  const payload = {
    id: entry.id,
    target_type: entry.targetType,
    target_id: entry.targetId,
    target_label: entry.targetLabel,
    rating: entry.rating,
    report_reason: entry.reportReason,
    notes: entry.notes,
    status: entry.status,
    submitted_by: entry.submittedBy
  };

  const response = await fetch(tableUrl("moderation_entries"), {
    method: "POST",
    headers: baseHeaders({ Prefer: "return=minimal" }),
    body: JSON.stringify(payload)
  });

  if (response.ok) return;

  const body = await response.text();
  if (!body.includes("notes") && !body.includes("status")) {
    throw new Error(`Create moderation entry failed (${response.status}): ${body}`);
  }

  const fallbackResponse = await fetch(tableUrl("moderation_entries"), {
    method: "POST",
    headers: baseHeaders({ Prefer: "return=minimal" }),
    body: JSON.stringify({
      id: payload.id,
      target_type: payload.target_type,
      target_id: payload.target_id,
      target_label: payload.target_label,
      rating: payload.rating,
      report_reason: payload.report_reason,
      submitted_by: payload.submitted_by
    })
  });
  await parseResponse<unknown>(fallbackResponse, "Create moderation entry");
}

export async function upsertPushToken(registration: PushTokenRegistration): Promise<void> {
  const response = await fetch(tableUrl("push_tokens?on_conflict=user_id,expo_push_token"), {
    method: "POST",
    headers: baseHeaders({ Prefer: "resolution=merge-duplicates,return=minimal" }),
    body: JSON.stringify({
      user_id: registration.userId,
      expo_push_token: registration.expoPushToken,
      platform: registration.platform,
      device_name: registration.deviceName,
      enabled: registration.enabled,
      last_seen_at: new Date().toISOString()
    })
  });
  await parseResponse<unknown>(response, "Register push token");
}

export async function trackAnalyticsEvent(input: {
  userId: string;
  eventName: BetaAnalyticsEventName;
  screen: string;
  targetId?: string;
  properties?: Record<string, string | number | boolean | null>;
}): Promise<void> {
  const response = await fetch(tableUrl("analytics_events"), {
    method: "POST",
    headers: baseHeaders({ Prefer: "return=minimal" }),
    body: JSON.stringify({
      user_id: input.userId,
      event_name: input.eventName,
      screen: input.screen,
      target_id: input.targetId ?? null,
      properties: input.properties ?? {}
    })
  });
  await parseResponse<unknown>(response, "Track analytics event");
}

export async function triggerPushNotification(input: {
  type: PushNotificationType;
  eventId: string;
  messageId?: string;
}): Promise<void> {
  const response = await fetch(functionUrl("send-push"), {
    method: "POST",
    headers: baseHeaders(),
    body: JSON.stringify({
      type: input.type,
      eventId: input.eventId,
      messageId: input.messageId ?? null
    })
  });
  await parseResponse<unknown>(response, "Send push notification");
}

export async function upsertProfile(user: UserProfile): Promise<void> {
  const endpoint = tableUrl("profiles?on_conflict=id");
  const headers = baseHeaders({ Prefer: "resolution=merge-duplicates,return=minimal" });

  const fullPayload: ProfileRow = {
    id: user.id,
    display_name: user.displayName,
    year: user.year,
    pfp_url: user.pfpUrl,
    about: user.about,
    rating: user.rating
  };

  const response = await fetch(endpoint, {
    method: "POST",
    headers,
    body: JSON.stringify(fullPayload)
  });

  if (response.ok) return;
  const body = await response.text();
  if (!body.includes("pfp_url") && !body.includes("about") && !body.includes("rating")) {
    throw new Error(`Upsert profile failed (${response.status}): ${body}`);
  }

  const fallbackPayload = body.includes("pfp_url")
    ? {
        id: user.id,
        display_name: user.displayName,
        year: user.year
      }
    : {
        id: user.id,
        display_name: user.displayName,
        year: user.year,
        pfp_url: user.pfpUrl
      };

  const fallbackResponse = await fetch(endpoint, {
    method: "POST",
    headers,
    body: JSON.stringify(fallbackPayload)
  });
  await parseResponse<unknown>(fallbackResponse, "Upsert profile");
}
