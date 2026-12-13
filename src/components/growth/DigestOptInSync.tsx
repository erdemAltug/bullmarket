'use client';

import { useEffect } from 'react';
import { authClient } from '@/lib/auth/client';
import { flushDigestOptIn } from '@/lib/growth/digest-optin';

/** Finishes the signup digest opt-in after the Google redirect lands. */
export function DigestOptInSync() {
  const { data: session } = authClient.useSession();
  const userId = session?.user?.id;
  useEffect(() => {
    if (userId) void flushDigestOptIn('signup');
  }, [userId]);
  return null;
}
