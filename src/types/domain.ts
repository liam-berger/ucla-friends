export type EventCategory =
  | 'Food'
  | 'Study'
  | 'Fitness'
  | 'Outdoors'
  | 'Games'
  | 'Arts'
  | 'Networking'
  | 'Other';

export interface UserProfile {
  id: string;
  email: string;
  displayName: string;
  year: string;
  pfpUrl: string;
}

export interface EventItem {
  id: string;
  title: string;
  description: string;
  hostName: string;
  hostId: string;
  category: EventCategory;
  location: string;
  startsAt: string;
  maxSize: number;
  attendees: string[];
}

export interface ChatMessage {
  id: string;
  conversationId: string;
  sender: string;
  senderId: string;
  text: string;
  sentAt: string;
}

export interface ModerationEntry {
  id: string;
  targetType: 'event' | 'user';
  targetId: string;
  targetLabel: string;
  rating: 1 | 2 | 3 | 4 | 5;
  reportReason: string;
  submittedBy: string;
  createdAt: string;
}

export type SyncMode = 'online' | 'offline';
