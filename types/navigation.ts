// Typed route params for useLocalSearchParams across the app.
// These mirror the actual file-system routes in app/.

export type EventDetailParams = { id: string };
export type EventChatParams = { id: string };
export type ReportParams = {
  targetType: string;
  targetId: string;
  targetLabel: string;
};
export type OnboardingProfileParams = { email: string };
