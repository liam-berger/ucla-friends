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

  // ── Initial load ──────────────────────────────────────────────────────────
  useEffect(() => {
    let cancelled = false;

    async function load() {
      setIsLoading(true);
      setSyncStatus(SyncStatus.Syncing);

      try {
        const remote = await fetchEvents();
        if (!cancelled) {
          dispatch({ type: 'SET_EVENTS', payload: remote });
          setSyncStatus(isSupabaseEnabled ? SyncStatus.Online : SyncStatus.Offline);
        }
      } catch {
        if (!cancelled) {
          const cached = await getItem<EventItem[]>(STORAGE_KEYS.LOCAL_EVENTS);
          dispatch({ type: 'SET_EVENTS', payload: cached ?? SEED_EVENTS });
          setSyncStatus(SyncStatus.Offline);
        }
      }

      if (!cancelled) {
        const joined = await getItem<string[]>(STORAGE_KEYS.JOINED_IDS);
        if (joined) dispatch({ type: 'SET_JOINED_IDS', payload: joined });
        setIsLoading(false);
      }
    }

    load();
    return () => { cancelled = true; };
  }, [setSyncStatus]);

  // ── Persist events whenever they change (after initial load) ──────────────
  useEffect(() => {
    if (!isLoading) {
      setItem(STORAGE_KEYS.LOCAL_EVENTS, state.events);
    }
  }, [state.events, isLoading]);

  // ── Persist joinedIds whenever they change (after initial load) ───────────
  useEffect(() => {
    if (!isLoading) {
      setItem(STORAGE_KEYS.JOINED_IDS, state.joinedIds);
    }
  }, [state.joinedIds, isLoading]);

  // ── Clear per-user state on sign-out ──────────────────────────────────────
  // EventsProvider is mounted above the Stack so it survives navigation remounts.
  // When user becomes null (sign-out), wipe joinedIds so the next user starts clean.
  useEffect(() => {
    if (!user) {
      dispatch({ type: 'SET_JOINED_IDS', payload: [] });
    }
  }, [user]);

  // ── Actions ───────────────────────────────────────────────────────────────
  // No state values in dependency arrays — persistence is handled by effects above.

  const createEvent = useCallback(async (event: EventItem) => {
    dispatch({ type: 'ADD_EVENT', payload: event });
    try {
      await svcCreate(event);
    } catch {
      // Optimistic update stays in memory; will sync from remote on next load.
    }
  }, []);

  const joinEvent = useCallback(async (eventId: string) => {
    if (!user) return;
    dispatch({ type: 'JOIN_EVENT', eventId, userId: user.id });
    try {
      await svcJoin(eventId, user.id);
    } catch {
      // Optimistic update stays; user is visually joined even if network fails.
    }
  }, [user]);

  const leaveEvent = useCallback(async (eventId: string) => {
    if (!user) return;
    dispatch({ type: 'LEAVE_EVENT', eventId, userId: user.id });
    // No remote call yet — extend here when the API supports leave.
  }, [user]);

  return (
    <EventsContext.Provider value={{ ...state, isLoading, createEvent, joinEvent, leaveEvent }}>
      {children}
    </EventsContext.Provider>
  );
}

export function useEventsContext() {
  return useContext(EventsContext);
}
