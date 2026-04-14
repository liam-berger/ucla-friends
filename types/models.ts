import { EventCategory, ModerationTargetType } from './enums';

export interface UserProfile {
  id: string;
  displayName: string;
  year: string;
  email: string;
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

export interface ChatMessage {
  id: string;
  conversationId: string;
  sender: string; // displayName
  senderId: string;
  text: string;
  sentAt: string; // ISO date string
}

export interface ModerationEntry {
  id: string;
  targetType: ModerationTargetType;
  targetId: string;
  targetLabel: string;
  rating: number; // 1–5
  reportReason: string;
  submittedBy: string; // userId
  createdAt: string;
}
