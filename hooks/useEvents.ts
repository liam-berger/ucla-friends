import { useMemo } from 'react';
import { EventCategory } from '../types/enums';
import { useEventsContext } from '../context/EventsContext';

interface EventFilter {
  category?: EventCategory | null;
  query?: string;
}

export function useEvents(filter?: EventFilter) {
  const { events, joinedIds, isLoading, createEvent, joinEvent, leaveEvent } = useEventsContext();

  const filtered = useMemo(() => {
    let result = events;

    if (filter?.category) {
      result = result.filter((e) => e.category === filter.category);
    }

    if (filter?.query && filter.query.trim().length > 0) {
      const q = filter.query.toLowerCase();
      result = result.filter(
        (e) =>
          e.title.toLowerCase().includes(q) ||
          e.location.toLowerCase().includes(q) ||
          e.description.toLowerCase().includes(q) ||
          e.category.toLowerCase().includes(q)
      );
    }

    return result;
  }, [events, filter?.category, filter?.query]);

  return { events: filtered, joinedIds, isLoading, createEvent, joinEvent, leaveEvent };
}
