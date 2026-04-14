import { isSupabaseEnabled } from '../constants/Config';
import { supabase } from './supabase';

export type AuthResult =
  | { success: true; verificationSent: boolean }
  | { success: false; error: string };

export async function signUpWithEmail(email: string, password: string): Promise<AuthResult> {
  if (!isSupabaseEnabled || !supabase) {
    // Local-only mode — no real auth, no verification email
    return { success: true, verificationSent: false };
  }

  const { error } = await supabase.auth.signUp({ email, password });

  if (error) {
    return { success: false, error: error.message };
  }

  return { success: true, verificationSent: true };
}

export async function signOut(): Promise<void> {
  if (!isSupabaseEnabled || !supabase) return;
  await supabase.auth.signOut();
}
