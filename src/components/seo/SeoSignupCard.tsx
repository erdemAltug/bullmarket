'use client';

import { useEffect, useRef } from 'react';
import { BellRing, Check } from 'lucide-react';
import { useAuthGate } from '@/components/auth/AuthGateProvider';
import { trackEvent } from '@/lib/analytics';
import { authClient } from '@/lib/auth/client';
import { cn } from '@/lib/utils';

type Props = {
  /** Analytics label: symbol, compare, dividend, target, blog, lesson, weekly. */
  where: string;
  /** Card headline, phrased around what this visitor came for. */
  title: string;
  /** Up to three concrete things the free account gives. */
  bullets?: string[];
  cta?: string;
  /** Optional ticker(s) for analytics. */
  symbol?: string;
  className?: string;
};

const DEFAULT_BULLETS = [
  'Fiyat ve skor alarmı e-postana gelsin',
  'Hafta içi 08:30’da günün en yüksek skorlu 5 hissesi e-postanda',
  'Listen her cihazda, ücretsiz ve kartsız',
];

/**
 * Search visitors land on content pages and leave; nothing asked them to
 * sign up. One calm, page-specific card, hidden for signed-in users.
 */
export function SeoSignupCard({
  where,
  title,
  bullets = DEFAULT_BULLETS,
  cta = 'Ücretsiz hesap aç',
  symbol,
  className,
}: Props) {
  const { openAuth } = useAuthGate();
  const { data: session, isPending } = authClient.useSession();
  const seen = useRef(false);
  const hidden = isPending || Boolean(session?.user);

  useEffect(() => {
    if (hidden || seen.current) return;
    seen.current = true;
    trackEvent('seo_signup_view', { where, symbol });
  }, [hidden, where, symbol]);

  if (hidden) return null;

  return (
    <aside
      className={cn(
        'rounded-2xl border border-[var(--accent)]/30 bg-[var(--accent)]/[0.06] p-5 sm:p-6',
        className
      )}
    >
      <div className="flex items-start gap-3">
        <span className="mt-0.5 inline-flex size-9 shrink-0 items-center justify-center rounded-xl bg-[var(--accent)]/15 text-[var(--accent)]">
          <BellRing className="size-4.5" />
        </span>
        <div className="min-w-0 space-y-3">
          <h2 className="text-base font-semibold leading-snug">{title}</h2>
          <ul className="space-y-1.5 text-sm text-[var(--muted)]">
            {bullets.map((b) => (
              <li key={b} className="flex gap-2">
                <Check className="mt-0.5 size-4 shrink-0 text-[var(--accent)]" />
                <span>{b}</span>
              </li>
            ))}
          </ul>
          <button
            type="button"
            onClick={() => {
              trackEvent('seo_signup_click', { where, symbol });
              openAuth({
                tab: 'register',
                feature: `seo_${where}`,
                headline: title,
                subtitle: 'Google ile tek tıkla. Kart bilgisi istemiyoruz.',
              });
            }}
            className="inline-flex h-10 items-center justify-center rounded-lg bg-[var(--accent)] px-5 text-sm font-bold text-[#042f2e] transition hover:brightness-110"
          >
            {cta}
          </button>
        </div>
      </div>
    </aside>
  );
}
