import { useMemo, useState } from 'react';
import {
  Alert,
  FlatList,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';

import { backendConfigured, createProfile, saveEvent, saveMessage, saveModeration } from '@/src/lib/backend';
import { categories, seededEvents, seededMessages, seededModeration } from '@/src/lib/seed';
import { ChatMessage, EventCategory, EventItem, ModerationEntry, SyncMode, UserProfile } from '@/src/types/domain';

type Section = 'feed' | 'create' | 'chat' | 'safety' | 'profile';

const years = ['Freshman', 'Sophomore', 'Junior', 'Senior', 'Graduate', 'Staff'];

const buildId = (prefix: string) => `${prefix}-${Date.now()}-${Math.floor(Math.random() * 10000)}`;

const formatDate = (iso: string) => new Date(iso).toLocaleString();

export default function FriendsUclaMvpScreen() {
  const [section, setSection] = useState<Section>('feed');
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [syncMode, setSyncMode] = useState<SyncMode>(backendConfigured ? 'online' : 'offline');
  const [syncError, setSyncError] = useState<string | null>(
    backendConfigured ? null : 'Supabase env vars missing. Running in local-only mode.',
  );

  const [events, setEvents] = useState<EventItem[]>(seededEvents);
  const [messages, setMessages] = useState<ChatMessage[]>(seededMessages);
  const [moderation, setModeration] = useState<ModerationEntry[]>(seededModeration);

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [year, setYear] = useState(years[0]);

  const [selectedCategory, setSelectedCategory] = useState<(typeof categories)[number]>('All');
  const [query, setQuery] = useState('');
  const [selectedEventId, setSelectedEventId] = useState<string | null>(seededEvents[0]?.id ?? null);

  const [newEvent, setNewEvent] = useState({
    title: '',
    category: 'Study' as EventCategory,
    location: '',
    date: new Date().toISOString().slice(0, 10),
    time: '18:00',
    description: '',
    maxSize: '8',
  });

  const [newMessage, setNewMessage] = useState('');
  const [reportReason, setReportReason] = useState('');
  const [reportTargetType, setReportTargetType] = useState<'event' | 'user'>('event');
  const [reportRating, setReportRating] = useState<ModerationEntry['rating']>(3);

  const selectedEvent = useMemo(
    () => events.find((event) => event.id === selectedEventId) ?? null,
    [events, selectedEventId],
  );

  const filteredEvents = useMemo(() => {
    return events.filter((event) => {
      const matchesCategory = selectedCategory === 'All' || event.category === selectedCategory;
      const q = query.trim().toLowerCase();
      const matchesQuery =
        !q ||
        event.title.toLowerCase().includes(q) ||
        event.location.toLowerCase().includes(q) ||
        event.category.toLowerCase().includes(q) ||
        event.description.toLowerCase().includes(q);
      return matchesCategory && matchesQuery;
    });
  }, [events, query, selectedCategory]);

  const activeConversation = useMemo(
    () => messages.filter((message) => message.conversationId === selectedEventId),
    [messages, selectedEventId],
  );

  const withSyncFallback = async (fn: () => Promise<void>) => {
    if (!backendConfigured) {
      return;
    }

    try {
      await fn();
      setSyncMode('online');
      setSyncError(null);
    } catch (error) {
      setSyncMode('offline');
      setSyncError(error instanceof Error ? error.message : 'Sync failed.');
    }
  };

  const handleSignIn = async () => {
    if (!email.endsWith('.edu')) {
      Alert.alert('Campus email required', 'Please use a .edu email to continue.');
      return;
    }

    if (!password.trim()) {
      Alert.alert('Password required', 'Please enter any password for MVP gating.');
      return;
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
  };

  const handleCreateEvent = async () => {
    if (!profile) return;

    if (!newEvent.title.trim() || !newEvent.location.trim() || !newEvent.date || !newEvent.time) {
      Alert.alert('Required fields missing', 'Title, date, time, and location are required.');
      return;
    }

    const startsAt = new Date(`${newEvent.date}T${newEvent.time}:00`).toISOString();
    const maxSize = Number(newEvent.maxSize);

    if (!Number.isFinite(maxSize) || maxSize <= 0) {
      Alert.alert('Invalid capacity', 'Max size must be greater than 0.');
      return;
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
    setSection('feed');

    setNewEvent((current) => ({ ...current, title: '', location: '', description: '', maxSize: '8' }));

    await withSyncFallback(async () => saveEvent(event));
  };

  const handleJoinEvent = async (eventId: string) => {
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

  const handleSendMessage = async () => {
    if (!profile || !selectedEvent || !newMessage.trim()) {
      return;
    }

    if (!selectedEvent.attendees.includes(profile.id)) {
      Alert.alert('Join required', 'Join the event before messaging attendees.');
      return;
    }

    const message: ChatMessage = {
      id: buildId('msg'),
      conversationId: selectedEvent.id,
      sender: profile.displayName,
      senderId: profile.id,
      text: newMessage.trim(),
      sentAt: new Date().toISOString(),
    };

    setMessages((current) => [...current, message]);
    setNewMessage('');

    await withSyncFallback(async () => saveMessage(message));
  };

  const handleReport = async () => {
    if (!profile || !reportReason.trim()) {
      Alert.alert('Incomplete report', 'Please add a reason before submitting.');
      return;
    }

    const targetLabel =
      reportTargetType === 'event' ? selectedEvent?.title ?? 'Unknown Event' : selectedEvent?.hostName ?? 'Unknown User';

    const entry: ModerationEntry = {
      id: buildId('mod'),
      targetType: reportTargetType,
      targetId: reportTargetType === 'event' ? selectedEvent?.id ?? 'none' : selectedEvent?.hostId ?? 'none',
      targetLabel,
      rating: reportRating,
      reportReason: reportReason.trim(),
      submittedBy: profile.displayName,
      createdAt: new Date().toISOString(),
    };

    setModeration((current) => [entry, ...current]);
    setReportReason('');

    await withSyncFallback(async () => saveModeration(entry));
    Alert.alert('Thanks', 'Your report was submitted.');
  };

  if (!profile) {
    return (
      <View style={styles.screen}>
        <Text style={styles.title}>Friends UCLA</Text>
        <Text style={styles.subtitle}>Mobile MVP onboarding (.edu gated)</Text>
        <TextInput placeholder="you@g.ucla.edu" value={email} onChangeText={setEmail} style={styles.input} autoCapitalize="none" />
        <TextInput placeholder="Password" value={password} onChangeText={setPassword} style={styles.input} secureTextEntry />
        <Text style={styles.label}>Year / affiliation</Text>
        <View style={styles.rowWrap}>
          {years.map((option) => (
            <Pressable
              key={option}
              onPress={() => setYear(option)}
              style={[styles.chip, year === option && styles.chipSelected]}>
              <Text style={year === option ? styles.chipTextSelected : styles.chipText}>{option}</Text>
            </Pressable>
          ))}
        </View>
        <Pressable style={styles.primaryButton} onPress={handleSignIn}>
          <Text style={styles.primaryButtonText}>Continue</Text>
        </Pressable>
        <Text style={styles.syncLine}>Sync: {syncMode === 'online' ? 'Online' : 'Offline fallback'}</Text>
        {syncError ? <Text style={styles.errorLine}>{syncError}</Text> : null}
      </View>
    );
  }

  return (
    <View style={styles.screen}>
      <Text style={styles.header}>Hi {profile.displayName}</Text>
      <Text style={styles.syncLine}>Sync: {syncMode === 'online' ? 'Online' : 'Offline fallback'}</Text>
      {syncError ? <Text style={styles.errorLine}>{syncError}</Text> : null}

      <View style={styles.navRow}>
        {(['feed', 'create', 'chat', 'safety', 'profile'] as const).map((item) => (
          <Pressable key={item} style={[styles.navButton, section === item && styles.navButtonSelected]} onPress={() => setSection(item)}>
            <Text style={section === item ? styles.navTextSelected : styles.navText}>{item}</Text>
          </Pressable>
        ))}
      </View>

      <ScrollView contentContainerStyle={styles.scrollContent}>
        {section === 'feed' && (
          <>
            <TextInput
              value={query}
              onChangeText={setQuery}
              placeholder="Search title, location, category, description"
              style={styles.input}
            />
            <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.filterScroll}>
              {categories.map((category) => (
                <Pressable
                  key={category}
                  onPress={() => setSelectedCategory(category)}
                  style={[styles.chip, selectedCategory === category && styles.chipSelected]}>
                  <Text style={selectedCategory === category ? styles.chipTextSelected : styles.chipText}>{category}</Text>
                </Pressable>
              ))}
            </ScrollView>

            {filteredEvents.map((event) => {
              const isJoined = event.attendees.includes(profile.id);
              const isFull = event.attendees.length >= event.maxSize;

              return (
                <Pressable key={event.id} style={styles.card} onPress={() => setSelectedEventId(event.id)}>
                  <Text style={styles.cardTitle}>{event.title}</Text>
                  <Text style={styles.cardMeta}>{event.category} • {formatDate(event.startsAt)}</Text>
                  <Text style={styles.cardMeta}>{event.location}</Text>
                  <Text style={styles.cardMeta}>Host: {event.hostName}</Text>
                  <Text style={styles.cardMeta}>Attendees: {event.attendees.length}/{event.maxSize}</Text>
                  <Pressable
                    style={[styles.secondaryButton, (isJoined || isFull) && styles.disabledButton]}
                    onPress={() => handleJoinEvent(event.id)}
                    disabled={isJoined || isFull}>
                    <Text style={styles.secondaryButtonText}>{isJoined ? 'Joined' : isFull ? 'Full' : 'Join event'}</Text>
                  </Pressable>
                </Pressable>
              );
            })}
          </>
        )}

        {section === 'create' && (
          <>
            <TextInput value={newEvent.title} onChangeText={(v) => setNewEvent((c) => ({ ...c, title: v }))} placeholder="Event title*" style={styles.input} />
            <TextInput value={newEvent.location} onChangeText={(v) => setNewEvent((c) => ({ ...c, location: v }))} placeholder="Location*" style={styles.input} />
            <TextInput value={newEvent.date} onChangeText={(v) => setNewEvent((c) => ({ ...c, date: v }))} placeholder="Date (YYYY-MM-DD)*" style={styles.input} />
            <TextInput value={newEvent.time} onChangeText={(v) => setNewEvent((c) => ({ ...c, time: v }))} placeholder="Time (HH:MM, 24h)*" style={styles.input} />
            <TextInput value={newEvent.maxSize} onChangeText={(v) => setNewEvent((c) => ({ ...c, maxSize: v }))} placeholder="Max size" style={styles.input} keyboardType="numeric" />

            <Text style={styles.label}>Category</Text>
            <View style={styles.rowWrap}>
              {(categories.filter((c) => c !== 'All') as EventCategory[]).map((category) => (
                <Pressable key={category} onPress={() => setNewEvent((c) => ({ ...c, category }))} style={[styles.chip, newEvent.category === category && styles.chipSelected]}>
                  <Text style={newEvent.category === category ? styles.chipTextSelected : styles.chipText}>{category}</Text>
                </Pressable>
              ))}
            </View>
            <TextInput
              value={newEvent.description}
              onChangeText={(v) => setNewEvent((c) => ({ ...c, description: v }))}
              placeholder="Description"
              style={[styles.input, styles.textArea]}
              multiline
            />
            <Pressable style={styles.primaryButton} onPress={handleCreateEvent}>
              <Text style={styles.primaryButtonText}>Create event</Text>
            </Pressable>
          </>
        )}

        {section === 'chat' && (
          <>
            <Text style={styles.label}>Conversation event</Text>
            <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.filterScroll}>
              {events.map((event) => (
                <Pressable key={event.id} onPress={() => setSelectedEventId(event.id)} style={[styles.chip, selectedEventId === event.id && styles.chipSelected]}>
                  <Text style={selectedEventId === event.id ? styles.chipTextSelected : styles.chipText}>{event.title}</Text>
                </Pressable>
              ))}
            </ScrollView>

            <FlatList
              data={activeConversation}
              keyExtractor={(item) => item.id}
              renderItem={({ item }) => (
                <View style={styles.messageBubble}>
                  <Text style={styles.messageSender}>{item.sender}</Text>
                  <Text>{item.text}</Text>
                  <Text style={styles.messageTime}>{formatDate(item.sentAt)}</Text>
                </View>
              )}
              ListEmptyComponent={<Text style={styles.cardMeta}>No messages yet.</Text>}
              scrollEnabled={false}
            />

            <TextInput value={newMessage} onChangeText={setNewMessage} placeholder="Type message" style={styles.input} />
            <Pressable style={styles.primaryButton} onPress={handleSendMessage}>
              <Text style={styles.primaryButtonText}>Send message</Text>
            </Pressable>
          </>
        )}

        {section === 'safety' && (
          <>
            <Text style={styles.label}>Target type</Text>
            <View style={styles.rowWrap}>
              {(['event', 'user'] as const).map((t) => (
                <Pressable key={t} onPress={() => setReportTargetType(t)} style={[styles.chip, reportTargetType === t && styles.chipSelected]}>
                  <Text style={reportTargetType === t ? styles.chipTextSelected : styles.chipText}>{t}</Text>
                </Pressable>
              ))}
            </View>

            <Text style={styles.label}>Rating</Text>
            <View style={styles.rowWrap}>
              {[1, 2, 3, 4, 5].map((n) => (
                <Pressable key={n} onPress={() => setReportRating(n as ModerationEntry['rating'])} style={[styles.chip, reportRating === n && styles.chipSelected]}>
                  <Text style={reportRating === n ? styles.chipTextSelected : styles.chipText}>{n}</Text>
                </Pressable>
              ))}
            </View>

            <TextInput
              value={reportReason}
              onChangeText={setReportReason}
              placeholder="Describe the issue"
              style={[styles.input, styles.textArea]}
              multiline
            />
            <Pressable style={styles.primaryButton} onPress={handleReport}>
              <Text style={styles.primaryButtonText}>Submit report</Text>
            </Pressable>

            <Text style={styles.label}>Moderation history</Text>
            {moderation.map((entry) => (
              <View key={entry.id} style={styles.card}>
                <Text style={styles.cardTitle}>{entry.targetType.toUpperCase()} • {entry.targetLabel}</Text>
                <Text style={styles.cardMeta}>Rating: {entry.rating}/5</Text>
                <Text style={styles.cardMeta}>{entry.reportReason}</Text>
                <Text style={styles.cardMeta}>By {entry.submittedBy} on {formatDate(entry.createdAt)}</Text>
              </View>
            ))}
          </>
        )}

        {section === 'profile' && (
          <View style={styles.card}>
            <Text style={styles.cardTitle}>{profile.displayName}</Text>
            <Text style={styles.cardMeta}>{profile.email}</Text>
            <Text style={styles.cardMeta}>{profile.year}</Text>
            <Text style={styles.cardMeta}>Events joined: {events.filter((e) => e.attendees.includes(profile.id)).length}</Text>
            <Text style={styles.cardMeta}>Events hosted: {events.filter((e) => e.hostId === profile.id).length}</Text>
            <Text style={styles.cardMeta}>Reports submitted: {moderation.filter((m) => m.submittedBy === profile.displayName).length}</Text>
          </View>
        )}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: '#f8fafc',
    paddingTop: 54,
    paddingHorizontal: 14,
  },
  header: { fontSize: 24, fontWeight: '700' },
  title: { fontSize: 34, fontWeight: '800', marginBottom: 8 },
  subtitle: { color: '#475569', marginBottom: 16 },
  navRow: { flexDirection: 'row', flexWrap: 'wrap', marginVertical: 10, gap: 8 },
  navButton: { paddingVertical: 6, paddingHorizontal: 10, borderRadius: 20, backgroundColor: '#e2e8f0' },
  navButtonSelected: { backgroundColor: '#1d4ed8' },
  navText: { textTransform: 'capitalize', color: '#1e293b' },
  navTextSelected: { textTransform: 'capitalize', color: 'white', fontWeight: '600' },
  input: {
    borderWidth: 1,
    borderColor: '#cbd5e1',
    backgroundColor: 'white',
    padding: 10,
    borderRadius: 12,
    marginTop: 10,
  },
  textArea: { minHeight: 88, textAlignVertical: 'top' },
  primaryButton: {
    backgroundColor: '#2563eb',
    borderRadius: 12,
    paddingVertical: 12,
    alignItems: 'center',
    marginTop: 12,
  },
  primaryButtonText: { color: 'white', fontWeight: '700' },
  secondaryButton: {
    marginTop: 10,
    backgroundColor: '#0f766e',
    borderRadius: 10,
    alignItems: 'center',
    paddingVertical: 8,
  },
  secondaryButtonText: { color: 'white', fontWeight: '600' },
  disabledButton: { opacity: 0.5 },
  card: {
    backgroundColor: 'white',
    borderRadius: 14,
    padding: 12,
    marginTop: 12,
    borderWidth: 1,
    borderColor: '#e2e8f0',
  },
  cardTitle: { fontWeight: '700', fontSize: 16, color: '#0f172a' },
  cardMeta: { color: '#475569', marginTop: 4 },
  filterScroll: { marginTop: 10, maxHeight: 44 },
  chip: {
    backgroundColor: '#e2e8f0',
    borderRadius: 999,
    paddingHorizontal: 12,
    paddingVertical: 8,
    marginRight: 8,
    marginBottom: 8,
  },
  chipSelected: { backgroundColor: '#1d4ed8' },
  chipText: { color: '#1e293b' },
  chipTextSelected: { color: 'white', fontWeight: '600' },
  rowWrap: { flexDirection: 'row', flexWrap: 'wrap', marginTop: 8 },
  label: { marginTop: 14, fontWeight: '600', color: '#334155' },
  scrollContent: { paddingBottom: 100 },
  messageBubble: {
    backgroundColor: 'white',
    borderRadius: 10,
    padding: 10,
    marginTop: 8,
    borderWidth: 1,
    borderColor: '#e2e8f0',
  },
  messageSender: { fontWeight: '600' },
  messageTime: { color: '#64748b', marginTop: 3, fontSize: 12 },
  syncLine: { marginTop: 6, color: '#0f766e', fontWeight: '600' },
  errorLine: { marginTop: 6, color: '#b91c1c' },
});
