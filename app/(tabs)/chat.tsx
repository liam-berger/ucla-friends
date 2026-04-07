import { useMemo, useState } from 'react';
import { FlatList, Pressable, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';

import { useAppState } from '@/src/state/app-context';

const formatDate = (iso: string) => new Date(iso).toLocaleString();

export default function ChatScreen() {
  const { events, messages, selectedEventId, setSelectedEventId, sendMessage } = useAppState();
  const [newMessage, setNewMessage] = useState('');

  const activeConversation = useMemo(
    () => messages.filter((message) => message.conversationId === selectedEventId),
    [messages, selectedEventId],
  );

  const handleSend = async () => {
    const ok = await sendMessage(newMessage);
    if (ok) setNewMessage('');
  };

  return (
    <ScrollView style={styles.screen} contentContainerStyle={styles.content}>
      <Text style={styles.title}>Event chat</Text>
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
        ListEmptyComponent={<Text style={styles.empty}>No messages yet.</Text>}
        scrollEnabled={false}
      />

      <TextInput value={newMessage} onChangeText={setNewMessage} placeholder="Type message" style={styles.input} />
      <Pressable style={styles.primaryButton} onPress={handleSend}>
        <Text style={styles.primaryButtonText}>Send message</Text>
      </Pressable>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: '#f8fafc' },
  content: { paddingTop: 56, paddingHorizontal: 14, paddingBottom: 40 },
  title: { fontSize: 28, fontWeight: '800', color: '#0f172a' },
  label: { marginTop: 14, fontWeight: '600', color: '#334155' },
  filterScroll: { marginTop: 10, maxHeight: 44 },
  chip: { backgroundColor: '#e2e8f0', borderRadius: 999, paddingHorizontal: 12, paddingVertical: 8, marginRight: 8 },
  chipSelected: { backgroundColor: '#1d4ed8' },
  chipText: { color: '#1e293b' },
  chipTextSelected: { color: 'white', fontWeight: '600' },
  messageBubble: { backgroundColor: 'white', borderRadius: 10, padding: 10, marginTop: 8, borderWidth: 1, borderColor: '#e2e8f0' },
  messageSender: { fontWeight: '600' },
  messageTime: { color: '#64748b', marginTop: 3, fontSize: 12 },
  empty: { color: '#475569', marginTop: 12 },
  input: { borderWidth: 1, borderColor: '#cbd5e1', backgroundColor: 'white', padding: 10, borderRadius: 12, marginTop: 10 },
  primaryButton: { backgroundColor: '#2563eb', borderRadius: 12, paddingVertical: 12, alignItems: 'center', marginTop: 12 },
  primaryButtonText: { color: 'white', fontWeight: '700' },
});
