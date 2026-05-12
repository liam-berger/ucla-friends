import { supabase } from "./supabase";

export type ImageBucket = "profile-images" | "event-images" | "message-images";

function assertSupabase() {
  if (!supabase) {
    throw new Error("Supabase is not configured. Add EXPO_PUBLIC_SUPABASE_URL and EXPO_PUBLIC_SUPABASE_ANON_KEY.");
  }

  return supabase;
}

function getExtension(uri: string): string {
  const cleanUri = uri.split("?")[0] ?? uri;
  const match = cleanUri.match(/\.([a-zA-Z0-9]+)$/);
  return match?.[1]?.toLowerCase() ?? "jpg";
}

function getContentType(extension: string): string {
  if (extension === "png") return "image/png";
  if (extension === "webp") return "image/webp";
  return "image/jpeg";
}

export async function uploadImageFromUri(
  bucket: ImageBucket,
  ownerId: string,
  uri: string
): Promise<string> {
  const client = assertSupabase();
  const extension = getExtension(uri);
  const response = await fetch(uri);
  const fileBody = await response.arrayBuffer();
  const path = `${ownerId}/${Date.now()}.${extension}`;

  const { error } = await client.storage.from(bucket).upload(path, fileBody, {
    contentType: getContentType(extension),
    upsert: true
  });

  if (error) throw error;

  const { data } = client.storage.from(bucket).getPublicUrl(path);
  return data.publicUrl;
}
