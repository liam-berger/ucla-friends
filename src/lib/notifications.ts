import Constants from "expo-constants";
import * as Device from "expo-device";
import * as Notifications from "expo-notifications";
import { Platform } from "react-native";

export type NotificationRegistrationResult = {
  status: "registered" | "denied" | "unsupported" | "error";
  message: string;
  token?: string;
  platform: string;
  deviceName: string;
};

export type NotificationRoute = {
  screen: "messages" | "eventDetail";
  eventId: string;
};

type NotificationData = {
  screen?: unknown;
  eventId?: unknown;
};

Notifications.setNotificationHandler({
  handleNotification: async () => ({
    shouldPlaySound: false,
    shouldSetBadge: true,
    shouldShowBanner: true,
    shouldShowList: true
  })
});

function getProjectId(): string | undefined {
  const expoExtra = Constants.expoConfig?.extra as { eas?: { projectId?: string } } | undefined;
  return Constants.easConfig?.projectId ?? expoExtra?.eas?.projectId;
}

function getDeviceName(): string {
  return Device.deviceName ?? Device.modelName ?? `${Platform.OS} device`;
}

function routeFromData(data: NotificationData): NotificationRoute | null {
  if (typeof data.eventId !== "string") return null;

  return {
    screen: data.screen === "messages" ? "messages" : "eventDetail",
    eventId: data.eventId
  };
}

function routeFromResponse(response: Notifications.NotificationResponse): NotificationRoute | null {
  const data = response.notification.request.content.data as NotificationData;
  return routeFromData(data);
}

export async function registerForBetaPushNotifications(): Promise<NotificationRegistrationResult> {
  const platform = Platform.OS;
  const deviceName = getDeviceName();

  if (platform === "web") {
    return {
      status: "unsupported",
      message: "Push notifications need an iPhone development build, not web.",
      platform,
      deviceName
    };
  }

  if (!Device.isDevice) {
    return {
      status: "unsupported",
      message: "Push notifications must be tested on a physical iPhone.",
      platform,
      deviceName
    };
  }

  try {
    if (platform === "android") {
      await Notifications.setNotificationChannelAsync("friends-ucla-beta", {
        name: "Friends UCLA beta",
        importance: Notifications.AndroidImportance.DEFAULT
      });
    }

    const existingPermission = await Notifications.getPermissionsAsync();
    const finalPermission = existingPermission.granted
      ? existingPermission
      : await Notifications.requestPermissionsAsync();

    if (!finalPermission.granted) {
      return {
        status: "denied",
        message: "Notifications are off for this device. You can still use the app normally.",
        platform,
        deviceName
      };
    }

    const projectId = getProjectId();
    if (!projectId) {
      return {
        status: "error",
        message: "Missing EAS projectId. Run EAS project setup before testing push.",
        platform,
        deviceName
      };
    }

    const token = (await Notifications.getExpoPushTokenAsync({ projectId })).data;
    return {
      status: "registered",
      message: "Notifications are enabled for this beta build.",
      token,
      platform,
      deviceName
    };
  } catch (error) {
    return {
      status: "error",
      message: error instanceof Error ? error.message : "Could not enable notifications.",
      platform,
      deviceName
    };
  }
}

export function setNotificationBadgeCount(count: number): void {
  void Notifications.setBadgeCountAsync(Math.max(0, count)).catch(() => {
    // Badges are best-effort and unavailable on some dev targets.
  });
}

export function listenForNotificationRoutes(onRoute: (route: NotificationRoute) => void): () => void {
  const lastResponse = Notifications.getLastNotificationResponse();
  const initialRoute = lastResponse ? routeFromResponse(lastResponse) : null;
  if (initialRoute) {
    onRoute(initialRoute);
    Notifications.clearLastNotificationResponse();
  }

  const subscription = Notifications.addNotificationResponseReceivedListener((response) => {
    const route = routeFromResponse(response);
    if (route) onRoute(route);
  });

  return () => {
    subscription.remove();
  };
}
