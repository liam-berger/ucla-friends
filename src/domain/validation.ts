import type { EventItem } from "../types";
import { isEventCategory, type EventCategory } from "./events";

export type EventDraftInput = {
  title: string;
  location: string;
  date: string;
  time: string;
  description: string;
  maxSize: number;
  category: EventCategory;
};

const UCLA_EMAIL_DOMAINS = ["ucla.edu", "g.ucla.edu"] as const;
const COMMUNITY_SAFETY_PATTERNS = [
  /\bkill\s+yourself\b/i,
  /\bgo\s+die\b/i,
  /\bdoxx?\b/i,
  /\bswat(?:ting)?\b/i
] as const;

export function isAllowedUclaEmail(email: string): boolean {
  const normalized = email.trim().toLowerCase();
  if (!normalized.includes("@")) return false;

  // TODO: remove after App Store approval — temporary reviewer bypass
  if (process.env.EXPO_PUBLIC_REVIEWER_BYPASS === "true") return true;

  const [, domain] = normalized.split("@");
  return UCLA_EMAIL_DOMAINS.includes(domain as (typeof UCLA_EMAIL_DOMAINS)[number]);
}

export function validateUclaEmail(email: string): string | null {
  if (!email.trim()) return "Enter your UCLA email address.";
  if (!isAllowedUclaEmail(email)) {
    return "Use a valid UCLA email address ending in @ucla.edu or @g.ucla.edu.";
  }
  return null;
}

export function validateEventDraft(input: EventDraftInput): string | null {
  if (!input.title.trim()) return "Please add an event title.";
  if (!isEventCategory(input.category)) return "Please choose a valid event category.";
  if (!input.date.trim()) return "Please add an event date.";
  if (!input.time.trim()) return "Please add an event time.";
  if (!input.location.trim()) return "Please add an event location.";
  const titleSafetyError = validateCommunityText("Event title", input.title);
  if (titleSafetyError) return titleSafetyError;
  const locationSafetyError = validateCommunityText("Event location", input.location);
  if (locationSafetyError) return locationSafetyError;
  const descriptionSafetyError = validateCommunityText("Event description", input.description);
  if (descriptionSafetyError) return descriptionSafetyError;
  if (!Number.isInteger(input.maxSize) || input.maxSize < 2) {
    return "Group size must be at least 2 people.";
  }
  if (input.maxSize > 50) {
    return "Group size can be at most 50 people.";
  }
  return null;
}

export function buildStartsAt(date: string, time: string): string {
  return `${date.trim()} ${time.trim()}`.trim();
}

export function canJoinEvent(event: EventItem, userId: string): string | null {
  if (!userId.trim()) return "You need a valid profile before joining.";
  if (event.attendeeIds.includes(userId)) return "You already joined this event.";
  if (event.attendees.length >= event.maxSize) return "This event is already full.";
  return null;
}

export function validateMessageText(text: string): string | null {
  if (!text.trim()) return "Write a message before sending.";
  return validateCommunityText("Message", text);
}

export function validateCommunityText(label: string, text: string): string | null {
  if (!text.trim()) return null;

  if (COMMUNITY_SAFETY_PATTERNS.some((pattern) => pattern.test(text))) {
    return `${label} appears to contain threatening or abusive content. Please rewrite it before posting.`;
  }

  return null;
}
