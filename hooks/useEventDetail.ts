import { useMemo } from 'react';
import { useEventsContext } from '../context/EventsContext';
import { EventItem } from '../types/models';

export function useEventDetail(id: string): EventItem | null {
  const { events } = useEventsContext();
  return useMemo(() => events.find((e) => e.id === id) ?? null, [events, id]);
}
