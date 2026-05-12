import type { UserProfile } from "../types";

export function getProfileImageUri(profile: UserProfile): string {
  if (profile.pfpUrl.trim()) return profile.pfpUrl;

  const seed = encodeURIComponent(profile.id || profile.displayName || "bruin");
  return `https://api.dicebear.com/9.x/thumbs/png?seed=${seed}&backgroundColor=f6c7a5,d8e7cf,c7ddeb,ece2d1`;
}
