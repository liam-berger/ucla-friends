import { UserProfile } from '../types/models';
import { isSupabaseEnabled } from '../constants/Config';
import { supabase } from './supabase';

/**
 * Upsert a profile to Supabase. Best-effort — fails silently if the
 * `profiles` table doesn't exist or the network is down.
 */
export async function upsertProfile(profile: UserProfile): Promise<void> {
  if (!isSupabaseEnabled || !supabase) return;
  try {
    await supabase.from('profiles').upsert({
      id: profile.id,
      display_name: profile.displayName,
      year: profile.year,
      email: profile.email,
      bio: profile.bio ?? '',
      pfp_url: profile.pfpUrl ?? null,
    });
  } catch {
    // Non-fatal: profile is also persisted locally in AsyncStorage
  }
}

/**
 * Fetch a profile from Supabase by email. Returns null when:
 *  - Supabase is disabled / offline
 *  - The `profiles` table doesn't exist
 *  - No matching row is found
 */
export async function fetchProfileByEmail(email: string): Promise<UserProfile | null> {
  if (!isSupabaseEnabled || !supabase) return null;
  try {
    const { data, error } = await supabase
      .from('profiles')
      .select('*')
      .eq('email', email)
      .maybeSingle();

    if (error || !data) return null;

    return {
      id: data.id as string,
      displayName: (data.display_name as string) ?? '',
      year: (data.year as string) ?? '',
      email: (data.email as string) ?? email,
      bio: (data.bio as string) ?? '',
      pfpUrl: (data.pfp_url as string) ?? undefined,
    };
  } catch {
    return null;
  }
}
