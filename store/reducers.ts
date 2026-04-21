import { ChatMessage, EventItem, MessageStatus } from '../types/models';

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
  | { type: 'PREPEND_MESSAGES'; conversationId: string; payload: ChatMessage[] }
  | { type: 'APPEND_MESSAGE'; payload: ChatMessage }
  | { type: 'UPDATE_MESSAGE_STATUS'; conversationId: string; messageId: string; status: MessageStatus };

export type ChatState = Record<string, ChatMessage[]>;

export function chatReducer(state: ChatState, action: ChatAction): ChatState {
  switch (action.type) {
    case 'SET_MESSAGES':
      return { ...state, [action.conversationId]: action.payload };

    case 'PREPEND_MESSAGES':
      return {
        ...state,
        [action.conversationId]: [
          ...action.payload,
          ...(state[action.conversationId] ?? []),
        ],
      };

    case 'APPEND_MESSAGE':
      return {
        ...state,
        [action.payload.conversationId]: [
          ...(state[action.payload.conversationId] ?? []),
          action.payload,
        ],
      };

    case 'UPDATE_MESSAGE_STATUS': {
      const msgs = state[action.conversationId];
      if (!msgs) return state;
      return {
        ...state,
        [action.conversationId]: msgs.map((m) =>
          m.id === action.messageId ? { ...m, status: action.status } : m
        ),
      };
    }

    default:
      return state;
  }
}
