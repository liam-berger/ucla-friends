import type { UserProfile } from "../types";

const DEFAULT_ABOUT =
  "UCLA student looking for low-pressure plans, good conversations, and new campus friends.";
export const DEFAULT_PROFILE_RATING = 5;

function toTitleCase(input: string): string {
  return input
    .split(" ")
    .filter(Boolean)
    .map((part) => part.charAt(0).toUpperCase() + part.slice(1))
    .join(" ");
}

export function buildDisplayNameFromEmail(email: string): string {
  const localPart = email.trim().toLowerCase().split("@")[0] ?? "bruin";
  return toTitleCase(localPart.replace(/[._-]+/g, " "));
}

export function buildDefaultProfile(userId: string, email: string): UserProfile {
  return {
    id: userId,
    displayName: buildDisplayNameFromEmail(email),
    year: "UCLA Student",
    pfpUrl: "",
    about: DEFAULT_ABOUT,
    rating: DEFAULT_PROFILE_RATING
  };
}

export function normalizeProfileRating(rating?: number | null): number {
  if (rating === undefined || rating === null) return DEFAULT_PROFILE_RATING;

  // 4.8 was the prototype-only seed value before ratings were user-facing.
  return rating === 4.8 ? DEFAULT_PROFILE_RATING : rating;
}
