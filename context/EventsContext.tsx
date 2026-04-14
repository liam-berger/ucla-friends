import React, { createContext, useCallback, useContext, useEffect, useReducer } from 'react';
import { SyncStatus } from '../types/enums';
import { EventItem } from '../types/models';
import { isSupabaseEnabled } from '../constants/Config';
import { fetchEvents, createEvent as svcCreate, joinEvent as svcJoin } from '../services/eventsService';
import { getItem, setItem, STORAGE_KEYS } from '../services/storageService';
import { SEED_EVENTS } from '../store/seedData';
import { eventsReducer, EventsState } from '../store/reducers';
import { useApp } from './AppContext';

interface EventsContextValue {
  events: EventItem[];
  joinedIds: string[];
  isLoading: boolean;
  createEvent: (event: EventItem) => Promise<void>;
  joinEvent: (eventId: string) => Promise<void>;
  leaveEvent: (eventId: string) => Promise<void>;
}

const EventsContext = createContext<EventsContextValue>({
  events: [],
  joinedIds: [],
  isLoading: true,
  createEvent: async () => {},
  joinEvent: async () => {},
  leaveEvent: async () => {},
});

const INITIAL_STATE: EventsState = { events: [], joinedIds: [] };

export function EventsProvider({ children }: { children: React.ReactNode }) {
  const { user, setSyncStatus } = useApp();
  const [state, dispatch] = useReducer(eventsReducer, INITIAL_STATE);
  const [isLoading, setIsLoading] = React.useState(true);

  useEffect(() => {
    async function load() {
      setIsLoading(true);
      setSyncStatus(SyncStatus.Syncing);
      try {
        const remote = await fetchEvents();
        dispatch({ type: 'SET_EVENTS', payload: remote });
        setSyncStatus(isSupabaseEnabled ? SyncStatus.Online : SyncStatus.Offline);
      } catch {
        const cached = await getItem<EventItem[]>(STORAGE_KEYS.LOCAL_EVENTS);
        dispatch({ type: 'SET_EVENTS', payload: cached ?? SEED_EVENTS });
        setSyncStatus(SyncStatus.Offline);
      }

      const joined = await getItem<string[]>(STORAGE_KEYS.JOINED_IDS);
      if (joined) dispatch({ type: 'SET_JOINED_IDS', payload: joined });

      setIsLoading(false);
    }
    load();
  }, [setSyncStatus]);

  const createEvent = useCallback(async (event: EventItem) => {
    dispatch({ type: 'ADD_EVENT', payload: event });

    try {
      await svcCreate(event);
      const updatedEvents = [event, ...state.events];
      await setItem(STORAGE_KEYS.LOCAL_EVENTS, updatedEvents);
    } catch {
      // optimistic update stays; sync will retry on next load
    }
  }, [state.events]);

  const joinEvent = useCallback(async (eventId: string) => {
    if (!user) return;
    dispatch({ type: 'JOIN_EVENT', eventId, userId: user.id });

    const newJoined = [...state.joinedIds, eventId];
    await setItem(STORAGE_KEYS.JOINED_IDS, newJoined);

    try {
      await svcJoin(eventId, user.id);
    } catch {
      // optimistic update stays
    }
  }, [user, state.joinedIds]);

  const leaveEvent = useCallback(async (eventId: string) => {
    if (!user) return;
    dispatch({ type: 'LEAVE_EVENT', eventId, userId: user.id });

    const newJoined = state.joinedIds.filter((id) => id !== eventId);
    await setItem(STORAGE_KEYS.JOINED_IDS, newJoined);
  }, [user, state.joinedIds]);

  return (
    <EventsContext.Provider value={{ ...state, isLoading, createEvent, joinEvent, leaveEvent }}>
      {children}
    </EventsContext.Provider>
  );
}

export function useEventsContext() {
  return useContext(EventsContext);
}
