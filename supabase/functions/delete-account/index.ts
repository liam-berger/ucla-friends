declare const Deno: {
  env: {
    get(key: string): string | undefined;
  };
  serve(handler: (req: Request) => Response | Promise<Response>): void;
};

type SupabaseUser = {
  id: string;
};

type EventRow = {
  id: string;
  host_id: string;
  attendee_ids: string[];
  attendees: string[];
};

type StorageObjectRow = {
  name: string;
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

function serviceHeaders(extra?: Record<string, string>): HeadersInit {
  return {
    apikey: serviceRoleKey,
    Authorization: `Bearer ${serviceRoleKey}`,
    "Content-Type": "application/json",
    ...extra
  };
}

function restUrl(path: string): string {
  return `${supabaseUrl}/rest/v1/${path}`;
}

function storageUrl(path: string): string {
  return `${supabaseUrl}/storage/v1/${path}`;
}

async function readJson<T>(response: Response, context: string): Promise<T> {
  if (!response.ok) {
    const body = await response.text();
    throw new Error(`${context} failed (${response.status}): ${body}`);
  }

  const text = await response.text();
  return text ? JSON.parse(text) as T : undefined as T;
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

async function loadEvents(): Promise<EventRow[]> {
  const response = await fetch(restUrl("events?select=id,host_id,attendee_ids,attendees"), {
    headers: serviceHeaders()
  });
  return readJson<EventRow[]>(response, "Load events");
}

async function deleteRows(table: string, query: string): Promise<void> {
  const response = await fetch(restUrl(`${table}?${query}`), {
    method: "DELETE",
    headers: serviceHeaders({ Prefer: "return=minimal" })
  });
  await readJson<unknown>(response, `Delete ${table}`);
}

async function updateEventAttendees(event: EventRow, userId: string): Promise<void> {
  const nextAttendeeIds: string[] = [];
  const nextAttendees: string[] = [];

  event.attendee_ids.forEach((attendeeId, index) => {
    if (attendeeId === userId) return;
    nextAttendeeIds.push(attendeeId);
    nextAttendees.push(event.attendees[index] ?? "Bruin");
  });

  const response = await fetch(restUrl(`events?id=eq.${encodeURIComponent(event.id)}`), {
    method: "PATCH",
    headers: serviceHeaders({ Prefer: "return=minimal" }),
    body: JSON.stringify({
      attendee_ids: nextAttendeeIds,
      attendees: nextAttendees
    })
  });
  await readJson<unknown>(response, "Remove account from joined event");
}

async function deleteStorageFolder(bucket: string, userId: string): Promise<void> {
  const listResponse = await fetch(storageUrl(`object/list/${bucket}`), {
    method: "POST",
    headers: serviceHeaders(),
    body: JSON.stringify({
      prefix: `${userId}/`,
      limit: 1000,
      offset: 0
    })
  });

  if (!listResponse.ok) {
    console.error(`List ${bucket} storage failed`, await listResponse.text());
    return;
  }

  const objects = await listResponse.json() as StorageObjectRow[];
  const prefixes = objects
    .map((object) => object.name.includes("/") ? object.name : `${userId}/${object.name}`)
    .filter((name) => name !== `${userId}/`);

  if (prefixes.length === 0) return;

  const deleteResponse = await fetch(storageUrl(`object/${bucket}`), {
    method: "DELETE",
    headers: serviceHeaders(),
    body: JSON.stringify({ prefixes })
  });

  if (!deleteResponse.ok) {
    console.error(`Delete ${bucket} storage failed`, await deleteResponse.text());
  }
}

async function deleteAuthUser(userId: string): Promise<void> {
  const response = await fetch(`${supabaseUrl}/auth/v1/admin/users/${encodeURIComponent(userId)}`, {
    method: "DELETE",
    headers: serviceHeaders()
  });
  await readJson<unknown>(response, "Delete auth user");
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

    const actor = await getActor(req.headers.get("authorization"));
    const events = await loadEvents();
    const hostedEvents = events.filter((event) => event.host_id === actor.id);
    const joinedEvents = events.filter((event) => (
      event.host_id !== actor.id && event.attendee_ids.includes(actor.id)
    ));

    await Promise.all([
      deleteStorageFolder("profile-images", actor.id),
      deleteStorageFolder("event-images", actor.id),
      deleteStorageFolder("message-images", actor.id)
    ]);

    for (const event of hostedEvents) {
      await deleteRows("messages", `conversation_id=eq.${encodeURIComponent(`event-${event.id}`)}`);
      await deleteRows("events", `id=eq.${encodeURIComponent(event.id)}`);
    }

    for (const event of joinedEvents) {
      await updateEventAttendees(event, actor.id);
    }

    await Promise.all([
      deleteRows("messages", `sender_id=eq.${encodeURIComponent(actor.id)}`),
      deleteRows("saved_events", `user_id=eq.${encodeURIComponent(actor.id)}`),
      deleteRows("push_tokens", `user_id=eq.${encodeURIComponent(actor.id)}`),
      deleteRows("analytics_events", `user_id=eq.${encodeURIComponent(actor.id)}`),
      deleteRows("notification_events", `recipient_id=eq.${encodeURIComponent(actor.id)}`),
      deleteRows("notification_events", `actor_id=eq.${encodeURIComponent(actor.id)}`),
      deleteRows("moderation_entries", `submitted_by=eq.${encodeURIComponent(actor.id)}`),
      deleteRows("moderation_entries", `target_type=eq.user&target_id=eq.${encodeURIComponent(actor.id)}`),
      deleteRows("blocked_users", `blocker_id=eq.${encodeURIComponent(actor.id)}`),
      deleteRows("blocked_users", `blocked_id=eq.${encodeURIComponent(actor.id)}`)
    ]);

    await deleteRows("profiles", `id=eq.${encodeURIComponent(actor.id)}`);
    await deleteAuthUser(actor.id);

    return jsonResponse({ deleted: true });
  } catch (error) {
    return jsonResponse({
      error: error instanceof Error ? error.message : "Unknown account deletion error"
    }, 400);
  }
});
