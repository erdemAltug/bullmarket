'use client';

import { useState } from 'react';
import { Loader2, MailCheck } from 'lucide-react';
import { trackEvent } from '@/lib/analytics';
import { cn } from '@/lib/utils';

export const DIGEST_SUBSCRIBED_KEY = 'bullsye_digest_email_subscribed';

type Status = 'idle' | 'sending' | 'sent' | 'already' | 'error';

/** One-field, no-password signup for the weekday 08:30 digest (double opt-in). */
export function DigestEmailForm({
  source,
  className,
  onDone,
}: {
  source: string;
  className?: string;
  onDone?: () => void;
}) {
  const [email, setEmail] = useState('');
  const [website, setWebsite] = useState('');
  const [status, setStatus] = useState<Status>('idle');
  const [error, setError] = useState('');
  const [devUrl, setDevUrl] = useState('');

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setStatus('sending');
    setError('');
    trackEvent('digest_form_submit', { source });
    try {
      const res = await fetch('/api/digest/subscribe', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, source, website }),
      });
      const j = (await res.json()) as {
        data?: { status: 'sent' | 'already'; devConfirmUrl?: string };
        error?: string;
      };
      if (!res.ok || !j.data) throw new Error(j.error || 'Kaydedilemedi');
      setStatus(j.data.status);
      setDevUrl(j.data.devConfirmUrl ?? '');
      trackEvent('digest_form_success', { source, status: j.data.status });
      try {
        localStorage.setItem(DIGEST_SUBSCRIBED_KEY, String(Date.now()));
      } catch {
        /* ignore */
      }
      onDone?.();
    } catch (err) {
      setStatus('error');
      setError(err instanceof Error ? err.message : 'Kaydedilemedi');
    }
  }

  if (status === 'sent' || status === 'already') {
    return (
      <div className={cn('flex items-start gap-2.5 text-sm', className)} role="status">
        <MailCheck className="mt-0.5 size-4 shrink-0 text-[var(--accent)]" />
        <p className="leading-snug text-[var(--foreground)]">
          {status === 'sent' ? (
            <>
              <strong className="font-semibold">Onay e-postası gönderildi.</strong>{' '}
              <span className="text-[var(--muted)]">
                Gelen kutundaki (gerekirse spam) bağlantıya tıkla; ilk özet sonraki iş günü 08:30’da gelir.
              </span>
              {devUrl ? (
                <a href={devUrl} className="ml-1 text-[var(--accent)] underline">
                  [dev: onayla]
                </a>
              ) : null}
            </>
          ) : (
            <>
              <strong className="font-semibold">Zaten abonesin.</strong>{' '}
              <span className="text-[var(--muted)]">Sabah özeti bu adrese gelmeye devam edecek.</span>
            </>
          )}
        </p>
      </div>
    );
  }

  return (
    <form onSubmit={(e) => void submit(e)} className={cn('space-y-1.5', className)}>
      <div className="flex gap-2">
        <label className="sr-only" htmlFor={`digest-email-${source}`}>
          E-posta adresin
        </label>
        <input
          id={`digest-email-${source}`}
          type="email"
          required
          autoComplete="email"
          inputMode="email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          placeholder="ornek@mail.com"
          className="min-w-0 flex-1 rounded-lg border border-[var(--border)] bg-[var(--surface)] px-3 py-2 text-sm text-[var(--foreground)] outline-none focus:border-[var(--accent)]/60"
        />
        {/* Honeypot for bots; hidden from people and screen readers. */}
        <input
          type="text"
          tabIndex={-1}
          autoComplete="off"
          aria-hidden
          value={website}
          onChange={(e) => setWebsite(e.target.value)}
          className="hidden"
          name="website"
        />
        <button
          type="submit"
          disabled={status === 'sending'}
          className="inline-flex shrink-0 items-center gap-1.5 rounded-lg bg-[var(--accent)] px-3.5 py-2 text-sm font-bold text-[#042f2e] transition hover:brightness-110 disabled:opacity-60"
        >
          {status === 'sending' ? <Loader2 className="size-4 animate-spin" /> : null}
          Ücretsiz al
        </button>
      </div>
      {status === 'error' ? (
        <p className="text-xs text-[var(--down)]">{error}</p>
      ) : (
        <p className="text-[11px] text-[var(--muted)]">
          Şifre yok, hesap yok. Her e-postada tek tıkla çıkış.{' '}
          <a href="/kvkk" target="_blank" rel="noreferrer" className="underline-offset-2 hover:underline">
            KVKK
          </a>
        </p>
      )}
    </form>
  );
}
