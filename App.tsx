import React, { useEffect, useMemo, useRef, useState } from "react";
import * as ImagePicker from "expo-image-picker";
import { Alert, SafeAreaView, StatusBar, StyleSheet, Text } from "react-native";
import AsyncStorage from "@react-native-async-storage/async-storage";

const REMEMBER_ME_KEY = "@bp/remember-me";
import { seedEvents, seedMessages } from "./src/data/seed";
import { canAccessEventChat, dedupeEventAttendees } from "./src/domain/eventState";
import { DEFAULT_PROFILE_RATING, buildDefaultProfile } from "./src/domain/profile";
import {
  buildStartsAt,
  canJoinEvent,
  validateCommunityText,
  validateEventDraft,
  validateMessageText,
  validateUclaEmail
} from "./src/domain/validation";
import type { AppScreen } from "./src/navigation/types";
import AuthLoadingScreen from "./src/screens/AuthLoadingScreen";
import CreateEventScreen from "./src/screens/CreateEventScreen";
import EventDetailScreen from "./src/screens/EventDetailScreen";
import ExploreScreen from "./src/screens/ExploreScreen";
import FeedScreen from "./src/screens/FeedScreen";
import MessagesScreen from "./src/screens/MessagesScreen";
import ModerationQueueScreen from "./src/screens/ModerationQueueScreen";
import OnboardingScreen from "./src/screens/OnboardingScreen";
import PrivacyScreen from "./src/screens/PrivacyScreen";
import ProfileScreen from "./src/screens/ProfileScreen";
import ReportScreen from "./src/screens/ReportScreen";
import SupportScreen from "./src/screens/SupportScreen";
import { validateReportInput } from "./src/domain/moderation";
import { darkPalette, palette } from "./src/theme/palette";
import { ThemeProvider, type ThemeMode } from "./src/theme/ThemeContext";
import {
  getCurrentSession,
  normalizeAuthErrorMessage,
  onAuthStateChange,
  resendConfirmationEmail,
  sendPasswordResetEmail,
  signInWithEmail,
  signOut,
  signUpWithEmail
} from "./src/lib/auth";
import {
  createEvent,
  createMessage,
  createModerationEntry,
  blockUser,
  deleteAccount,
  deleteEvent,
  isBackendConfigured,
  loadBlockedUserIds,
  loadEvents,
  loadMessages,
  loadModerationEntries,
  loadProfile,
  loadSavedEventIds,
  removeSavedEventForUser,
  saveEventForUser,
  setBackendAccessToken,
  triggerPushNotification,
  updateEvent,
  updateEventAttendees,
  updateMessage,
  upsertPushToken,
  upsertProfile
} from "./src/lib/backend";
import { subscribeToBackendChanges } from "./src/lib/realtime";
import { uploadImageFromUri } from "./src/lib/storage";
import { getLocalJson, setLocalJson } from "./src/lib/localStore";
import { trackBetaEvent } from "./src/lib/analytics";
import {
  listenForNotificationRoutes,
  registerForBetaPushNotifications,
  setNotificationBadgeCount,
  type NotificationRegistrationResult
} from "./src/lib/notifications";
import type { ChatMessage, EventCategory, EventItem, ModerationEntry, ReportReason, UserProfile } from "./src/types";

type BackendMode = "loading" | "live" | "supabase" | "local";
type AuthStatus = "loading" | "signedOut" | "signedIn";
const THEME_STORAGE_KEY = "friends-ucla-theme-mode";
const getReadCountsStorageKey = (userId: string) => `friends-ucla-read-counts:${userId}`;
const getSavedEventsStorageKey = (userId: string) => `friends-ucla-saved-events:${userId}`;
const getBlockedUsersStorageKey = (userId: string) => `friends-ucla-blocked-users:${userId}`;

type NotificationStatus = NotificationRegistrationResult["status"] | "idle";

export default function App() {
  const [screen, setScreen] = useState<AppScreen>("onboarding");
  const [selectedEventId, setSelectedEventId] = useState<string>(seedEvents[0]?.id ?? "");
  const [chatEventId, setChatEventId] = useState<string | null>(null);
  const [viewedProfile, setViewedProfile] = useState<UserProfile | null>(null);
  const [profileBackScreen, setProfileBackScreen] = useState<AppScreen>("feed");
  const [reportTarget, setReportTarget] = useState<Pick<ModerationEntry, "targetType" | "targetId" | "targetLabel"> | null>(null);
  const [reportBackScreen, setReportBackScreen] = useState<AppScreen>("feed");

  const [user, setUser] = useState<UserProfile | null>(null);
  const [events, setEvents] = useState<EventItem[]>(seedEvents);
  const [messages, setMessages] = useState<ChatMessage[]>(seedMessages);
  const [moderationHistory, setModerationHistory] = useState<ModerationEntry[]>([]);
  const [backendMode, setBackendMode] = useState<BackendMode>("loading");
  const [authStatus, setAuthStatus] = useState<AuthStatus>("loading");

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [rememberMe, setRememberMe] = useState(true);
  const [filter, setFilter] = useState<"All" | "Happening Now" | EventCategory>("All");
  const [createTitle, setCreateTitle] = useState("");
  const [createLocation, setCreateLocation] = useState("");
  const [createDate, setCreateDate] = useState("");
  const [createTime, setCreateTime] = useState("");
  const [createDescription, setCreateDescription] = useState("");
  const [createImageUri, setCreateImageUri] = useState("");
  const [createGroupSize, setCreateGroupSize] = useState(6);
  const [createCategory, setCreateCategory] = useState<EventCategory>("Food");
  const [editingEventId, setEditingEventId] = useState<string | null>(null);
  const [messageDraft, setMessageDraft] = useState("");
  const [exploreQuery, setExploreQuery] = useState("");
  const [profileDisplayName, setProfileDisplayName] = useState("");
  const [profileYear, setProfileYear] = useState("");
  const [profileAbout, setProfileAbout] = useState("");
  const [replyToMessageId, setReplyToMessageId] = useState<string | null>(null);
  const [reportReason, setReportReason] = useState<ReportReason | null>(null);
  const [reportNotes, setReportNotes] = useState("");
  const [syncError, setSyncError] = useState<string | null>(null);
  const [authNotice, setAuthNotice] = useState<string | null>(null);
  const [isSaving, setIsSaving] = useState(false);
  const [themeMode, setThemeMode] = useState<ThemeMode>("light");
  const [readMessageCounts, setReadMessageCounts] = useState<Record<string, number>>({});
  const [readCountsHydratedFor, setReadCountsHydratedFor] = useState<string | null>(null);
  const [savedEventIds, setSavedEventIds] = useState<string[]>([]);
  const [savedEventsHydratedFor, setSavedEventsHydratedFor] = useState<string | null>(null);
  const [blockedUserIds, setBlockedUserIds] = useState<string[]>([]);
  const [blockedUsersHydratedFor, setBlockedUsersHydratedFor] = useState<string | null>(null);
  const [notificationStatus, setNotificationStatus] = useState<NotificationStatus>("idle");
  const [notificationMessage, setNotificationMessage] = useState("Notifications are optional for beta testers.");
  const selectedEventIdRef = useRef(selectedEventId);
  const previousMessageCountRef = useRef(seedMessages.length);
  const themeColors = themeMode === "dark" ? darkPalette : palette;
  const activeScreen = user && screen === "onboarding" ? "feed" : screen;
  const visibleEvents = useMemo(() => {
    return events.filter((event) => !blockedUserIds.includes(event.hostId));
  }, [blockedUserIds, events]);

  const visibleMessages = useMemo(() => {
    return messages.filter((message) => !blockedUserIds.includes(message.senderId));
  }, [blockedUserIds, messages]);

  const toggleTheme = () => {
    setThemeMode((current) => {
      const nextMode = current === "dark" ? "light" : "dark";
      void setLocalJson(THEME_STORAGE_KEY, nextMode);
      return nextMode;
    });
  };

  useEffect(() => {
    selectedEventIdRef.current = selectedEventId;
  }, [selectedEventId]);

  const safeTrack = (
    eventName: Parameters<typeof trackBetaEvent>[0]["eventName"],
    targetId?: string,
    properties?: Parameters<typeof trackBetaEvent>[0]["properties"]
  ) => {
    trackBetaEvent({
      userId: user?.id,
      eventName,
      screen: activeScreen,
      targetId,
      properties
    });
  };

  const notifyBetaEvent = (type: "message" | "event_join" | "event_update", eventId: string, messageId?: string) => {
    if (!isBackendConfigured()) return;

    void triggerPushNotification({ type, eventId, messageId }).catch(() => {
      // Push delivery should never block the foreground action that triggered it.
    });
  };

  useEffect(() => {
    return listenForNotificationRoutes((route) => {
      setSelectedEventId(route.eventId);

      if (route.screen === "messages") {
        setChatEventId(route.eventId);
        setScreen("messages");
        return;
      }

      setChatEventId(null);
      setScreen("eventDetail");
    });
  }, []);

  // "Remember me" off → sign out any restored session at next app launch
  useEffect(() => {
    let cancelled = false;
    void (async () => {
      const stored = await AsyncStorage.getItem(REMEMBER_ME_KEY);
      if (cancelled) return;
      if (stored === "false") {
        await signOut();
        await AsyncStorage.removeItem(REMEMBER_ME_KEY);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, []);

  useEffect(() => {
    let active = true;

    void getLocalJson<ThemeMode>(THEME_STORAGE_KEY, "light").then((storedMode) => {
      if (!active) return;
      if (storedMode === "dark" || storedMode === "light") {
        setThemeMode(storedMode);
      }
    });

    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    const currentUserId = user?.id;

    if (!currentUserId) {
      setReadMessageCounts({});
      setReadCountsHydratedFor(null);
      return;
    }

    let active = true;
    setReadMessageCounts({});
    setReadCountsHydratedFor(null);

    void getLocalJson<Record<string, number>>(getReadCountsStorageKey(currentUserId), {}).then((storedCounts) => {
      if (!active) return;
      setReadMessageCounts(storedCounts);
      setReadCountsHydratedFor(currentUserId);
    });

    return () => {
      active = false;
    };
  }, [user?.id]);

  useEffect(() => {
    const currentUserId = user?.id;
    if (!currentUserId || readCountsHydratedFor !== currentUserId) return;

    void setLocalJson(getReadCountsStorageKey(currentUserId), readMessageCounts);
  }, [readMessageCounts, readCountsHydratedFor, user?.id]);

  useEffect(() => {
    const currentUserId = user?.id;

    if (!currentUserId) {
      setSavedEventIds([]);
      setSavedEventsHydratedFor(null);
      setNotificationStatus("idle");
      setNotificationMessage("Notifications are optional for beta testers.");
      return;
    }

    let active = true;
    setSavedEventIds([]);
    setSavedEventsHydratedFor(null);

    const hydrateSavedEvents = async () => {
      const localSavedEventIds = await getLocalJson<string[]>(getSavedEventsStorageKey(currentUserId), []);
      if (!active) return;
      setSavedEventIds(localSavedEventIds);

      if (!isBackendConfigured()) {
        setSavedEventsHydratedFor(currentUserId);
        return;
      }

      try {
        const backendSavedEventIds = await loadSavedEventIds(currentUserId);
        if (!active) return;
        setSavedEventIds(backendSavedEventIds);
        await setLocalJson(getSavedEventsStorageKey(currentUserId), backendSavedEventIds);
      } catch {
        // Keep local saved events if the beta table has not been migrated yet.
      } finally {
        if (active) {
          setSavedEventsHydratedFor(currentUserId);
        }
      }
    };

    void hydrateSavedEvents();

    return () => {
      active = false;
    };
  }, [user?.id]);

  useEffect(() => {
    const currentUserId = user?.id;

    if (!currentUserId) {
      setBlockedUserIds([]);
      setBlockedUsersHydratedFor(null);
      return;
    }

    let active = true;
    setBlockedUserIds([]);
    setBlockedUsersHydratedFor(null);

    const hydrateBlockedUsers = async () => {
      const localBlockedUserIds = await getLocalJson<string[]>(getBlockedUsersStorageKey(currentUserId), []);
      if (!active) return;
      setBlockedUserIds(localBlockedUserIds);

      if (!isBackendConfigured()) {
        setBlockedUsersHydratedFor(currentUserId);
        return;
      }

      try {
        const backendBlockedUserIds = await loadBlockedUserIds(currentUserId);
        if (!active) return;
        setBlockedUserIds(backendBlockedUserIds);
        await setLocalJson(getBlockedUsersStorageKey(currentUserId), backendBlockedUserIds);
      } catch {
        // Keep local blocks if the App Store safety migration has not been applied yet.
      } finally {
        if (active) {
          setBlockedUsersHydratedFor(currentUserId);
        }
      }
    };

    void hydrateBlockedUsers();

    return () => {
      active = false;
    };
  }, [user?.id]);

  useEffect(() => {
    const currentUserId = user?.id;
    if (!currentUserId || savedEventsHydratedFor !== currentUserId) return;

    void setLocalJson(getSavedEventsStorageKey(currentUserId), savedEventIds);
  }, [savedEventIds, savedEventsHydratedFor, user?.id]);

  useEffect(() => {
    const currentUserId = user?.id;
    if (!currentUserId || blockedUsersHydratedFor !== currentUserId) return;

    void setLocalJson(getBlockedUsersStorageKey(currentUserId), blockedUserIds);
  }, [blockedUserIds, blockedUsersHydratedFor, user?.id]);

  useEffect(() => {
    if (!user) return;

    safeTrack("app_open", undefined, { backendConfigured: isBackendConfigured() });
  }, [user?.id]);

  useEffect(() => {
    if (!user) {
      setNotificationBadgeCount(0);
      return;
    }

    const unreadCount = visibleEvents.reduce((total, event) => {
      const messageCount = visibleMessages.filter((message) => message.conversationId === `event-${event.id}`).length;
      return total + Math.max(0, messageCount - (readMessageCounts[event.id] ?? 0));
    }, 0);

    setNotificationBadgeCount(unreadCount);
  }, [readMessageCounts, user, visibleEvents, visibleMessages]);

  useEffect(() => {
    if (!user) {
      previousMessageCountRef.current = messages.length;
      return;
    }

    if (visibleMessages.length > previousMessageCountRef.current) {
      const latestMessage = visibleMessages[visibleMessages.length - 1];
      const event = latestMessage
        ? visibleEvents.find((item) => latestMessage.conversationId === `event-${item.id}`)
        : null;

      if (latestMessage && latestMessage.senderId !== user.id && screen !== "messages") {
        setAuthNotice(`New message in ${event?.title ?? "chat"} from ${latestMessage.sender}.`);
      }
    }

    previousMessageCountRef.current = visibleMessages.length;
  }, [screen, user, visibleEvents, visibleMessages]);

  useEffect(() => {
    if (!user) return;

    setProfileDisplayName(user.displayName);
    setProfileYear(user.year);
    setProfileAbout(user.about);
  }, [user?.id]);

  const resetCreateDraft = () => {
    setCreateTitle("");
    setCreateLocation("");
    setCreateDate("");
    setCreateTime("");
    setCreateDescription("");
    setCreateImageUri("");
    setCreateGroupSize(6);
    setCreateCategory("Food");
    setEditingEventId(null);
  };

  const isCreateDraftDirty = (): boolean => {
    if (editingEventId) {
      const existingEvent = events.find((event) => event.id === editingEventId);
      if (!existingEvent) return true;
      const startsAtDraft = parseStartsAtForDraft(existingEvent.startsAt);

      return (
        createTitle !== existingEvent.title ||
        createLocation !== existingEvent.location ||
        createDate !== startsAtDraft.date ||
        createTime !== startsAtDraft.time ||
        createDescription !== existingEvent.description ||
        createImageUri !== (existingEvent.imageUrl ?? "") ||
        createGroupSize !== existingEvent.maxSize ||
        createCategory !== existingEvent.category
      );
    }

    return Boolean(
      createTitle.trim() ||
      createLocation.trim() ||
      createDate.trim() ||
      createTime.trim() ||
      createDescription.trim() ||
      createImageUri.trim() ||
      createGroupSize !== 6 ||
      createCategory !== "Food"
    );
  };

  const closeCreateScreen = () => {
    const backScreen = editingEventId ? "eventDetail" : "feed";
    resetCreateDraft();
    setScreen(backScreen);
  };

  const confirmCloseCreateScreen = () => {
    if (!isCreateDraftDirty()) {
      closeCreateScreen();
      return;
    }

    Alert.alert(
      "Discard event changes?",
      "You have unsaved changes in this event draft.",
      [
        { text: "Keep Editing", style: "cancel" },
        { text: "Discard", style: "destructive", onPress: closeCreateScreen }
      ]
    );
  };

  const parseStartsAtForDraft = (startsAt: string) => {
    const trimmedStartsAt = startsAt.trim();
    const match = trimmedStartsAt.match(/^(.*?)(\d{1,2}(?::\d{2})?\s*(?:AM|PM))$/i);

    if (!match) {
      return { date: trimmedStartsAt, time: "" };
    }

    return {
      date: match[1].trim(),
      time: match[2].trim()
    };
  };

  const resolvePersistedImageUri = async (
    bucket: "profile-images" | "event-images" | "message-images",
    ownerId: string,
    uri: string
  ): Promise<string | undefined> => {
    const trimmedUri = uri.trim();
    if (!trimmedUri) return undefined;
    if (!isBackendConfigured() || /^https?:\/\//i.test(trimmedUri)) return trimmedUri;

    return uploadImageFromUri(bucket, ownerId, trimmedUri);
  };

  const loadEventsIntoState = async () => {
    const nextEvents = await loadEvents();
    const currentSelectedEventId = selectedEventIdRef.current;

    setEvents(nextEvents);

    if (nextEvents.length === 0) {
      if (currentSelectedEventId) {
        setSelectedEventId("");
      }
      return;
    }

    if (!nextEvents.some((event) => event.id === currentSelectedEventId)) {
      setSelectedEventId(nextEvents[0].id);
    }
  };

  const loadMessagesIntoState = async () => {
    const nextMessages = await loadMessages();
    setMessages(nextMessages);
  };

  const loadModerationHistoryIntoState = async () => {
    const nextModerationHistory = await loadModerationEntries();
    setModerationHistory(nextModerationHistory);
  };

  const refreshFromBackend = async (): Promise<{ connected: boolean; hadFailure: boolean }> => {
    if (!isBackendConfigured()) {
      return { connected: false, hadFailure: true };
    }

    let connected = false;
    let hadFailure = false;
    const [eventsResult, messagesResult, moderationResult] = await Promise.allSettled([
      loadEventsIntoState(),
      loadMessagesIntoState(),
      loadModerationHistoryIntoState()
    ]);

    if (eventsResult.status === "fulfilled") {
      connected = true;
    } else {
      hadFailure = true;
      setSyncError(eventsResult.reason instanceof Error ? eventsResult.reason.message : "Event sync failed");
    }

    if (messagesResult.status === "fulfilled") {
      connected = true;
    } else {
      hadFailure = true;
      setSyncError(messagesResult.reason instanceof Error ? messagesResult.reason.message : "Message sync failed");
    }

    if (moderationResult.status === "fulfilled") {
      connected = true;
    } else {
      hadFailure = true;
      setSyncError(
        moderationResult.reason instanceof Error
          ? moderationResult.reason.message
          : "Moderation sync failed"
      );
    }

    return { connected, hadFailure };
  };

  const applySignedOutState = () => {
    setBackendAccessToken(null);
    setUser(null);
    setAuthStatus("signedOut");
    setScreen("onboarding");
    setPassword("");
  };

  const hydrateAuthenticatedUser = async (userId: string, emailAddress?: string | null) => {
    const fallbackProfile = buildDefaultProfile(userId, emailAddress ?? "bruin@g.ucla.edu");

    setAuthStatus("loading");

    try {
      const existingProfile = await loadProfile(userId);
      const nextProfile = existingProfile ?? fallbackProfile;

      if (!existingProfile) {
        await upsertProfile(nextProfile);
      }

      setUser(nextProfile);
      setScreen((current) => (current === "onboarding" ? "feed" : current));
      setAuthNotice(null);
      trackBetaEvent({
        userId,
        eventName: "sign_in",
        screen: "onboarding",
        properties: { restoredSession: false }
      });

      const refreshResult = await refreshFromBackend();
      setBackendMode(refreshResult.connected ? "supabase" : "local");

      if (refreshResult.connected && !refreshResult.hadFailure) {
        setSyncError(null);
      }
    } catch (error) {
      setUser(fallbackProfile);
      setScreen((current) => (current === "onboarding" ? "feed" : current));
      setBackendMode("local");
      setSyncError(error instanceof Error ? error.message : "Could not load your profile.");
    } finally {
      setAuthStatus("signedIn");
    }
  };

  useEffect(() => {
    let active = true;

    if (!isBackendConfigured()) {
      setBackendMode("local");
      setAuthStatus("signedOut");
      setSyncError("Supabase env missing. Add your project URL and anon key to continue.");
      return;
    }

    const hydrateSession = async () => {
      try {
        const { data, error } = await getCurrentSession();
        if (!active) return;
        if (error) throw error;

        if (!data.session?.user) {
          applySignedOutState();
          return;
        }

        setBackendAccessToken(data.session.access_token);
        await hydrateAuthenticatedUser(data.session.user.id, data.session.user.email);
      } catch (error) {
        if (!active) return;
        applySignedOutState();
        setBackendMode("local");
        setSyncError(normalizeAuthErrorMessage(error));
      }
    };

    void hydrateSession();

    const { data: authListener } = onAuthStateChange((event, session) => {
      if (!active) return;

      setBackendAccessToken(session?.access_token ?? null);

      if (event === "INITIAL_SESSION" || event === "TOKEN_REFRESHED") {
        return;
      }

      if (!session?.user) {
        applySignedOutState();
        return;
      }

      void hydrateAuthenticatedUser(session.user.id, session.user.email);
    });

    return () => {
      active = false;
      authListener.subscription.unsubscribe();
    };
  }, []);

  useEffect(() => {
    if (!user || authStatus !== "signedIn" || !isBackendConfigured()) {
      return;
    }

    let active = true;

    const refreshEventsFromRealtime = async () => {
      try {
        await loadEventsIntoState();
      } catch (error) {
        if (!active) return;
        setBackendMode("supabase");
        setSyncError(error instanceof Error ? error.message : "Realtime event sync failed");
      }
    };

    const refreshMessagesFromRealtime = async () => {
      try {
        await loadMessagesIntoState();
      } catch (error) {
        if (!active) return;
        setBackendMode("supabase");
        setSyncError(error instanceof Error ? error.message : "Realtime message sync failed");
      }
    };

    const refreshModerationFromRealtime = async () => {
      try {
        await loadModerationHistoryIntoState();
      } catch (error) {
        if (!active) return;
        setBackendMode("supabase");
        setSyncError(error instanceof Error ? error.message : "Realtime moderation sync failed");
      }
    };

    const unsubscribe = subscribeToBackendChanges({
      onEventsChange: refreshEventsFromRealtime,
      onMessagesChange: refreshMessagesFromRealtime,
      onModerationEntriesChange: refreshModerationFromRealtime,
      onStatusChange: (status) => {
        if (!active) return;

        if (status === "SUBSCRIBED") {
          setBackendMode("live");
          return;
        }

        if (status === "CHANNEL_ERROR" || status === "TIMED_OUT") {
          setBackendMode("supabase");
          setSyncError("Realtime sync paused. New activity will appear after the next successful refresh.");
          return;
        }

        if (status === "CLOSED") {
          setBackendMode((current) => (current === "local" ? current : "supabase"));
        }
      }
    });

    return () => {
      active = false;
      unsubscribe();
    };
  }, [authStatus, user]);

  const selectedEvent = useMemo(() => {
    return visibleEvents.find((event) => event.id === selectedEventId) ?? visibleEvents[0] ?? null;
  }, [selectedEventId, visibleEvents]);

  const filteredEvents = useMemo(() => {
    if (filter === "All") return visibleEvents;
    if (filter === "Happening Now") return visibleEvents.slice(0, 1);
    return visibleEvents.filter((event) => event.category === filter);
  }, [filter, visibleEvents]);

  const exploreEvents = useMemo(() => {
    const query = exploreQuery.trim().toLowerCase();
    if (!query) return visibleEvents;

    return visibleEvents.filter((event) => {
      return (
        event.title.toLowerCase().includes(query) ||
        event.location.toLowerCase().includes(query) ||
        event.category.toLowerCase().includes(query) ||
        event.description.toLowerCase().includes(query)
      );
    });
  }, [exploreQuery, visibleEvents]);

  const activeChatEvent = useMemo(() => {
    if (!chatEventId) return null;
    return visibleEvents.find((event) => event.id === chatEventId) ?? null;
  }, [chatEventId, visibleEvents]);

  useEffect(() => {
    if (!activeChatEvent) return;

    const activeMessageCount = visibleMessages.filter(
      (message) => message.conversationId === `event-${activeChatEvent.id}`
    ).length;
    setReadMessageCounts((current) => ({
      ...current,
      [activeChatEvent.id]: activeMessageCount
    }));
  }, [activeChatEvent, visibleMessages]);

  const canOpenSelectedEventChat = Boolean(
    user && selectedEvent && canAccessEventChat(selectedEvent, user.id)
  );

  const backendBadge =
    backendMode === "loading"
      ? "Sync: checking"
      : backendMode === "live"
        ? "Sync: live"
        : backendMode === "supabase"
          ? "Sync: connected"
        : isBackendConfigured()
          ? "Sync: offline fallback"
          : "Sync: missing env";

  const syncWarningText = isBackendConfigured()
    ? "Backend connection failed. App is using local fallback."
    : "Supabase env missing. Restart Expo after fixing .env.";

  const buildProfileFromEventMember = (id: string, displayName: string): UserProfile => ({
    id,
    displayName,
    year: "UCLA Student",
    pfpUrl: "",
    about: "UCLA student looking for low-pressure plans and new campus friends.",
    rating: DEFAULT_PROFILE_RATING
  });

  const pickImageUri = async (): Promise<string | null> => {
    const permission = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (!permission.granted) {
      setSyncError("Allow photo library access to choose a picture.");
      return null;
    }

    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ["images"],
      allowsEditing: true,
      aspect: [4, 3],
      quality: 0.8
    });

    if (result.canceled) return null;
    return result.assets[0]?.uri ?? null;
  };

  const handlePickEventImage = async () => {
    const imageUri = await pickImageUri();
    if (imageUri) {
      setCreateImageUri(imageUri);
    }
  };

  const handlePickProfileImage = async () => {
    if (!user) return;

    const imageUri = await pickImageUri();
    if (!imageUri) return;

    try {
      setIsSaving(true);
      const persistedImageUri = await resolvePersistedImageUri("profile-images", user.id, imageUri);
      const nextUser = { ...user, pfpUrl: persistedImageUri ?? imageUri };

      setUser(nextUser);
      setViewedProfile((current) => (current?.id === user.id ? nextUser : current));

      if (!isBackendConfigured()) {
        setAuthNotice("Profile photo updated locally.");
        setSyncError(null);
        return;
      }

      await upsertProfile(nextUser);
      setAuthNotice("Profile photo updated.");
      setSyncError(null);
    } catch (error) {
      setSyncError(error instanceof Error ? error.message : "Profile photo sync failed");
    } finally {
      setIsSaving(false);
    }
  };

  const openProfile = (profile: UserProfile, backScreen: AppScreen) => {
    if (blockedUserIds.includes(profile.id)) {
      setAuthNotice("This profile is blocked.");
      return;
    }

    setViewedProfile(profile);
    setProfileBackScreen(backScreen);
    setScreen("profile");

    if (!isBackendConfigured()) return;

    void loadProfile(profile.id)
      .then((loadedProfile) => {
        if (loadedProfile) {
          setViewedProfile((current) => (current?.id === profile.id ? loadedProfile : current));
        }
      })
      .catch(() => {
        // Keep the lightweight profile assembled from event membership if lookup fails.
      });
  };

  const openEventDetail = (eventId: string, source: string) => {
    const event = events.find((item) => item.id === eventId);
    setSelectedEventId(eventId);
    setScreen("eventDetail");
    safeTrack("event_view", eventId, {
      source,
      category: event?.category ?? null
    });
  };

  const handleToggleSavedEvent = async (eventId: string) => {
    if (!user) return;

    const event = events.find((item) => item.id === eventId);
    const isSaved = savedEventIds.includes(eventId);
    const nextSavedEventIds = isSaved
      ? savedEventIds.filter((id) => id !== eventId)
      : [eventId, ...savedEventIds];

    setSavedEventIds(nextSavedEventIds);
    setAuthNotice(isSaved ? "Event removed from Saved." : "Event saved.");
    setSyncError(null);
    safeTrack("event_save", eventId, {
      saved: !isSaved,
      category: event?.category ?? null
    });

    if (!isBackendConfigured()) return;

    try {
      if (isSaved) {
        await removeSavedEventForUser(user.id, eventId);
      } else {
        await saveEventForUser(user.id, eventId);
      }
    } catch (error) {
      setSavedEventIds(savedEventIds);
      setSyncError(error instanceof Error ? error.message : "Saved event sync failed");
    }
  };

  const handleEnableNotifications = async () => {
    if (!user) return;

    setIsSaving(true);
    setSyncError(null);

    try {
      const registration = await registerForBetaPushNotifications();
      setNotificationStatus(registration.status);
      setNotificationMessage(registration.message);
      safeTrack("notification_opt_in", undefined, {
        status: registration.status,
        platform: registration.platform
      });

      if (registration.status !== "registered" || !registration.token) {
        return;
      }

      if (!isBackendConfigured()) {
        setAuthNotice("Notifications are enabled locally. Run the Supabase Phase 5 SQL before beta testing.");
        return;
      }

      await upsertPushToken({
        userId: user.id,
        expoPushToken: registration.token,
        platform: registration.platform,
        deviceName: registration.deviceName,
        enabled: true
      });

      setAuthNotice("Notifications enabled for this device.");
    } catch (error) {
      setNotificationStatus("error");
      setNotificationMessage(error instanceof Error ? error.message : "Could not enable notifications.");
    } finally {
      setIsSaving(false);
    }
  };

  const handleSignIn = async () => {
    const emailError = validateUclaEmail(email);
    if (emailError || !password.trim()) {
      setSyncError(emailError ?? "Enter your password to sign in.");
      return;
    }

    try {
      setIsSaving(true);
      setSyncError(null);
      setAuthNotice(null);

      const { error } = await signInWithEmail(email, password);
      if (error) throw error;

      await AsyncStorage.setItem(REMEMBER_ME_KEY, rememberMe ? "true" : "false");
    } catch (error) {
      setSyncError(normalizeAuthErrorMessage(error));
    } finally {
      setIsSaving(false);
    }
  };

  const handleCreateAccount = async () => {
    const emailError = validateUclaEmail(email);
    if (emailError || password.trim().length < 6) {
      setSyncError(emailError ?? "Use at least 6 characters for your password.");
      return;
    }

    try {
      setIsSaving(true);
      setSyncError(null);
      setAuthNotice(null);

      const { data, error } = await signUpWithEmail(email, password);
      if (error) throw error;

      if (data.session) {
        await AsyncStorage.setItem(REMEMBER_ME_KEY, rememberMe ? "true" : "false");
      } else {
        setAuthNotice("Account created. Check your UCLA email spam/promotions folders, then sign in after confirming.");
        setPassword("");
      }
    } catch (error) {
      setSyncError(normalizeAuthErrorMessage(error));
    } finally {
      setIsSaving(false);
    }
  };

  const handleResendConfirmation = async () => {
    const emailError = validateUclaEmail(email);
    if (emailError) {
      setSyncError(emailError);
      return;
    }

    try {
      setIsSaving(true);
      setSyncError(null);
      setAuthNotice(null);

      const { error } = await resendConfirmationEmail(email);
      if (error) throw error;

      setAuthNotice("Confirmation email resent. Check spam/promotions if it does not appear soon.");
    } catch (error) {
      setSyncError(normalizeAuthErrorMessage(error));
    } finally {
      setIsSaving(false);
    }
  };

  const handleForgotPassword = async () => {
    const emailError = validateUclaEmail(email);
    if (emailError) {
      setSyncError(emailError);
      return;
    }

    try {
      setIsSaving(true);
      setSyncError(null);
      setAuthNotice(null);

      const { error } = await sendPasswordResetEmail(email);
      if (error) throw error;

      setAuthNotice("Password reset email sent. Check your inbox (and spam) for a link to set a new password.");
    } catch (error) {
      setSyncError(normalizeAuthErrorMessage(error));
    } finally {
      setIsSaving(false);
    }
  };

  const handleSignOut = async () => {
    try {
      setIsSaving(true);
      setSyncError(null);
      setAuthNotice(null);

      const { error } = await signOut();
      if (error) throw error;

      await AsyncStorage.removeItem(REMEMBER_ME_KEY);
      setRememberMe(true);
      setAuthNotice("Signed out.");
    } catch (error) {
      setSyncError(normalizeAuthErrorMessage(error));
    } finally {
      setIsSaving(false);
    }
  };

  const handleDeleteAccount = () => {
    if (!user) return;

    Alert.alert(
      "Delete your account?",
      "This removes your profile, hosted events, messages, saved events, photos, and auth account. This cannot be undone.",
      [
        { text: "Cancel", style: "cancel" },
        {
          text: "Delete Account",
          style: "destructive",
          onPress: () => {
            void persistAccountDeletion();
          }
        }
      ]
    );
  };

  const persistAccountDeletion = async () => {
    if (!user) return;

    if (!isBackendConfigured()) {
      applySignedOutState();
      setAuthNotice("Account cleared locally. Connect Supabase to delete the backend account.");
      return;
    }

    try {
      setIsSaving(true);
      setSyncError(null);
      setAuthNotice(null);
      await deleteAccount();
      applySignedOutState();
      setAuthNotice("Account deleted.");
    } catch (error) {
      setSyncError(error instanceof Error ? error.message : "Account deletion failed.");
    } finally {
      setIsSaving(false);
    }
  };

  const handleBlockUser = (profile: UserProfile) => {
    if (!user || profile.id === user.id) {
      setSyncError("Open another profile before blocking a user.");
      return;
    }

    Alert.alert(
      `Block ${profile.displayName}?`,
      "Their hosted events and chat messages will be hidden from your app, and they will not be able to notify you.",
      [
        { text: "Cancel", style: "cancel" },
        {
          text: "Block User",
          style: "destructive",
          onPress: () => {
            void persistUserBlock(profile);
          }
        }
      ]
    );
  };

  const persistUserBlock = async (profile: UserProfile) => {
    if (!user) return;

    const previousBlockedUserIds = blockedUserIds;
    const nextBlockedUserIds = previousBlockedUserIds.includes(profile.id)
      ? previousBlockedUserIds
      : [profile.id, ...previousBlockedUserIds];

    setBlockedUserIds(nextBlockedUserIds);
    setViewedProfile(null);
    setScreen(profileBackScreen);
    setAuthNotice(`${profile.displayName} is blocked.`);
    setSyncError(null);

    if (!isBackendConfigured()) return;

    try {
      setIsSaving(true);
      await blockUser(user.id, profile.id);
    } catch (error) {
      setBlockedUserIds(previousBlockedUserIds);
      setSyncError(error instanceof Error ? error.message : "Block user failed.");
    } finally {
      setIsSaving(false);
    }
  };

  const handleJoinEvent = async (event: EventItem) => {
    if (!user) return;

    const joinError = canJoinEvent(event, user.id);
    if (joinError) {
      setSyncError(joinError);
      return;
    }

    const updatedEvent = dedupeEventAttendees({
      ...event,
      attendeeIds: [...event.attendeeIds, user.id],
      attendees: [...event.attendees, user.displayName]
    });

    setEvents((prev) =>
      prev.map((item) =>
        item.id === event.id
          ? updatedEvent
          : item
      )
    );
    safeTrack("event_join", event.id, {
      category: event.category,
      attendeeCount: updatedEvent.attendeeIds.length
    });

    if (!isBackendConfigured()) return;

    try {
      setIsSaving(true);
      await updateEventAttendees(event.id, updatedEvent.attendeeIds, updatedEvent.attendees);
      await refreshFromBackend();
      notifyBetaEvent("event_join", event.id);
      setSyncError(null);
    } catch (error) {
      setSyncError(error instanceof Error ? error.message : "Join sync failed");
    } finally {
      setIsSaving(false);
    }
  };

  const handleCreateEvent = async () => {
    if (!user) return;

    const draftError = validateEventDraft({
      title: createTitle,
      location: createLocation,
      date: createDate,
      time: createTime,
      description: createDescription,
      maxSize: createGroupSize,
      category: createCategory
    });
    if (draftError) {
      setSyncError(draftError);
      return;
    }

    const existingEvent = editingEventId
      ? events.find((event) => event.id === editingEventId) ?? null
      : null;

    if (editingEventId && (!existingEvent || existingEvent.hostId !== user.id)) {
      setSyncError("Only the event host can edit this event.");
      return;
    }

    if (existingEvent && createGroupSize < existingEvent.attendeeIds.length) {
      setSyncError(`Group size must be at least ${existingEvent.attendeeIds.length} for current attendees.`);
      return;
    }

    try {
      setIsSaving(true);
      setSyncError(null);
      const imageUrl = await resolvePersistedImageUri("event-images", user.id, createImageUri);

      if (existingEvent) {
        const updatedEvent: EventItem = {
          ...existingEvent,
          title: createTitle.trim(),
          description: createDescription.trim() || "No description provided.",
          category: createCategory,
          location: createLocation.trim(),
          startsAt: buildStartsAt(createDate, createTime),
          maxSize: createGroupSize,
          imageUrl
        };

        setEvents((prev) => prev.map((event) => (event.id === updatedEvent.id ? updatedEvent : event)));
        setSelectedEventId(updatedEvent.id);
        resetCreateDraft();
        setScreen("eventDetail");

        if (isBackendConfigured()) {
          await updateEvent(updatedEvent);
          await refreshFromBackend();
          notifyBetaEvent("event_update", updatedEvent.id);
        }

        setAuthNotice("Event updated.");
        return;
      }

      const event: EventItem = {
        id: `evt-${Date.now()}`,
        title: createTitle.trim(),
        description: createDescription.trim() || "No description provided.",
        hostId: user.id,
        hostName: user.displayName,
        category: createCategory,
        location: createLocation.trim(),
        startsAt: buildStartsAt(createDate, createTime),
        maxSize: createGroupSize,
        attendeeIds: [user.id],
        attendees: [user.displayName],
        imageUrl
      };

      setEvents((prev) => [event, ...prev]);
      setSelectedEventId(event.id);
      resetCreateDraft();
      setScreen("feed");

      if (isBackendConfigured()) {
        await createEvent(event);
        await refreshFromBackend();
      }

      safeTrack("event_create", event.id, {
        category: event.category,
        maxSize: event.maxSize,
        hasImage: Boolean(event.imageUrl)
      });
      setAuthNotice("Event created.");
    } catch (error) {
      setSyncError(error instanceof Error ? error.message : "Event save failed");
    } finally {
      setIsSaving(false);
    }
  };

  const handleEditSelectedEvent = () => {
    if (!user || !selectedEvent) return;
    if (selectedEvent.hostId !== user.id) {
      setSyncError("Only the event host can edit this event.");
      return;
    }

    const startsAtDraft = parseStartsAtForDraft(selectedEvent.startsAt);

    setEditingEventId(selectedEvent.id);
    setCreateTitle(selectedEvent.title);
    setCreateLocation(selectedEvent.location);
    setCreateDate(startsAtDraft.date);
    setCreateTime(startsAtDraft.time);
    setCreateDescription(selectedEvent.description);
    setCreateImageUri(selectedEvent.imageUrl ?? "");
    setCreateGroupSize(selectedEvent.maxSize);
    setCreateCategory(selectedEvent.category);
    setSyncError(null);
    setScreen("create");
  };

  const handleDeleteSelectedEvent = async () => {
    if (!user || !selectedEvent) return;
    if (selectedEvent.hostId !== user.id) {
      setSyncError("Only the event host can delete this event.");
      return;
    }

    const deletedEvent = selectedEvent;
    const remainingEvents = events.filter((event) => event.id !== deletedEvent.id);

    setEvents(remainingEvents);
    setSelectedEventId(remainingEvents[0]?.id ?? "");
    setScreen("feed");
    setSyncError(null);

    if (!isBackendConfigured()) {
      setAuthNotice("Event deleted locally.");
      return;
    }

    try {
      setIsSaving(true);
      await deleteEvent(deletedEvent.id);
      await refreshFromBackend();
      setAuthNotice("Event deleted.");
    } catch (error) {
      setEvents((prev) => [deletedEvent, ...prev]);
      setSelectedEventId(deletedEvent.id);
      setSyncError(error instanceof Error ? error.message : "Delete event failed");
    } finally {
      setIsSaving(false);
    }
  };

  const handleSendMessage = async () => {
    if (!user || !activeChatEvent) return;
    if (!canAccessEventChat(activeChatEvent, user.id)) {
      setSyncError("Join this event before sending messages to the group chat.");
      return;
    }

    const messageError = validateMessageText(messageDraft);
    if (messageError) {
      setSyncError(messageError);
      return;
    }

    const message: ChatMessage = {
      id: `msg-${Date.now()}`,
      conversationId: `event-${activeChatEvent.id}`,
      senderId: user.id,
      sender: user.displayName,
      text: messageDraft.trim(),
      sentAt: new Date().toLocaleTimeString([], { hour: "numeric", minute: "2-digit" }),
      replyToMessageId: replyToMessageId ?? undefined,
      reactions: {}
    };

    setMessages((prev) => [...prev, message]);
    setMessageDraft("");
    setReplyToMessageId(null);
    setSyncError(null);
    safeTrack("message_send", activeChatEvent.id, {
      hasImage: false,
      hasReply: Boolean(replyToMessageId)
    });

    if (!isBackendConfigured()) return;

    try {
      setIsSaving(true);
      await createMessage(message);
      notifyBetaEvent("message", activeChatEvent.id, message.id);
      setSyncError(null);
    } catch (error) {
      setSyncError(error instanceof Error ? error.message : "Message sync failed");
    } finally {
      setIsSaving(false);
    }
  };

  const handlePickMessageImage = async () => {
    if (!user || !activeChatEvent) return;

    const imageUri = await pickImageUri();
    if (!imageUri) return;

    try {
      setIsSaving(true);
      const imageUrl = await resolvePersistedImageUri("message-images", user.id, imageUri);
      const message: ChatMessage = {
        id: `msg-${Date.now()}`,
        conversationId: `event-${activeChatEvent.id}`,
        senderId: user.id,
        sender: user.displayName,
        text: "Photo",
        sentAt: new Date().toLocaleTimeString([], { hour: "numeric", minute: "2-digit" }),
        imageUrl: imageUrl ?? imageUri,
        replyToMessageId: replyToMessageId ?? undefined,
        reactions: {}
      };

      setMessages((prev) => [...prev, message]);
      setReplyToMessageId(null);
      setSyncError(null);
      safeTrack("message_send", activeChatEvent.id, {
        hasImage: true,
        hasReply: Boolean(replyToMessageId)
      });

      if (isBackendConfigured()) {
        await createMessage(message);
        notifyBetaEvent("message", activeChatEvent.id, message.id);
      }
    } catch (error) {
      setSyncError(error instanceof Error ? error.message : "Photo message failed");
    } finally {
      setIsSaving(false);
    }
  };

  const handleReactToMessage = async (messageId: string) => {
    if (!user) return;

    const targetMessage = messages.find((message) => message.id === messageId);
    if (!targetMessage) return;

    const currentReactions = targetMessage.reactions ?? {};
    const currentHearts = currentReactions.heart ?? [];
    const nextHearts = currentHearts.includes(user.id)
      ? currentHearts.filter((id) => id !== user.id)
      : [...currentHearts, user.id];
    const nextMessage: ChatMessage = {
      ...targetMessage,
      reactions: {
        ...currentReactions,
        heart: nextHearts
      }
    };

    setMessages((prev) => prev.map((message) => (message.id === messageId ? nextMessage : message)));

    if (!isBackendConfigured()) return;

    try {
      await updateMessage(nextMessage);
    } catch (error) {
      setSyncError(error instanceof Error ? error.message : "Reaction sync failed");
    }
  };

  const handleSaveProfile = async () => {
    if (!user) return;

    const displayName = profileDisplayName.trim();
    const year = profileYear.trim();
    const about = profileAbout.trim();

    if (!displayName || !year || !about) {
      setSyncError("Display name, year, and about are required.");
      return;
    }

    const displayNameSafetyError = validateCommunityText("Display name", displayName);
    const aboutSafetyError = validateCommunityText("About section", about);
    if (displayNameSafetyError || aboutSafetyError) {
      setSyncError(displayNameSafetyError ?? aboutSafetyError);
      return;
    }

    Alert.alert(
      "Update profile?",
      "Save your latest photo, name, year, and about section?",
      [
        { text: "Cancel", style: "cancel" },
        {
          text: "Save",
          onPress: () => {
            void persistProfileUpdate(displayName, year, about);
          }
        }
      ]
    );
  };

  const persistProfileUpdate = async (displayName: string, year: string, about: string) => {
    if (!user) return;

    const nextUser: UserProfile = {
      ...user,
      displayName,
      year,
      about
    };

    setUser(nextUser);
    setViewedProfile((current) => (current?.id === user.id ? nextUser : current));
    setSyncError(null);

    if (!isBackendConfigured()) {
      setAuthNotice("Profile updated locally.");
      return;
    }

    try {
      setIsSaving(true);
      await upsertProfile(nextUser);
      setAuthNotice("Profile updated.");
    } catch (error) {
      setSyncError(error instanceof Error ? error.message : "Profile sync failed");
    } finally {
      setIsSaving(false);
    }
  };

  const openReport = (
    target: Pick<ModerationEntry, "targetType" | "targetId" | "targetLabel">,
    backScreen: AppScreen
  ) => {
    setReportTarget(target);
    setReportBackScreen(backScreen);
    setReportReason(null);
    setReportNotes("");
    setSyncError(null);
    setScreen("report");
  };

  const handleSubmitReport = async () => {
    if (!user || !reportTarget) return;

    const reportError = validateReportInput(reportReason);
    if (reportError || !reportReason) {
      setSyncError(reportError ?? "Choose a report reason.");
      return;
    }

    const alreadyReported = moderationHistory.some((entry) => (
      entry.submittedBy === user.id &&
      entry.targetType === reportTarget.targetType &&
      entry.targetId === reportTarget.targetId &&
      entry.status === "open"
    ));

    if (alreadyReported) {
      setSyncError("You already submitted a report for this target.");
      return;
    }

    const entry: ModerationEntry = {
      id: `mod-${Date.now()}`,
      targetType: reportTarget.targetType,
      targetId: reportTarget.targetId,
      targetLabel: reportTarget.targetLabel,
      rating: 4,
      reportReason,
      notes: reportNotes.trim(),
      status: "open",
      submittedBy: user.id,
      createdAt: new Date().toISOString()
    };

    setModerationHistory((prev) => [entry, ...prev]);
    setReportReason(null);
    setReportNotes("");
    setScreen(reportBackScreen);
    safeTrack("report_submit", entry.targetId, {
      targetType: entry.targetType,
      reason: entry.reportReason
    });

    if (!isBackendConfigured()) {
      setAuthNotice(`${entry.targetType === "user" ? "User" : "Event"} report submitted locally.`);
      return;
    }

    try {
      setIsSaving(true);
      await createModerationEntry(entry);
      await refreshFromBackend();
      setAuthNotice(`${entry.targetType === "user" ? "User" : "Event"} report submitted.`);
      setSyncError(null);
    } catch (error) {
      setSyncError(error instanceof Error ? error.message : "Moderation sync failed");
    } finally {
      setIsSaving(false);
    }
  };

  const handleNavigate = (nextScreen: AppScreen) => {
    if (nextScreen === "messages") {
      setChatEventId(null);
    }

    if (nextScreen === "create") {
      resetCreateDraft();
    }

    if (nextScreen === "profile" && user) {
      setViewedProfile(user);
      setProfileBackScreen("feed");
    }

    setScreen(nextScreen);
  };

  const handleSelectChatEvent = (eventId: string) => {
    const messageCount = visibleMessages.filter((message) => message.conversationId === `event-${eventId}`).length;
    setReadMessageCounts((current) => ({
      ...current,
      [eventId]: messageCount
    }));
    setChatEventId(eventId);
  };

  const handleOpenSelectedEventChat = () => {
    if (!user || !selectedEvent) return;
    if (!canAccessEventChat(selectedEvent, user.id)) {
      setSyncError("Join the selected event before opening its group chat.");
      return;
    }

    setChatEventId(selectedEvent.id);
    setScreen("messages");
  };

  const renderBody = () => {
    if (authStatus === "loading") {
      return <AuthLoadingScreen />;
    }

    if (!user) {
      return (
        <OnboardingScreen
          email={email}
          password={password}
          isSaving={isSaving}
          isConfigured={isBackendConfigured()}
          onChangeEmail={setEmail}
          onChangePassword={setPassword}
          onSignIn={() => void handleSignIn()}
          onCreateAccount={() => void handleCreateAccount()}
          onResendConfirmation={() => void handleResendConfirmation()}
          onForgotPassword={() => void handleForgotPassword()}
          rememberMe={rememberMe}
          onToggleRememberMe={setRememberMe}
        />
      );
    }

    switch (activeScreen) {
      case "feed":
        return (
          <FeedScreen
            screen={activeScreen}
            backendBadge={backendBadge}
            showSyncWarning={backendMode === "local"}
            syncWarningText={syncWarningText}
            filter={filter}
            events={filteredEvents}
            allEvents={visibleEvents}
            userId={user.id}
            savedEventIds={savedEventIds}
            onChangeFilter={setFilter}
            onSelectEvent={(eventId) => openEventDetail(eventId, "feed")}
            onToggleSavedEvent={(eventId) => void handleToggleSavedEvent(eventId)}
            onJoinEvent={(event) => void handleJoinEvent(event)}
            onNavigate={handleNavigate}
          />
        );
      case "explore":
        return (
          <ExploreScreen
            screen={activeScreen}
            query={exploreQuery}
            events={exploreEvents}
            savedEventIds={savedEventIds}
            onBack={() => setScreen("feed")}
            onChangeQuery={setExploreQuery}
            onSelectEvent={(eventId) => openEventDetail(eventId, "explore")}
            onToggleSavedEvent={(eventId) => void handleToggleSavedEvent(eventId)}
            onNavigate={handleNavigate}
          />
        );
      case "eventDetail":
        return selectedEvent ? (
          <EventDetailScreen
            event={selectedEvent}
            userId={user.id}
            isHost={selectedEvent.hostId === user.id}
            isSaving={isSaving}
            isSaved={savedEventIds.includes(selectedEvent.id)}
            onBack={() => setScreen("feed")}
            onJoinEvent={(event) => void handleJoinEvent(event)}
            onToggleSaved={() => void handleToggleSavedEvent(selectedEvent.id)}
            canMessageGroup={canOpenSelectedEventChat}
            onMessageGroup={handleOpenSelectedEventChat}
            onEditEvent={handleEditSelectedEvent}
            onDeleteEvent={() => void handleDeleteSelectedEvent()}
            onReportEvent={() =>
              openReport(
                {
                  targetType: "event",
                  targetId: selectedEvent.id,
                  targetLabel: selectedEvent.title
                },
                "eventDetail"
              )
            }
            onViewProfile={(profile) =>
              openProfile(buildProfileFromEventMember(profile.id, profile.displayName), "eventDetail")
            }
          />
        ) : null;
      case "create":
        return (
          <CreateEventScreen
            title={createTitle}
            location={createLocation}
            date={createDate}
            time={createTime}
            description={createDescription}
            groupSize={createGroupSize}
            category={createCategory}
            imageUri={createImageUri}
            isEditing={Boolean(editingEventId)}
            isSaving={isSaving}
            onBack={confirmCloseCreateScreen}
            onChangeTitle={setCreateTitle}
            onChangeLocation={setCreateLocation}
            onChangeDate={setCreateDate}
            onChangeTime={setCreateTime}
            onChangeDescription={setCreateDescription}
            onChangeGroupSize={setCreateGroupSize}
            onChangeCategory={setCreateCategory}
            onPickImage={() => void handlePickEventImage()}
            onCreateEvent={() => void handleCreateEvent()}
          />
        );
      case "messages":
        return (
          <MessagesScreen
            screen={activeScreen}
            events={visibleEvents}
            selectedEventId={chatEventId}
            messages={visibleMessages}
            userId={user.id}
            draft={messageDraft}
            replyToMessageId={replyToMessageId}
            readMessageCounts={readMessageCounts}
            isSaving={isSaving}
            onNavigate={handleNavigate}
            onSelectEvent={handleSelectChatEvent}
            onBackToInbox={() => setChatEventId(null)}
            onViewProfile={(profile) =>
              openProfile(buildProfileFromEventMember(profile.id, profile.displayName), "messages")
            }
            onReactToMessage={(messageId) => void handleReactToMessage(messageId)}
            onReplyToMessage={setReplyToMessageId}
            onCancelReply={() => setReplyToMessageId(null)}
            onPickImage={() => void handlePickMessageImage()}
            onChangeDraft={setMessageDraft}
            onSendMessage={() => void handleSendMessage()}
          />
        );
      case "report":
        return (
          <ReportScreen
            target={reportTarget}
            reason={reportReason}
            notes={reportNotes}
            isSaving={isSaving}
            alreadyReported={Boolean(
              user &&
              reportTarget &&
              moderationHistory.some((entry) => (
                entry.submittedBy === user.id &&
                entry.targetType === reportTarget.targetType &&
                entry.targetId === reportTarget.targetId &&
                entry.status === "open"
              ))
            )}
            onBack={() => setScreen(reportBackScreen)}
            onChangeReason={setReportReason}
            onChangeNotes={setReportNotes}
            onSubmit={() => void handleSubmitReport()}
          />
        );
      case "moderation":
        return (
          <ModerationQueueScreen
            entries={moderationHistory}
            onBack={() => setScreen("profile")}
          />
        );
      case "privacy":
        return <PrivacyScreen onBack={() => setScreen("profile")} />;
      case "support":
        return <SupportScreen onBack={() => setScreen("profile")} />;
      case "profile":
        return (
          <ProfileScreen
            screen={activeScreen}
            profile={viewedProfile ?? user}
            isCurrentUser={(viewedProfile ?? user).id === user.id}
            events={visibleEvents}
            reportCount={moderationHistory.filter((entry) => entry.submittedBy === user.id).length}
            displayNameDraft={profileDisplayName}
            yearDraft={profileYear}
            aboutDraft={profileAbout}
            isDarkMode={themeMode === "dark"}
            notificationStatus={notificationStatus}
            notificationMessage={notificationMessage}
            isSaving={isSaving}
            onBack={() => setScreen(profileBackScreen)}
            onNavigate={handleNavigate}
            onChangeDisplayName={setProfileDisplayName}
            onChangeYear={setProfileYear}
            onChangeAbout={setProfileAbout}
            onToggleTheme={toggleTheme}
            onEnableNotifications={() => void handleEnableNotifications()}
            onSaveProfile={() => void handleSaveProfile()}
            onChangePhoto={() => void handlePickProfileImage()}
            onOpenModerationQueue={() => setScreen("moderation")}
            onReport={() => {
              const profile = viewedProfile ?? user;

              if (profile.id === user.id) {
                setSyncError("Open another profile before reporting a user.");
                return;
              }

              openReport(
                {
                  targetType: "user",
                  targetId: profile.id,
                  targetLabel: profile.displayName
                },
                "profile"
              );
            }}
            onBlock={() => handleBlockUser(viewedProfile ?? user)}
            onSignOut={() => void handleSignOut()}
            onDeleteAccount={handleDeleteAccount}
          />
        );
      default:
        return null;
    }
  };

  return (
    <ThemeProvider
      mode={themeMode}
      onToggleTheme={toggleTheme}
    >
      <SafeAreaView style={[styles.safe, { backgroundColor: themeColors.background }]}>
        <StatusBar barStyle={themeMode === "dark" ? "light-content" : "dark-content"} />
        {authNotice ? <Text style={styles.authNotice}>{authNotice}</Text> : null}
        {syncError ? <Text style={styles.syncError}>{syncError}</Text> : null}
        {renderBody()}
      </SafeAreaView>
    </ThemeProvider>
  );
}

const styles = StyleSheet.create({
  safe: {
    flex: 1,
    backgroundColor: palette.background
  },
  syncError: {
    color: "#B91C1C",
    paddingHorizontal: 16,
    fontSize: 11,
    marginBottom: 4
  },
  authNotice: {
    color: "#0F766E",
    paddingHorizontal: 16,
    fontSize: 11,
    marginBottom: 4
  }
});
