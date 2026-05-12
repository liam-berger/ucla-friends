import React, { useMemo, useRef } from "react";
import {
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View
} from "react-native";
import { canAccessEventChat } from "../domain/eventState";
import type { AppScreen } from "../navigation/types";
import { palette, radii, shadows } from "../theme/palette";
import type { ChatMessage, EventItem } from "../types";
import BottomNav from "../ui/BottomNav";
import { getEventImageUri } from "../ui/eventVisuals";
import ImageWithFallback from "../components/common/ImageWithFallback";
import { initials } from "../utils/user";
import { useTheme } from "../theme/ThemeContext";

type Props = {
  screen: AppScreen;
  events: EventItem[];
  selectedEventId: string | null;
  messages: ChatMessage[];
  userId: string;
  draft: string;
  replyToMessageId: string | null;
  readMessageCounts: Record<string, number>;
  isSaving: boolean;
  onNavigate: (screen: AppScreen) => void;
  onSelectEvent: (eventId: string) => void;
  onBackToInbox: () => void;
  onViewProfile: (profile: { id: string; displayName: string }) => void;
  onReactToMessage: (messageId: string) => void;
  onReplyToMessage: (messageId: string) => void;
  onCancelReply: () => void;
  onPickImage: () => void;
  onChangeDraft: (value: string) => void;
  onSendMessage: () => void;
};

function getConversationId(eventId: string): string {
  return `event-${eventId}`;
}

export default function MessagesScreen({
  screen,
  events,
  selectedEventId,
  messages,
  userId,
  draft,
  replyToMessageId,
  readMessageCounts,
  isSaving,
  onNavigate,
  onSelectEvent,
  onBackToInbox,
  onViewProfile,
  onReactToMessage,
  onReplyToMessage,
  onCancelReply,
  onPickImage,
  onChangeDraft,
  onSendMessage
}: Props) {
  const { colors } = useTheme();
  const lastTapByMessage = useRef<Record<string, number>>({});
  const conversations = useMemo(() => {
    return events
      .filter((event) => canAccessEventChat(event, userId))
      .map((event) => {
        const conversationMessages = messages.filter(
          (message) => message.conversationId === getConversationId(event.id)
        );
        const lastMessage = conversationMessages[conversationMessages.length - 1];

        return {
          event,
          lastMessage,
          messageCount: conversationMessages.length,
          unreadCount: Math.max(0, conversationMessages.length - (readMessageCounts[event.id] ?? 0))
        };
      });
  }, [events, messages, readMessageCounts, userId]);

  const activeEvent = selectedEventId
    ? conversations.find((conversation) => conversation.event.id === selectedEventId)?.event ?? null
    : null;

  const activeMessages = activeEvent
    ? messages.filter((message) => message.conversationId === getConversationId(activeEvent.id))
    : [];
  const replyTarget = replyToMessageId
    ? activeMessages.find((message) => message.id === replyToMessageId) ?? null
    : null;

  const handleBubblePress = (messageId: string) => {
    const now = Date.now();
    const lastTap = lastTapByMessage.current[messageId] ?? 0;
    lastTapByMessage.current[messageId] = now;

    if (now - lastTap < 320) {
      onReactToMessage(messageId);
    }
  };

  if (!activeEvent) {
    return (
      <>
        <ScrollView style={[styles.inbox, { backgroundColor: colors.background }]} contentContainerStyle={styles.inboxContent}>
          <Text style={[styles.inboxTitle, { color: colors.foreground }]}>Chats</Text>
          <View style={[styles.searchPill, { backgroundColor: colors.cream, borderColor: colors.border }]}>
            <Text style={styles.searchText}>Search event chats</Text>
          </View>

          {conversations.map(({ event, lastMessage, unreadCount }) => (
            <Pressable key={event.id} style={styles.threadRow} onPress={() => onSelectEvent(event.id)}>
              <ImageWithFallback
                uri={getEventImageUri(event)}
                alt={event.title}
                style={styles.threadAvatar}
                fallbackLabel={initials(event.title)}
              />
              <View style={styles.threadBody}>
                <View style={styles.threadTopLine}>
                  <Text numberOfLines={1} style={styles.threadTitle}>{event.title}</Text>
                  <Text style={styles.threadTime}>{lastMessage?.sentAt ?? event.startsAt}</Text>
                </View>
                <Text numberOfLines={1} style={styles.threadPreview}>
                  {lastMessage ? `${lastMessage.sender}: ${lastMessage.text}` : "No messages yet"}
                </Text>
              </View>
              {unreadCount > 0 ? (
                <View style={styles.unreadDot}>
                  <Text style={styles.unreadText}>{unreadCount}</Text>
                </View>
              ) : null}
            </Pressable>
          ))}

          {conversations.length === 0 ? (
            <Text style={styles.emptyText}>Join an event to start its group chat.</Text>
          ) : null}
        </ScrollView>

        <BottomNav screen={screen} onNavigate={onNavigate} />
      </>
    );
  }

  return (
    <>
      <View style={[styles.chatHeader, { backgroundColor: colors.cream, borderColor: colors.border }]}>
        <Pressable style={styles.backButton} onPress={onBackToInbox}>
          <Text style={styles.backButtonText}>{"<"}</Text>
        </Pressable>
        <ImageWithFallback
          uri={getEventImageUri(activeEvent)}
          alt={activeEvent.title}
          style={styles.chatAvatar}
          fallbackLabel={initials(activeEvent.title)}
        />
        <View style={styles.chatHeaderText}>
          <Text numberOfLines={1} style={[styles.chatTitle, { color: colors.foreground }]}>{activeEvent.title}</Text>
          <Text style={styles.chatSubtitle}>
            {activeEvent.attendees.length} going
          </Text>
        </View>
      </View>

      <KeyboardAvoidingView
        style={styles.chatShell}
        behavior={Platform.OS === "ios" ? "padding" : "height"}
        keyboardVerticalOffset={0}
      >
        <ScrollView
          style={[styles.contentArea, { backgroundColor: colors.background }]}
          contentContainerStyle={styles.contentPadding}
          keyboardShouldPersistTaps="handled"
        >
          {activeMessages.map((message) => {
            const mine = userId === message.senderId;
            const replyMessage = message.replyToMessageId
              ? activeMessages.find((item) => item.id === message.replyToMessageId)
              : null;
            const hearts = message.reactions?.heart ?? [];
            return (
              <View key={message.id} style={[styles.chatRow, mine ? styles.chatRowMine : styles.chatRowTheirs]}>
                <Pressable
                  onPress={() => handleBubblePress(message.id)}
                  onLongPress={() => onReplyToMessage(message.id)}
                  style={[
                    styles.chatBubble,
                    mine
                      ? [styles.chatBubbleMine, { backgroundColor: colors.foreground }]
                      : [styles.chatBubbleTheirs, { backgroundColor: colors.cream }]
                  ]}
                >
                  {!mine ? (
                    <Pressable onPress={() => onViewProfile({ id: message.senderId, displayName: message.sender })}>
                      <Text style={styles.chatSender}>{message.sender}</Text>
                    </Pressable>
                  ) : null}
                  {replyMessage ? (
                    <View style={[styles.replyPreview, mine && styles.replyPreviewMine]}>
                      <Text numberOfLines={1} style={[styles.replyPreviewText, mine && styles.replyPreviewTextMine]}>
                        Replying to {replyMessage.sender}: {replyMessage.text}
                      </Text>
                    </View>
                  ) : null}
                  {message.imageUrl ? (
                    <ImageWithFallback uri={message.imageUrl} alt="Chat attachment" style={styles.messageImage} />
                  ) : null}
                  {message.text !== "Photo" || !message.imageUrl ? (
                    <Text style={[styles.chatText, mine && styles.chatTextMine]}>{message.text}</Text>
                  ) : null}
                  <Text style={[styles.chatTime, mine && styles.chatTimeMine]}>{message.sentAt}</Text>
                  {hearts.length > 0 ? (
                    <View style={styles.reactionBadge}>
                      <Text style={styles.reactionText}>heart {hearts.length}</Text>
                    </View>
                  ) : null}
                </Pressable>
              </View>
            );
          })}
        </ScrollView>

        {replyTarget ? (
          <View style={styles.replyBar}>
            <View style={styles.replyBarTextWrap}>
              <Text style={styles.replyBarLabel}>Replying to {replyTarget.sender}</Text>
              <Text numberOfLines={1} style={styles.replyBarText}>{replyTarget.text}</Text>
            </View>
            <Pressable onPress={onCancelReply} style={styles.replyCancel}>
              <Text style={styles.replyCancelText}>x</Text>
            </Pressable>
          </View>
        ) : null}

        <View style={styles.messageInputWrap}>
          <Pressable style={styles.addButton} onPress={onPickImage}>
            <Text style={styles.addButtonText}>+</Text>
          </Pressable>
          <TextInput
            style={styles.messageInput}
            value={draft}
            onChangeText={onChangeDraft}
            placeholder="iMessage"
            placeholderTextColor={palette.muted}
          />
          <Pressable
            disabled={isSaving || !draft.trim()}
            onPress={onSendMessage}
            style={[styles.sendButton, (isSaving || !draft.trim()) && styles.sendButtonDisabled]}
          >
            <Text style={styles.sendButtonText}>↑</Text>
          </Pressable>
        </View>
      </KeyboardAvoidingView>
    </>
  );
}

const styles = StyleSheet.create({
  inbox: {
    flex: 1,
    backgroundColor: palette.background
  },
  inboxContent: {
    paddingHorizontal: 18,
    paddingTop: 2,
    paddingBottom: 124,
    gap: 8
  },
  inboxTitle: {
    color: palette.foreground,
    fontSize: 34,
    fontWeight: "900",
    marginTop: 8
  },
  searchPill: {
    backgroundColor: palette.cream,
    borderRadius: radii.pill,
    paddingHorizontal: 14,
    paddingVertical: 10,
    marginBottom: 6,
    borderWidth: 1,
    borderColor: palette.border
  },
  searchText: {
    color: palette.muted,
    fontSize: 14
  },
  threadRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: "#ECEEF2"
  },
  threadAvatar: {
    width: 52,
    height: 52,
    borderRadius: 26
  },
  threadBody: {
    flex: 1,
    gap: 3
  },
  threadTopLine: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: 8
  },
  threadTitle: {
    flex: 1,
    color: palette.foreground,
    fontSize: 16,
    fontWeight: "800"
  },
  threadTime: {
    color: palette.muted,
    fontSize: 12
  },
  threadPreview: {
    color: palette.muted,
    fontSize: 13
  },
  unreadDot: {
    minWidth: 22,
    height: 22,
    borderRadius: 11,
    backgroundColor: palette.accent,
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: 6
  },
  unreadText: {
    color: "#FFFFFF",
    fontSize: 11,
    fontWeight: "800"
  },
  emptyText: {
    color: palette.muted,
    marginTop: 16,
    textAlign: "center"
  },
  chatHeader: {
    flexDirection: "row",
    alignItems: "center",
    gap: 9,
    paddingHorizontal: 16,
    paddingTop: 4,
    paddingBottom: 9,
    borderBottomWidth: 1,
    borderColor: palette.border,
    backgroundColor: palette.cream
  },
  backButton: {
    width: 30,
    height: 42,
    alignItems: "flex-start",
    justifyContent: "center"
  },
  backButtonText: {
    color: palette.accent,
    fontSize: 36,
    lineHeight: 38,
    fontWeight: "300"
  },
  chatAvatar: {
    width: 42,
    height: 42,
    borderRadius: 21
  },
  chatHeaderText: {
    flex: 1
  },
  chatTitle: {
    color: palette.foreground,
    fontSize: 15,
    fontWeight: "800"
  },
  chatSubtitle: {
    color: palette.muted,
    fontSize: 12
  },
  chatShell: {
    flex: 1
  },
  contentArea: {
    flex: 1,
    backgroundColor: palette.background
  },
  contentPadding: {
    paddingHorizontal: 14,
    paddingVertical: 16,
    gap: 8
  },
  chatRow: {
    flexDirection: "row",
    marginBottom: 6
  },
  chatRowMine: {
    justifyContent: "flex-end"
  },
  chatRowTheirs: {
    justifyContent: "flex-start"
  },
  chatBubble: {
    maxWidth: "82%",
    borderRadius: 18,
    paddingHorizontal: 12,
    paddingVertical: 9,
    position: "relative"
  },
  chatBubbleMine: {
    backgroundColor: palette.foreground,
    borderBottomRightRadius: 5
  },
  chatBubbleTheirs: {
    backgroundColor: palette.cream,
    borderBottomLeftRadius: 5,
    ...shadows.soft
  },
  chatSender: {
    fontSize: 11,
    fontWeight: "800",
    color: palette.accent,
    marginBottom: 3
  },
  chatText: {
    color: palette.foreground,
    lineHeight: 18
  },
  chatTextMine: {
    color: "#FFFFFF"
  },
  chatTime: {
    fontSize: 10,
    color: palette.muted,
    marginTop: 5,
    alignSelf: "flex-end"
  },
  chatTimeMine: {
    color: "rgba(255,255,255,0.75)"
  },
  replyPreview: {
    borderLeftWidth: 3,
    borderLeftColor: palette.accent,
    paddingLeft: 8,
    marginBottom: 6,
    opacity: 0.9
  },
  replyPreviewMine: {
    borderLeftColor: palette.apricot
  },
  replyPreviewText: {
    color: palette.muted,
    fontSize: 11,
    fontWeight: "700"
  },
  replyPreviewTextMine: {
    color: "rgba(255,255,255,0.72)"
  },
  messageImage: {
    width: 190,
    height: 150,
    borderRadius: 14,
    marginBottom: 6
  },
  reactionBadge: {
    position: "absolute",
    right: 8,
    bottom: -15,
    backgroundColor: palette.card,
    borderRadius: radii.pill,
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderWidth: 1,
    borderColor: palette.border
  },
  reactionText: {
    color: palette.foreground,
    fontSize: 10,
    fontWeight: "900"
  },
  replyBar: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    paddingHorizontal: 14,
    paddingVertical: 8,
    backgroundColor: palette.cream,
    borderTopWidth: 1,
    borderColor: palette.border
  },
  replyBarTextWrap: {
    flex: 1
  },
  replyBarLabel: {
    color: palette.accent,
    fontSize: 11,
    fontWeight: "900"
  },
  replyBarText: {
    color: palette.muted,
    fontSize: 12
  },
  replyCancel: {
    width: 30,
    height: 30,
    borderRadius: 15,
    backgroundColor: palette.card,
    alignItems: "center",
    justifyContent: "center"
  },
  replyCancelText: {
    color: palette.foreground,
    fontWeight: "900"
  },
  messageInputWrap: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    paddingHorizontal: 12,
    paddingTop: 8,
    paddingBottom: 14,
    borderTopWidth: 1,
    borderColor: palette.border,
    backgroundColor: palette.cream
  },
  addButton: {
    width: 34,
    height: 34,
    borderRadius: 17,
    borderWidth: 1,
    borderColor: "#C7CBD1",
    alignItems: "center",
    justifyContent: "center"
  },
  addButtonText: {
    color: palette.muted,
    fontSize: 22,
    lineHeight: 24
  },
  messageInput: {
    flex: 1,
    backgroundColor: palette.card,
    borderWidth: 1,
    borderColor: "#C7CBD1",
    borderRadius: 18,
    paddingHorizontal: 14,
    paddingVertical: 8,
    color: palette.foreground
  },
  sendButton: {
    width: 34,
    height: 34,
    borderRadius: 17,
    backgroundColor: palette.foreground,
    alignItems: "center",
    justifyContent: "center"
  },
  sendButtonDisabled: {
    backgroundColor: palette.sand
  },
  sendButtonText: {
    color: "white",
    fontSize: 18,
    fontWeight: "900",
    marginTop: -2
  }
});
