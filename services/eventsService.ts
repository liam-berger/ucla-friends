import { EventItem } from '../types/models';
import { SEED_EVENTS } from '../store/seedData';
import { supabase } from './supabase';

export async function fetchEvents(): Promise<EventItem[]> {
  if (!supabase) return SEED_EVENTS;

  try {
    const { data, error } = await supabase
      .from('events')
      .select('*')
      .order('starts_at', { ascending: true });

    if (error || !data) return SEED_EVENTS;

    return data.map(rowToEvent);
  } catch {
    // Network failure — fall back to seed data
    return SEED_EVENTS;
  }
}

export async function createEvent(event: EventItem): Promise<EventItem> {
  if (!supabase) return event;

  try {
    const { data, error } = await supabase
      .from('events')
      .insert(eventToRow(event))
      .select()
      .single();

    if (error || !data) return event;
    return rowToEvent(data);
  } catch {
    // Network failure — return optimistic event; it stays in local state
    return event;
  }
}

export async function joinEvent(eventId: string, userId: string): Promise<void> {
  if (!supabase) return;

  try {
    await supabase.from('event_attendees').upsert({ event_id: eventId, user_id: userId });
  } catch {
    // Network failure — optimistic update stays in local state
  }
}

// ─── Mapping helpers ─────────────────────────────────────────────────────────

function rowToEvent(row: Record<string, unknown>): EventItem {
  return {
    id: row.id as string,
    title: row.title as string,
    description: (row.description as string) ?? '',
    hostName: (row.host_name as string) ?? '',
    hostId: (row.host_id as string) ?? '',
    category: row.category as EventItem['category'],
    location: (row.location as string) ?? '',
    startsAt: row.starts_at as string,
    maxSize: (row.max_size as number) ?? 10,
    attendees: (row.attendees as string[]) ?? [],
    createdAt: row.created_at as string,
  };
}

function eventToRow(event: EventItem): Record<string, unknown> {
  return {
    id: event.id,
    title: event.title,
    description: event.description,
    host_name: event.hostName,
    host_id: event.hostId,
    category: event.category,
    location: event.location,
    starts_at: event.startsAt,
    max_size: event.maxSize,
    attendees: event.attendees,
    created_at: event.createdAt,
  };
}
