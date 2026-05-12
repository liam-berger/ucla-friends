import React, { useMemo, useState } from "react";
import { FlatList, Pressable, StyleSheet, Text, TextInput, View } from "react-native";
import { ChatMessage, Conversation, EventItem } from "../types";

type Props = {
  userId: string;
  userName: string;
  events: EventItem[];
  messages: ChatMessage[];
  onSendMessage: (conversationId: string, text: string) => void;
};

export default function MessagingPanel({ userId, userName, events, messages, onSendMessage }: Props) {
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [draft, setDraft] = useState("");

  const conversations = useMemo<Conversation[]>(() => {
    const dmPartners = Array.from(
      new Set(
        events
          .flatMap((event) => [event.hostName, ...event.attendees])
          .filter((name) => name !== userName)
      )
    );

    const dmConversations: Conversation[] = dmPartners.map((partner) => ({
      id: `dm-${partner.toLowerCase()}`,
      kind: "dm",
      title: `DM: ${partner}`,
      participants: [userName, partner]
    }));

    const eventConversations: Conversation[] = events
      .filter((event) => event.attendeeIds.includes(userId))
      .map((event) => ({
        id: `event-${event.id}`,
        kind: "event",
        title: `Event: ${event.title}`,
        participants: event.attendees,
        eventId: event.id
      }));

    return [...eventConversations, ...dmConversations];
  }, [events, userId, userName]);

  const hasSelectedConversation = selectedId
    ? conversations.some((conversation) => conversation.id === selectedId)
    : false;
  const activeConversationId = hasSelectedConversation ? selectedId : conversations[0]?.id ?? null;
  const conversationMessages = useMemo(() => {
    if (!activeConversationId) return [];
    return messages.filter((message) => message.conversationId === activeConversationId);
  }, [activeConversationId, messages]);

  return (
    <View style={styles.card}>
      <Text style={styles.title}>Inbox</Text>
      <Text style={styles.subtitle}>Direct Messages + Event Group Chats</Text>

      <View style={styles.row}>
        {conversations.map((conversation) => (
          <Pressable
            key={conversation.id}
            onPress={() => setSelectedId(conversation.id)}
            style={[styles.pill, activeConversationId === conversation.id && styles.pillActive]}
          >
            <Text style={[styles.pillText, activeConversationId === conversation.id && styles.pillTextActive]}>
              {conversation.title}
            </Text>
          </Pressable>
        ))}
      </View>

      <FlatList
        data={conversationMessages}
        keyExtractor={(item) => item.id}
        style={styles.messageList}
        contentContainerStyle={styles.messageListContent}
        renderItem={({ item }) => {
          const isMine = item.sender === userName;
          return (
            <View style={[styles.messageBubble, isMine ? styles.myBubble : styles.theirBubble]}>
              <Text style={styles.messageSender}>{item.sender}</Text>
              <Text style={styles.messageText}>{item.text}</Text>
              <Text style={styles.messageTime}>{item.sentAt}</Text>
            </View>
          );
        }}
        ListEmptyComponent={<Text style={styles.empty}>No messages yet in this conversation.</Text>}
      />

      <View style={styles.composeRow}>
        <TextInput
          value={draft}
          onChangeText={setDraft}
          placeholder="Type a message"
          style={styles.input}
          placeholderTextColor="#6B7280"
        />
        <Pressable
          onPress={() => {
            if (!activeConversationId || !draft.trim()) return;
            onSendMessage(activeConversationId, draft.trim());
            setDraft("");
          }}
          style={[styles.sendButton, (!activeConversationId || !draft.trim()) && styles.disabled]}
        >
          <Text style={styles.sendText}>Send</Text>
        </Pressable>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: "#FFFFFF",
    borderWidth: 1,
    borderColor: "#E5E7EB",
    borderRadius: 14,
    padding: 12,
    gap: 8,
    minHeight: 360
  },
  title: {
    fontSize: 18,
    fontWeight: "700",
    color: "#0F172A"
  },
  subtitle: {
    color: "#4B5563",
    fontSize: 13
  },
  row: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 6
  },
  pill: {
    borderWidth: 1,
    borderColor: "#D1D5DB",
    borderRadius: 999,
    paddingHorizontal: 10,
    paddingVertical: 6
  },
  pillActive: {
    backgroundColor: "#0B4F6C",
    borderColor: "#0B4F6C"
  },
  pillText: {
    color: "#1F2937",
    fontSize: 12
  },
  pillTextActive: {
    color: "#FFFFFF"
  },
  messageList: {
    maxHeight: 220
  },
  messageListContent: {
    gap: 8,
    paddingVertical: 4
  },
  messageBubble: {
    padding: 10,
    borderRadius: 10,
    maxWidth: "88%"
  },
  myBubble: {
    alignSelf: "flex-end",
    backgroundColor: "#DBEAFE"
  },
  theirBubble: {
    alignSelf: "flex-start",
    backgroundColor: "#F3F4F6"
  },
  messageSender: {
    fontSize: 12,
    color: "#374151",
    fontWeight: "700"
  },
  messageText: {
    color: "#111827"
  },
  messageTime: {
    fontSize: 11,
    color: "#6B7280",
    marginTop: 4
  },
  empty: {
    color: "#6B7280",
    marginTop: 8
  },
  composeRow: {
    flexDirection: "row",
    gap: 8,
    alignItems: "center"
  },
  input: {
    flex: 1,
    borderWidth: 1,
    borderColor: "#D1D5DB",
    borderRadius: 10,
    paddingHorizontal: 10,
    paddingVertical: 8,
    color: "#111827"
  },
  sendButton: {
    backgroundColor: "#1F7A8C",
    borderRadius: 10,
    paddingHorizontal: 14,
    paddingVertical: 10
  },
  sendText: {
    color: "#FFFFFF",
    fontWeight: "700"
  },
  disabled: {
    opacity: 0.4
  }
});
