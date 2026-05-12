import { supabase } from "./supabase";

export type RealtimeSubscriptionStatus =
  | "SUBSCRIBED"
  | "TIMED_OUT"
  | "CLOSED"
  | "CHANNEL_ERROR";

type ChangeHandler = () => void | Promise<void>;

type SubscriptionOptions = {
  onEventsChange?: ChangeHandler;
  onMessagesChange?: ChangeHandler;
  onModerationEntriesChange?: ChangeHandler;
  onStatusChange?: (status: RealtimeSubscriptionStatus) => void;
};

function runHandler(handler?: ChangeHandler): void {
  if (!handler) return;

  Promise.resolve(handler()).catch(() => undefined);
}

export function subscribeToBackendChanges({
  onEventsChange,
  onMessagesChange,
  onModerationEntriesChange,
  onStatusChange
}: SubscriptionOptions): () => void {
  if (!supabase) {
    throw new Error(
      "Supabase is not configured. Add EXPO_PUBLIC_SUPABASE_URL and EXPO_PUBLIC_SUPABASE_ANON_KEY."
    );
  }

  const channel = supabase
    .channel(`friends-live-${Date.now()}`)
    .on("postgres_changes", { event: "*", schema: "public", table: "events" }, () => {
      runHandler(onEventsChange);
    })
    .on("postgres_changes", { event: "*", schema: "public", table: "messages" }, () => {
      runHandler(onMessagesChange);
    })
    .on("postgres_changes", { event: "*", schema: "public", table: "moderation_entries" }, () => {
      runHandler(onModerationEntriesChange);
    });

  channel.subscribe((status) => {
    onStatusChange?.(status as RealtimeSubscriptionStatus);
  });

  return () => {
    void channel.unsubscribe();
  };
}
