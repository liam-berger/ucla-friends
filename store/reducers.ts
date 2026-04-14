import { ChatMessage, EventItem } from '../types/models';

// ─── Events ─────────────────────────────────────────────────────────────────

export type EventsAction =
  | { type: 'SET_EVENTS'; payload: EventItem[] }
  | { type: 'ADD_EVENT'; payload: EventItem }
  | { type: 'JOIN_EVENT'; eventId: string; userId: string }
  | { type: 'LEAVE_EVENT'; eventId: string; userId: string }
  | { type: 'SET_JOINED_IDS'; payload: string[] };

export interface EventsState {
  events: EventItem[];
  joinedIds: string[];
}

export function eventsReducer(state: EventsState, action: EventsAction): EventsState {
  switch (action.type) {
    case 'SET_EVENTS':
      return { ...state, events: action.payload };

    case 'ADD_EVENT':
      return { ...state, events: [action.payload, ...state.events] };

    case 'JOIN_EVENT':
      return {
        ...state,
        joinedIds: state.joinedIds.includes(action.eventId)
          ? state.joinedIds
          : [...state.joinedIds, action.eventId],
        events: state.events.map((e) =>
          e.id === action.eventId && !e.attendees.includes(action.userId)
            ? { ...e, attendees: [...e.attendees, action.userId] }
            : e
        ),
      };

    case 'LEAVE_EVENT':
      return {
        ...state,
        joinedIds: state.joinedIds.filter((id) => id !== action.eventId),
        events: state.events.map((e) =>
          e.id === action.eventId
            ? { ...e, attendees: e.attendees.filter((id) => id !== action.userId) }
            : e
        ),
      };

    case 'SET_JOINED_IDS':
      return { ...state, joinedIds: action.payload };

    default:
      return state;
  }
}

// ─── Chat ────────────────────────────────────────────────────────────────────

export type ChatAction =
  | { type: 'SET_MESSAGES'; conversationId: string; payload: ChatMessage[] }
  | { type: 'APPEND_MESSAGE'; payload: ChatMessage };

export type ChatState = Record<string, ChatMessage[]>;

export function chatReducer(state: ChatState, action: ChatAction): ChatState {
  switch (action.type) {
    case 'SET_MESSAGES':
      return { ...state, [action.conversationId]: action.payload };

    case 'APPEND_MESSAGE':
      return {
        ...state,
        [action.payload.conversationId]: [
          ...(state[action.payload.conversationId] ?? []),
          action.payload,
        ],
      };

    default:
      return state;
  }
}
