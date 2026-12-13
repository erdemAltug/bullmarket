import { eq } from 'drizzle-orm';
import { NextResponse } from 'next/server';
import { getDb, isDatabaseConfigured } from '@/db';
import { digestSubscriptions } from '@/db/schema';
import { captureServerEvent } from '@/lib/analytics-server';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

/** Double opt-in landing: the link from the confirmation e-mail. */
export async function GET(req: Request) {
  const token = new URL(req.url).searchParams.get('token');
  let ok = false;
  if (token && UUID.test(token) && isDatabaseConfigured()) {
    const rows = await getDb()
      .update(digestSubscriptions)
      .set({ active: true })
      .where(eq(digestSubscriptions.token, token))
      .returning({ token: digestSubscriptions.token });
    ok = rows.length > 0;
    if (ok) await captureServerEvent('digest_email_confirmed', 'bullsye-server', {});
  }
  return NextResponse.redirect(
    new URL(`/abonelik?durum=${ok ? 'onaylandi' : 'gecersiz'}`, req.url),
    303
  );
}
