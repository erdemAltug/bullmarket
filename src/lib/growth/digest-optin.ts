'use client';

import { trackEvent } from '@/lib/analytics';

const KEY = 'bullsye_digest_optin';

/** Remember the signup checkbox across the Google OAuth redirect. */
export function rememberDigestOptIn(on: boolean) {
  try {
    if (on) localStorage.setItem(KEY, String(Date.now()));
    else localStorage.removeItem(KEY);
  } catch {
    /* private mode */
  }
}

let inFlight = false;

/**
 * Turns the morning digest on for the just-signed-up user, once.
 * Safe to call on every session change: it only acts while the flag is set.
 */
export async function flushDigestOptIn(source: string): Promise<boolean> {
  let pending: string | null = null;
  try {
    pending = localStorage.getItem(KEY);
  } catch {
    return false;
  }
  if (!pending || inFlight) return false;
  // A flag older than a day is a stale abandoned signup, not consent for now.
  if (Date.now() - Number(pending) > 86_400_000) {
    rememberDigestOptIn(false);
    return false;
  }
  inFlight = true;
  try {
    const res = await fetch('/api/digest', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ active: true }),
    });
    if (!res.ok) return false;
    rememberDigestOptIn(false);
    trackEvent('digest_subscribe', { source });
    return true;
  } catch {
    return false;
  } finally {
    inFlight = false;
  }
}
