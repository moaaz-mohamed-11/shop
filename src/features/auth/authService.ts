import type { AuthError, Session } from '@supabase/supabase-js';
import { supabase } from '@lib/supabase';

const FRIENDLY: Record<string, string> = {
  invalid_credentials: 'Email or password is incorrect.',
  email_not_confirmed: 'Please confirm your email before signing in.',
  user_already_registered: 'An account with this email already exists.',
  user_already_exists: 'An account with this email already exists.',
  email_address_invalid: 'Enter a valid email address.',
  weak_password: 'Password is too weak. Use at least 8 characters.',
  same_password: 'New password must be different from the old one.',
  over_email_send_rate_limit: 'Too many emails sent. Try again in a minute.',
  over_request_rate_limit: 'Too many attempts. Try again shortly.',
};

export function friendlyAuthError(error: AuthError | Error | null | undefined): string {
  if (!error) return 'Something went wrong. Try again.';
  const code = (error as AuthError).code;
  if (code && FRIENDLY[code]) return FRIENDLY[code];
  const msg = error.message?.toLowerCase() ?? '';
  if (msg.includes('invalid login')) return FRIENDLY.invalid_credentials;
  if (msg.includes('already registered') || msg.includes('already exists')) return FRIENDLY.user_already_registered;
  if (msg.includes('confirm')) return FRIENDLY.email_not_confirmed;
  if (msg.includes('network')) return 'Network error. Check your connection.';
  return error.message || 'Something went wrong. Try again.';
}

export async function signIn(email: string, password: string): Promise<Session> {
  const { data, error } = await supabase.auth.signInWithPassword({
    email: email.trim(),
    password,
  });
  if (error) throw error;
  if (!data.session) throw new Error('Sign-in succeeded but no session was returned.');
  return data.session;
}

export async function signUp(email: string, password: string): Promise<{ needsEmailConfirmation: boolean }> {
  const { data, error } = await supabase.auth.signUp({
    email: email.trim(),
    password,
  });
  if (error) throw error;
  return { needsEmailConfirmation: !data.session };
}

export async function sendPasswordReset(email: string): Promise<void> {
  const { error } = await supabase.auth.resetPasswordForEmail(email.trim());
  if (error) throw error;
}

export async function signOut(): Promise<void> {
  const { error } = await supabase.auth.signOut();
  if (error) throw error;
}
