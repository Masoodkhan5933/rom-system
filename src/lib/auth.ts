/** @deprecated Custom JWT auth removed — Supabase Auth is used. */
export const SESSION_COOKIE = 'sb-session-legacy';

export async function verifySessionToken(): Promise<null> {
  return null;
}

export async function createSessionToken(): Promise<string> {
  throw new Error('Use Supabase Auth');
}

export async function setSessionCookie(): Promise<void> {
  throw new Error('Use Supabase Auth');
}

export async function clearSessionCookie(): Promise<void> {
  throw new Error('Use Supabase Auth');
}

export async function getSession(): Promise<null> {
  return null;
}
