export const EVENT_CATEGORIES = ["Food", "Study", "Sports", "Social", "Dorm", "Other"] as const;

export type EventCategory = (typeof EVENT_CATEGORIES)[number];

export const EVENT_CATEGORY_EMOJIS: Record<EventCategory, string> = {
  Food: "🍽️",
  Study: "📚",
  Sports: "🏃",
  Social: "🎉",
  Dorm: "🏠",
  Other: "✨"
};

export const FEED_FILTER_OPTIONS = ["All", "Happening Now", ...EVENT_CATEGORIES] as const;

export type EventFeedFilter = (typeof FEED_FILTER_OPTIONS)[number];

export function isEventCategory(value: string): value is EventCategory {
  return EVENT_CATEGORIES.includes(value as EventCategory);
}
