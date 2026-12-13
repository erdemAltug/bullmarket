import { eq } from 'drizzle-orm';
import { NextResponse } from 'next/server';
import { getDb, isDatabaseConfigured } from '@/db';
import { digestSubscriptions } from '@/db/schema';
import { captureServerEvent } from '@/lib/analytics-server';
import { isEmailConfigured, sendDigestConfirmEmail } from '@/lib/email/resend';
import { SITE_URL } from '@/lib/seo/symbols';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

const EMAIL = /^[^\s@]{1,64}@[^\s@]{1,190}\.[a-z]{2,24}$/i;
/** Don't resend a confirmation to the same address more often than this. */
const RESEND_GAP_MS = 10 * 60_000;
const IP_LIMIT = 5;
const IP_WINDOW_MS = 60 * 60_000;
const ipHits = new Map<string, number[]>();

function rateLimited(ip: string): boolean {
  const now = Date.now();
  const hits = (ipHits.get(ip) ?? []).filter((t) => now - t < IP_WINDOW_MS);
  hits.push(now);
  ipHits.set(ip, hits);
  if (ipHits.size > 5_000) ipHits.clear();
  return hits.length > IP_LIMIT;
}

/** E-mail-only rows share the table with account rows under a synthetic key. */
function emailOnlyKey(email: string) {
  return `email:${email}`;
}

/**
 * E-mail-only morning digest signup (no account). Double opt-in: the row
 * stays inactive until the link in the confirmation mail is clicked.
 */
export async function POST(req: Request) {
  let body: { email?: string; source?: string; website?: string } = {};
  try {
    body = (await req.json()) as typeof body;
  } catch {
    /* empty body */
  }
  // Honeypot: real users never fill the hidden field.
  if (body.website) return NextResponse.json({ success: true, data: { status: 'sent' } });

  const email = (body.email ?? '').trim().toLowerCase();
  if (!EMAIL.test(email)) {
    return NextResponse.json(
      { success: false, error: 'Geçerli bir e-posta adresi yaz.' },
      { status: 400 }
    );
  }
  const ip = req.headers.get('x-forwarded-for')?.split(',')[0]?.trim() || 'local';
  if (rateLimited(ip)) {
    return NextResponse.json(
      { success: false, error: 'Çok fazla deneme. Biraz sonra tekrar dene.' },
      { status: 429 }
    );
  }
  if (!isDatabaseConfigured()) {
    return NextResponse.json({ success: false, error: 'Şu an kaydedilemedi.' }, { status: 503 });
  }

  const db = getDb();
  const source = (body.source ?? 'unknown').slice(0, 40);

  // Already receiving it (via an account or an earlier confirmed signup)?
  const existing = await db
    .select({
      userId: digestSubscriptions.userId,
      active: digestSubscriptions.active,
      token: digestSubscriptions.token,
      lastSentAt: digestSubscriptions.lastSentAt,
    })
    .from(digestSubscriptions)
    .where(eq(digestSubscriptions.email, email));
  if (existing.some((r) => r.active)) {
    return NextResponse.json({ success: true, data: { status: 'already' } });
  }

  const key = emailOnlyKey(email);
  const own = existing.find((r) => r.userId === key);
  if (own?.lastSentAt && Date.now() - own.lastSentAt.getTime() < RESEND_GAP_MS) {
    return NextResponse.json({ success: true, data: { status: 'sent' } });
  }

  const [row] = await db
    .insert(digestSubscriptions)
    .values({ userId: key, email, active: false, lastSentAt: new Date() })
    .onConflictDoUpdate({
      target: digestSubscriptions.userId,
      set: { lastSentAt: new Date() },
    })
    .returning({ token: digestSubscriptions.token });

  const confirmUrl = `${SITE_URL}/api/digest/confirm?token=${row.token}`;
  const sent = await sendDigestConfirmEmail({ to: email, confirmUrl });
  await captureServerEvent('digest_email_signup', 'bullsye-server', { source, sent: sent.ok });

  if (!sent.ok && isEmailConfigured()) {
    return NextResponse.json(
      { success: false, error: 'Onay e-postası gönderilemedi. Biraz sonra tekrar dene.' },
      { status: 502 }
    );
  }
  return NextResponse.json({
    success: true,
    data: {
      status: 'sent',
      // Local dev has no mail provider: hand back the link so the flow is testable.
      ...(process.env.NODE_ENV !== 'production' && !isEmailConfigured()
        ? { devConfirmUrl: confirmUrl.replace(SITE_URL, '') }
        : {}),
    },
  });
}
