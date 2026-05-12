import type { EventItem } from "../types";

export function dedupeEventAttendees(event: EventItem): EventItem {
  const seen = new Set<string>();
  const attendeeIds: string[] = [];
  const attendees: string[] = [];

  event.attendeeIds.forEach((attendeeId, index) => {
    const normalizedId = attendeeId.trim();
    if (!normalizedId || seen.has(normalizedId)) return;

    seen.add(normalizedId);
    attendeeIds.push(normalizedId);
    attendees.push(event.attendees[index] ?? "Bruin");
  });

  return { ...event, attendeeIds, attendees };
}

export function hasJoinedEvent(event: EventItem, userId: string): boolean {
  return userId.trim().length > 0 && event.attendeeIds.includes(userId);
}

export function isEventFull(event: EventItem): boolean {
  return event.attendees.length >= event.maxSize;
}

export function getJoinEventState(event: EventItem, userId: string): {
  label: "Join" | "Joined" | "Full";
  disabled: boolean;
} {
  if (hasJoinedEvent(event, userId)) {
    return { label: "Joined", disabled: true };
  }

  if (isEventFull(event)) {
    return { label: "Full", disabled: true };
  }

  return { label: "Join", disabled: false };
}

export function canAccessEventChat(event: EventItem, userId: string): boolean {
  return hasJoinedEvent(event, userId);
}

export function getHostedEvents(events: EventItem[], userId: string): EventItem[] {
  return events.filter((event) => event.hostId === userId);
}
