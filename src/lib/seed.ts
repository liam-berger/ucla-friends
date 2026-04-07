import { ChatMessage, EventItem, ModerationEntry } from '@/src/types/domain';

const now = new Date();
const inHours = (h: number) => new Date(now.getTime() + h * 60 * 60 * 1000).toISOString();

export const seededEvents: EventItem[] = [
  {
    id: 'evt-1',
    title: 'Late-night Study Sprint',
    description: 'Powell Library table for CS + Math grind. Bring snacks.',
    hostName: 'Jordan K',
    hostId: 'host-1',
    category: 'Study',
    location: 'Powell Library - Floor 2',
    startsAt: inHours(3),
    maxSize: 8,
    attendees: ['host-1', 'user-2', 'user-3'],
  },
  {
    id: 'evt-2',
    title: 'Sunset Walk to Janss Steps',
    description: 'Casual walk and photos before dinner.',
    hostName: 'Maya R',
    hostId: 'host-2',
    category: 'Outdoors',
    location: 'Bruin Plaza',
    startsAt: inHours(6),
    maxSize: 6,
    attendees: ['host-2', 'user-8'],
  },
  {
    id: 'evt-3',
    title: 'BPlate Dinner Squad',
    description: 'Trying every station. New people welcome.',
    hostName: 'Chris L',
    hostId: 'host-3',
    category: 'Food',
    location: 'BPlate Entrance',
    startsAt: inHours(2),
    maxSize: 5,
    attendees: ['host-3', 'user-7', 'user-9', 'user-10', 'user-12'],
  },
];

export const seededMessages: ChatMessage[] = [
  {
    id: 'msg-1',
    conversationId: 'evt-1',
    sender: 'Jordan K',
    senderId: 'host-1',
    text: 'I grabbed the long table by the windows.',
    sentAt: inHours(-1),
  },
  {
    id: 'msg-2',
    conversationId: 'evt-2',
    sender: 'Maya R',
    senderId: 'host-2',
    text: 'We leave exactly at golden hour 🌇',
    sentAt: inHours(-0.5),
  },
];

export const seededModeration: ModerationEntry[] = [];

export const categories = ['All', 'Food', 'Study', 'Fitness', 'Outdoors', 'Games', 'Arts', 'Networking', 'Other'] as const;
