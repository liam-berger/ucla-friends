import { createContext, PropsWithChildren, useContext, useMemo, useState } from 'react';
import { Alert } from 'react-native';

import { backendConfigured, createProfile, saveEvent, saveMessage, saveModeration } from '@/src/lib/backend';
import { categories, seededEvents, seededMessages, seededModeration } from '@/src/lib/seed';
import { ChatMessage, EventCategory, EventItem, ModerationEntry, SyncMode, UserProfile } from '@/src/types/domain';

type AppContextValue = {
  categories: typeof categories;
  years: string[];
  profile: UserProfile | null;
  syncMode: SyncMode;
  syncError: string | null;
  events: EventItem[];
  messages: ChatMessage[];
  moderation: ModerationEntry[];
  selectedEventId: string | null;
  setSelectedEventId: (eventId: string | null) => void;
  signIn: (params: { email: string; password: string; year: string }) => Promise<boolean>;
  createEvent: (event: {
    title: string;
    category: EventCategory;
    location: string;
    date: string;
    time: string;
    description: string;
    maxSize: string;
  }) => Promise<boolean>;
  joinEvent: (eventId: string) => void;
  sendMessage: (text: string) => Promise<boolean>;
  submitReport: (params: { targetType: 'event' | 'user'; rating: ModerationEntry['rating']; reportReason: string }) => Promise<boolean>;
};

const years = ['Freshman', 'Sophomore', 'Junior', 'Senior', 'Graduate', 'Staff'];
const buildId = (prefix: string) => `${prefix}-${Date.now()}-${Math.floor(Math.random() * 10000)}`;

const AppContext = createContext<AppContextValue | null>(null);

export function AppProvider({ children }: PropsWithChildren) {
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [syncMode, setSyncMode] = useState<SyncMode>(backendConfigured ? 'online' : 'offline');
  const [syncError, setSyncError] = useState<string | null>(
    backendConfigured ? null : 'Supabase env vars missing. Running in local-only mode.',
  );

  const [events, setEvents] = useState<EventItem[]>(seededEvents);
  const [messages, setMessages] = useState<ChatMessage[]>(seededMessages);
  const [moderation, setModeration] = useState<ModerationEntry[]>(seededModeration);
  const [selectedEventId, setSelectedEventId] = useState<string | null>(seededEvents[0]?.id ?? null);

  const withSyncFallback = async (fn: () => Promise<void>) => {
    if (!backendConfigured) return;

    try {
      await fn();
      setSyncMode('online');
      setSyncError(null);
    } catch (error) {
      setSyncMode('offline');
      setSyncError(error instanceof Error ? error.message : 'Sync failed.');
    }
  };

  const signIn = async ({ email, password, year }: { email: string; password: string; year: string }) => {
    if (!email.endsWith('.edu')) {
      Alert.alert('Campus email required', 'Please use a .edu email to continue.');
      return false;
    }

    if (!password.trim()) {
      Alert.alert('Password required', 'Please enter any password for MVP gating.');
      return false;
    }

    const nameFromEmail = email.split('@')[0].replace(/[._-]/g, ' ');
    const displayName = nameFromEmail.replace(/\b\w/g, (m) => m.toUpperCase());

    const nextProfile: UserProfile = {
      id: buildId('usr'),
      email,
      displayName,
      year,
      pfpUrl: `https://api.dicebear.com/9.x/thumbs/svg?seed=${encodeURIComponent(displayName)}`,
    };

    setProfile(nextProfile);
    await withSyncFallback(async () => createProfile(nextProfile));
    return true;
  };

  const createEventFn = async (newEvent: {
    title: string;
    category: EventCategory;
    location: string;
    date: string;
    time: string;
    description: string;
    maxSize: string;
  }) => {
    if (!profile) return false;

    if (!newEvent.title.trim() || !newEvent.location.trim() || !newEvent.date || !newEvent.time) {
      Alert.alert('Required fields missing', 'Title, date, time, and location are required.');
      return false;
    }

    const startsAt = new Date(`${newEvent.date}T${newEvent.time}:00`).toISOString();
    const maxSize = Number(newEvent.maxSize);

    if (!Number.isFinite(maxSize) || maxSize <= 0) {
      Alert.alert('Invalid capacity', 'Max size must be greater than 0.');
      return false;
    }

    const event: EventItem = {
      id: buildId('evt'),
      title: newEvent.title.trim(),
      category: newEvent.category,
      location: newEvent.location.trim(),
      startsAt,
      description: newEvent.description.trim(),
      hostName: profile.displayName,
      hostId: profile.id,
      maxSize,
      attendees: [profile.id],
    };

    setEvents((current) => [event, ...current]);
    setSelectedEventId(event.id);
    await withSyncFallback(async () => saveEvent(event));
    return true;
  };

  const joinEvent = (eventId: string) => {
    if (!profile) return;

    const target = events.find((event) => event.id === eventId);
    if (!target) return;

    if (target.attendees.includes(profile.id)) {
      Alert.alert('Already joined', 'You are already in this event.');
      return;
    }

    if (target.attendees.length >= target.maxSize) {
      Alert.alert('Event full', 'This event has reached capacity.');
      return;
    }

    setEvents((current) =>
      current.map((event) =>
        event.id === eventId ? { ...event, attendees: [...event.attendees, profile.id] } : event,
      ),
    );
  };

  const sendMessage = async (text: string) => {
    const selectedEvent = events.find((event) => event.id === selectedEventId);
    if (!profile || !selectedEvent || !text.trim()) return false;

    if (!selectedEvent.attendees.includes(profile.id)) {
      Alert.alert('Join required', 'Join the event before messaging attendees.');
      return false;
    }

    const message: ChatMessage = {
      id: buildId('msg'),
      conversationId: selectedEvent.id,
      sender: profile.displayName,
      senderId: profile.id,
      text: text.trim(),
      sentAt: new Date().toISOString(),
    };

    setMessages((current) => [...current, message]);
    await withSyncFallback(async () => saveMessage(message));
    return true;
  };

  const submitReport = async ({
    targetType,
    rating,
    reportReason,
  }: {
    targetType: 'event' | 'user';
    rating: ModerationEntry['rating'];
    reportReason: string;
  }) => {
    const selectedEvent = events.find((event) => event.id === selectedEventId);
    if (!profile || !reportReason.trim()) {
      Alert.alert('Incomplete report', 'Please add a reason before submitting.');
      return false;
    }

    const targetLabel = targetType === 'event' ? selectedEvent?.title ?? 'Unknown Event' : selectedEvent?.hostName ?? 'Unknown User';

    const entry: ModerationEntry = {
      id: buildId('mod'),
      targetType,
      targetId: targetType === 'event' ? selectedEvent?.id ?? 'none' : selectedEvent?.hostId ?? 'none',
      targetLabel,
      rating,
      reportReason: reportReason.trim(),
      submittedBy: profile.displayName,
      createdAt: new Date().toISOString(),
    };

    setModeration((current) => [entry, ...current]);
    await withSyncFallback(async () => saveModeration(entry));
    Alert.alert('Thanks', 'Your report was submitted.');
    return true;
  };

  const value = useMemo<AppContextValue>(
    () => ({
      categories,
      years,
      profile,
      syncMode,
      syncError,
      events,
      messages,
      moderation,
      selectedEventId,
      setSelectedEventId,
      signIn,
      createEvent: createEventFn,
      joinEvent,
      sendMessage,
      submitReport,
    }),
    [profile, syncMode, syncError, events, messages, moderation, selectedEventId],
  );

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
}

export function useAppState() {
  const context = useContext(AppContext);
  if (!context) {
    throw new Error('useAppState must be used inside AppProvider');
  }
  return context;
}
