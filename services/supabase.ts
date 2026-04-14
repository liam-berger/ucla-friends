import { createClient, SupabaseClient } from '@supabase/supabase-js';
import { isSupabaseEnabled, SUPABASE_ANON_KEY, SUPABASE_URL } from '../constants/Config';

let _client: SupabaseClient | null = null;

if (isSupabaseEnabled) {
  _client = createClient(SUPABASE_URL, SUPABASE_ANON_KEY);
}

export const supabase: SupabaseClient | null = _client;
