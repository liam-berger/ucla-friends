type PushType = "message" | "event_join" | "event_update";

declare const Deno: {
  env: {
    get(key: string): string | undefined;
  };
  serve(handler: (req: Request) => Response | Promise<Response>): void;
};

type PushRequest = {
  type?: PushType;
  eventId?: string;
  messageId?: string | null;
};

type SupabaseUser = {
  id: string;
};

type EventRow = {
  id: string;
  title: string;
  host_id: string;
  host_name: string;
  attendee_ids: string[];
  attendees: string[];
};

type MessageRow = {
  id: string;
  sender: string;
  text: string;
};

type PushTokenRow = {
  user_id: string;
  expo_push_token: string;
};

type BlockedUserRow = {
  blocker_id: string;
};

const supabaseUrl = Deno.env.get("SUPABASE_URL") ?? "";
const serviceRoleKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY") ?? "";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
  "Access-Control-Allow-Methods": "POST, OPTIONS"
};

function jsonResponse(body: unknown, status = 200): Response {
  return new Response(JSON.stringify(body), {
    status,
    headers: {
      ...corsHeaders,
      "Content-Type": "application/json"
    }
  });
}

function serviceHeaders(): HeadersInit {
  return {
    apikey: serviceRoleKey,
    Authorization: `Bearer ${serviceRoleKey}`,
    "Content-Type": "application/json"
  };
}

function restUrl(path: string): string {
  return `${supabaseUrl}/rest/v1/${path}`;
}

async function readJson<T>(response: Response, context: string): Promise<T> {
  if (!response.ok) {
    const body = await response.text();
    throw new Error(`${context} failed (${response.status}): ${body}`);
  }

  return response.json() as Promise<T>;
}

async function getActor(authHeader: string | null): Promise<SupabaseUser> {
  if (!authHeader) throw new Error("Missing authorization header");

  const response = await fetch(`${supabaseUrl}/auth/v1/user`, {
    headers: {
      apikey: serviceRoleKey,
      Authorization: authHeader
    }
  });

  return readJson<SupabaseUser>(response, "Load actor");
}

async function loadEvent(eventId: string): Promise<EventRow> {
  const response = await fetch(
    restUrl(`events?id=eq.${encodeURIComponent(eventId)}&select=id,title,host_id,host_name,attendee_ids,attendees&limit=1`),
    {
      headers: serviceHeaders()
    }
  );
  const rows = await readJson<EventRow[]>(response, "Load event");
  if (!rows[0]) throw new Error("Event not found");
  return rows[0];
}

async function loadMessage(messageId?: string | null): Promise<MessageRow | null> {
  if (!messageId) return null;

  const response = await fetch(
    restUrl(`messages?id=eq.${encodeURIComponent(messageId)}&select=id,sender,text&limit=1`),
    {
      headers: serviceHeaders()
    }
  );
  const rows = await readJson<MessageRow[]>(response, "Load message");
  return rows[0] ?? null;
}

async function loadPushTokens(userIds: string[]): Promise<PushTokenRow[]> {
  const uniqueUserIds = [...new Set(userIds)].filter(Boolean);
  if (uniqueUserIds.length === 0) return [];

  const encodedIds = uniqueUserIds.map((id) => `"${id.replace(/"/g, '\\"')}"`).join(",");
  const response = await fetch(
    restUrl(`push_tokens?user_id=in.(${encodedIds})&enabled=eq.true&select=user_id,expo_push_token`),
    {
      headers: serviceHeaders()
    }
  );
  return readJson<PushTokenRow[]>(response, "Load push tokens");
}

async function loadUsersBlockingActor(userIds: string[], actorId: string): Promise<string[]> {
  const uniqueUserIds = [...new Set(userIds)].filter(Boolean);
  if (uniqueUserIds.length === 0) return [];

  const encodedIds = uniqueUserIds.map((id) => `"${id.replace(/"/g, '\\"')}"`).join(",");
  const response = await fetch(
    restUrl(`blocked_users?blocker_id=in.(${encodedIds})&blocked_id=eq.${encodeURIComponent(actorId)}&select=blocker_id`),
    {
      headers: serviceHeaders()
    }
  );
  const rows = await readJson<BlockedUserRow[]>(response, "Load blocked users");
  return rows.map((row) => row.blocker_id);
}

function assertActorCanNotify(type: PushType, actorId: string, event: EventRow): void {
  const actorIsAttendee = event.attendee_ids.includes(actorId);
  const actorIsHost = event.host_id === actorId;

  if (type === "event_update" && !actorIsHost) {
    throw new Error("Only the host can send event update notifications");
  }

  if ((type === "message" || type === "event_join") && !actorIsAttendee) {
    throw new Error("Only event attendees can send this notification");
  }
}

function recipientsFor(type: PushType, actorId: string, event: EventRow): string[] {
  if (type === "event_join") {
    return event.host_id === actorId ? [] : [event.host_id];
  }

  return event.attendee_ids.filter((id) => id !== actorId);
}

function pushContent(type: PushType, event: EventRow, message: MessageRow | null) {
  if (type === "message") {
    return {
      title: event.title,
      body: `${message?.sender ?? "Someone"} sent a new message.`,
      screen: "messages"
    };
  }

  if (type === "event_join") {
    return {
      title: "New event join",
      body: `A Bruin joined ${event.title}.`,
      screen: "eventDetail"
    };
  }

  return {
    title: "Event updated",
    body: `${event.title} was updated by the host.`,
    screen: "eventDetail"
  };
}

async function recordNotificationEvents(rows: Array<Record<string, unknown>>): Promise<void> {
  if (rows.length === 0) return;

  const response = await fetch(restUrl("notification_events"), {
    method: "POST",
    headers: {
      ...serviceHeaders(),
      Prefer: "return=minimal"
    },
    body: JSON.stringify(rows)
  });

  if (!response.ok) {
    console.error("Record notification events failed", await response.text());
  }
}

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response("ok", { headers: corsHeaders });
  }

  if (req.method !== "POST") {
    return jsonResponse({ error: "Method not allowed" }, 405);
  }

  try {
    if (!supabaseUrl || !serviceRoleKey) {
      throw new Error("Missing Supabase function environment variables");
    }

    const payload = await req.json() as PushRequest;
    if (!payload.type || !payload.eventId) {
      return jsonResponse({ error: "type and eventId are required" }, 400);
    }

    const actor = await getActor(req.headers.get("authorization"));
    const event = await loadEvent(payload.eventId);
    const message = await loadMessage(payload.messageId);
    assertActorCanNotify(payload.type, actor.id, event);

    const initialRecipientIds = recipientsFor(payload.type, actor.id, event);
    const blockingRecipientIds = await loadUsersBlockingActor(initialRecipientIds, actor.id);
    const recipientIds = initialRecipientIds.filter((recipientId) => !blockingRecipientIds.includes(recipientId));
    const tokens = await loadPushTokens(recipientIds);

    if (tokens.length === 0) {
      await recordNotificationEvents(recipientIds.map((recipientId) => ({
        recipient_id: recipientId,
        actor_id: actor.id,
        type: payload.type,
        event_id: event.id,
        message_id: payload.messageId ?? null,
        status: "skipped",
        error: "No enabled push token"
      })));

      return jsonResponse({ sent: 0, skipped: recipientIds.length });
    }

    const content = pushContent(payload.type, event, message);
    const pushPayloads = tokens.map((token) => ({
      to: token.expo_push_token,
      sound: "default",
      title: content.title,
      body: content.body,
      data: {
        type: payload.type,
        screen: content.screen,
        eventId: event.id,
        messageId: payload.messageId ?? null
      }
    }));

    const expoResponse = await fetch("https://exp.host/--/api/v2/push/send", {
      method: "POST",
      headers: {
        "Content-Type": "application/json"
      },
      body: JSON.stringify(pushPayloads)
    });

    const expoBody = await expoResponse.json().catch(() => ({}));
    const status = expoResponse.ok ? "sent" : "failed";
    await recordNotificationEvents(tokens.map((token) => ({
      recipient_id: token.user_id,
      actor_id: actor.id,
      type: payload.type,
      event_id: event.id,
      message_id: payload.messageId ?? null,
      status,
      error: expoResponse.ok ? null : JSON.stringify(expoBody),
      sent_at: expoResponse.ok ? new Date().toISOString() : null
    })));

    return jsonResponse({
      sent: expoResponse.ok ? tokens.length : 0,
      failed: expoResponse.ok ? 0 : tokens.length,
      expo: expoBody
    }, expoResponse.ok ? 200 : 502);
  } catch (error) {
    return jsonResponse({
      error: error instanceof Error ? error.message : "Unknown push error"
    }, 400);
  }
});
