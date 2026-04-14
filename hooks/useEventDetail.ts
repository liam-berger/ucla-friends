import { useEventsContext } from '../context/EventsContext';
import { EventItem } from '../types/models';

export function useEventDetail(id: string): EventItem | null {
  const { events } = useEventsContext();
  return events.find((e) => e.id === id) ?? null;
}
