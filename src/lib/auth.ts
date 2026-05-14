import type { AuthChangeEvent, Session } from "@supabase/supabase-js";
import { supabase } from "./supabase";

function assertSupabase() {
  if (!supabase) {
    throw new Error("Supabase is not configured. Add EXPO_PUBLIC_SUPABASE_URL and EXPO_PUBLIC_SUPABASE_ANON_KEY.");
  }

  return supabase;
}

export function normalizeAuthErrorMessage(error: unknown): string {
  const message = error instanceof Error ? error.message : "Authentication failed.";

  if (message.includes("Invalid login credentials")) {
    return "Incorrect UCLA email or password.";
  }

  if (message.includes("Email not confirmed")) {
    return "Confirm your UCLA email before signing in.";
  }

  if (message.includes("User already registered")) {
    return "An account already exists for this UCLA email. Try signing in instead.";
  }

  return message;
}

export async function signInWithEmail(email: string, password: string) {
  return assertSupabase().auth.signInWithPassword({
    email: email.trim().toLowerCase(),
    password
  });
}

export async function signUpWithEmail(email: string, password: string) {
  return assertSupabase().auth.signUp({
    email: email.trim().toLowerCase(),
    password
  });
}

export async function resendConfirmationEmail(email: string) {
  return assertSupabase().auth.resend({
    type: "signup",
    email: email.trim().toLowerCase()
  });
}

export async function sendPasswordResetEmail(email: string) {
  return assertSupabase().auth.resetPasswordForEmail(email.trim().toLowerCase());
}

export async function signOut() {
  return assertSupabase().auth.signOut();
}

export async function getCurrentSession() {
  return assertSupabase().auth.getSession();
}

export function onAuthStateChange(callback: (event: AuthChangeEvent, session: Session | null) => void) {
  return assertSupabase().auth.onAuthStateChange(callback);
}
