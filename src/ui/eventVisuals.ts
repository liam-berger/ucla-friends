import type { EventCategory, EventItem } from "../types";

export const eventImages: Record<string, string> = {
  "evt-1": "https://images.unsplash.com/photo-1591518756833-0a5e1a15a0b9?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&q=80&w=1080",
  "evt-2": "https://images.unsplash.com/photo-1621864066335-e9b8c491dee2?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&q=80&w=1080",
  "evt-3": "https://images.unsplash.com/photo-1763263385537-86d8eaa737fe?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&q=80&w=1080"
};

export const defaultEventImagesByCategory: Record<EventCategory, string> = {
  Food: "https://images.unsplash.com/photo-1504674900247-0877df9cc836?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&q=80&w=1080",
  Study: "https://images.unsplash.com/photo-1497633762265-9d179a990aa6?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&q=80&w=1080",
  Sports: "https://images.unsplash.com/photo-1517649763962-0c623066013b?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&q=80&w=1080",
  Social: "https://images.unsplash.com/photo-1511795409834-ef04bbd61622?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&q=80&w=1080",
  Dorm: "https://images.unsplash.com/photo-1555854877-bab0e564b8d5?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&q=80&w=1080",
  Other: "https://images.unsplash.com/photo-1492684223066-81342ee5ff30?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&q=80&w=1080"
};

export const eventEmojis: Record<string, string> = {
  "evt-1": "🍽️",
  "evt-2": "📚",
  "evt-3": "🏃"
};

export function getEventImageUri(event: EventItem): string | undefined {
  return event.imageUrl ?? eventImages[event.id] ?? defaultEventImagesByCategory[event.category];
}
