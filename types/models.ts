import { EventCategory, ModerationTargetType } from './enums';

export interface UserProfile {
  id: string;
  displayName: string;
  year: string;
  email: string;
  bio?: string;
  pfpUrl?: string;
}

export interface EventItem {
  id: string;
  title: string;
  description: string;
  hostName: string;
  hostId: string;
  category: EventCategory;
  location: string;
  startsAt: string; // ISO date string
  maxSize: number;
  attendees: string[]; // array of user IDs
  createdAt: string;
}

export type MessageStatus = 'sending' | 'sent' | 'failed';

export interface ChatMessage {
  id: string;
  conversationId: string;
  sender: string; // displayName
  senderId: string;
  text: string;
  sentAt: string; // ISO date string
  status?: MessageStatus; // undefined = sent (for seed data / server rows)
}

export interface ModerationEntry {
  id: string;
  targetType: ModerationTargetType;
  targetId: string;
  targetLabel: string;
  reportReason: string;
  submittedBy: string; // userId
  createdAt: string;
}
