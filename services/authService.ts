import * as Linking from 'expo-linking';
import { isSupabaseEnabled } from '../constants/Config';
import { supabase } from './supabase';

export type AuthResult =
  | { success: true; verificationSent: boolean; userId?: string }
  | { success: false; error: string };

/**
 * Maps raw Supabase / network error strings to user-facing messages.
 * Keeps implementation errors out of the UI.
 */
function mapAuthError(message: string): string {
  const lower = message.toLowerCase();
  if (
    lower.includes('network') ||
    lower.includes('fetch') ||
    lower.includes('failed to fetch') ||
    lower.includes('timeout') ||
    lower.includes('aborted') ||
    lower.includes('econnrefused')
  ) {
    return 'No internet connection. Please check your network and try again.';
  }
  if (
    lower.includes('invalid login') ||
    lower.includes('invalid credentials') ||
    lower.includes('email not confirmed') ||
    lower.includes('invalid email or password')
  ) {
    return 'Incorrect email or password. Please try again.';
  }
  if (lower.includes('already registered') || lower.includes('user already exists')) {
    return 'An account with this email already exists. Try logging in instead.';
  }
  if (lower.includes('rate') || lower.includes('too many') || lower.includes('overload') || lower.includes('503')) {
    return 'The server is busy. Please wait a moment and try again.';
  }
  if (lower.includes('password') && lower.includes('least')) {
    return 'Password must be at least 8 characters.';
  }
  return message || 'Something went wrong. Please try again.';
}

export async function signUpWithEmail(email: string, password: string): Promise<AuthResult> {
  if (!isSupabaseEnabled || !supabase) {
    // Local-only mode — no real auth, no verification email
    return { success: true, verificationSent: false };
  }

  try {
    // emailRedirectTo points back into the app so the verification link opens it
    const redirectTo = Linking.createURL('/auth/callback');
    const { data, error } = await supabase.auth.signUp({
      email,
      password,
      options: { emailRedirectTo: redirectTo },
    });

    if (error) {
      return { success: false, error: mapAuthError(error.message) };
    }

    return { success: true, verificationSent: true, userId: data.user?.id };
  } catch (err) {
    const msg = err instanceof Error ? err.message : 'Unknown error';
    return { success: false, error: mapAuthError(msg) };
  }
}

export async function signInWithEmail(email: string, password: string): Promise<AuthResult> {
  if (!isSupabaseEnabled || !supabase) {
    // Local-only mode — treat as successful auth; profile setup follows
    return { success: true, verificationSent: false };
  }

  try {
    const { data, error } = await supabase.auth.signInWithPassword({ email, password });

    if (error) {
      return { success: false, error: mapAuthError(error.message) };
    }

    return { success: true, verificationSent: false, userId: data.user?.id };
  } catch (err) {
    const msg = err instanceof Error ? err.message : 'Unknown error';
    return { success: false, error: mapAuthError(msg) };
  }
}

/**
 * Signs out from Supabase best-effort. Never throws — callers must always
 * clear local state (resetOnboarding + setUser(null)) regardless of outcome.
 */
export async function signOut(): Promise<void> {
  if (!isSupabaseEnabled || !supabase) return;
  try {
    await supabase.auth.signOut();
  } catch {
    // Remote sign-out failed (e.g. offline). Local state will still be
    // cleared by the caller, so the user is effectively signed out locally.
  }
}
