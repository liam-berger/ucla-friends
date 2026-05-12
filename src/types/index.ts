import type { EventCategory } from "../domain/events";

export type { EventCategory } from "../domain/events";

export type UserProfile = {
  id: string;
  displayName: string;
  year: string;
  pfpUrl: string;
  about: string;
  rating: number;
};

export type EventItem = {
  id: string;
  title: string;
  description: string;
  hostId: string;
  hostName: string;
  category: EventCategory;
  location: string;
  startsAt: string;
  maxSize: number;
  attendeeIds: string[];
  attendees: string[];
  imageUrl?: string;
};

export type ConversationKind = "dm" | "event";

export type Conversation = {
  id: string;
  kind: ConversationKind;
  title: string;
  participants: string[];
  eventId?: string;
};

export type ChatMessage = {
  id: string;
  conversationId: string;
  senderId: string;
  sender: string;
  text: string;
  sentAt: string;
  imageUrl?: string;
  replyToMessageId?: string;
  reactions?: Record<string, string[]>;
};

export type ModerationEntry = {
  id: string;
  targetType: "user" | "event";
  targetId: string;
  targetLabel: string;
  rating: number;
  reportReason: ReportReason;
  notes: string;
  status: "open" | "reviewed" | "dismissed";
  submittedBy: string;
  createdAt: string;
};

export type ReportReason = "spam" | "unsafe" | "harassment" | "misleading" | "other";

export type BetaAnalyticsEventName =
  | "app_open"
  | "sign_in"
  | "event_view"
  | "event_save"
  | "event_create"
  | "event_join"
  | "message_send"
  | "notification_opt_in"
  | "report_submit";

export type PushNotificationType = "message" | "event_join" | "event_update";

export type PushTokenRegistration = {
  userId: string;
  expoPushToken: string;
  platform: string;
  deviceName: string;
  enabled: boolean;
};

export type BlockedUser = {
  blockerId: string;
  blockedId: string;
  createdAt: string;
};
