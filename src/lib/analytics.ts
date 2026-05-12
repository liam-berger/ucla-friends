import { isBackendConfigured, trackAnalyticsEvent } from "./backend";
import type { BetaAnalyticsEventName } from "../types";

type AnalyticsProperties = Record<string, string | number | boolean | null>;

export function trackBetaEvent(input: {
  userId?: string | null;
  eventName: BetaAnalyticsEventName;
  screen: string;
  targetId?: string;
  properties?: AnalyticsProperties;
}): void {
  if (!input.userId || !isBackendConfigured()) return;

  void trackAnalyticsEvent({
    userId: input.userId,
    eventName: input.eventName,
    screen: input.screen,
    targetId: input.targetId,
    properties: input.properties
  }).catch(() => {
    // Analytics must never block beta testers from using the app.
  });
}
