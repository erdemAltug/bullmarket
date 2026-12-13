'use client';

import { useEffect, useRef, useState } from 'react';
import { usePathname } from 'next/navigation';
import { Sunrise, X } from 'lucide-react';
import { authClient } from '@/lib/auth/client';
import { trackEvent } from '@/lib/analytics';
import { readAdsConsent } from '@/lib/ads';
import { DIGEST_SUBSCRIBED_KEY, DigestEmailForm } from '@/components/growth/DigestEmailForm';
import { cn } from '@/lib/utils';

const DISMISS_KEY = 'bullsye_digest_bar_dismissed';
const DISMISS_MS = 7 * 86_400_000;
const SCROLL_RATIO = 0.2;
const FALLBACK_MS = 20_000;

/** Public, search-landing pages only; app screens have their own flows. */
const SEO_PREFIXES = ['/bist', '/nasdaq', '/kripto', '/karsilastir', '/egitim', '/blog', '/haftalik-rapor', '/targets', '/fon', '/fx'];
const SYMBOL_PATH = /^\/(bist|nasdaq)\/([A-Z0-9.]{2,12})(?:\/|$)/;

function isSeoPath(path: string) {
  return SEO_PREFIXES.some((p) => path === p || path.startsWith(`${p}/`));
}

function blocked(): boolean {
  try {
    if (localStorage.getItem(DIGEST_SUBSCRIBED_KEY)) return true;
    const at = Number(localStorage.getItem(DISMISS_KEY));
    return Number.isFinite(at) && Date.now() - at < DISMISS_MS;
  } catch {
    return true;
  }
}

function scrolledEnough(): boolean {
  const el = document.scrollingElement ?? document.documentElement;
  const max = el.scrollHeight - window.innerHeight;
  return max > 0 && window.scrollY / max >= SCROLL_RATIO;
}

/**
 * Bottom bar offering the e-mail-only morning digest on SEO pages.
 * Appears after some reading (not on load), dismiss hides it for 7 days.
 */
export function StickyDigestBar() {
  const pathname = usePathname() ?? '';
  const { data: session, isPending } = authClient.useSession();
  const [visible, setVisible] = useState(false);
  const [done, setDone] = useState(false);
  const viewed = useRef(false);

  const eligible = !isPending && !session?.user && isSeoPath(pathname);
  const symbol = pathname.match(SYMBOL_PATH)?.[2];

  useEffect(() => {
    if (!eligible || blocked()) return;
    let shown = false;
    let wait = 0;
    const show = () => {
      if (shown) return;
      // Never stack on top of the cookie banner: wait until it is answered.
      if (readAdsConsent() === null) {
        if (!wait) wait = window.setInterval(show, 1500);
        return;
      }
      window.clearInterval(wait);
      shown = true;
      setVisible(true);
    };
    const onScroll = () => {
      if (scrolledEnough()) show();
    };
    const timer = window.setTimeout(show, FALLBACK_MS);
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => {
      window.clearTimeout(timer);
      window.clearInterval(wait);
      window.removeEventListener('scroll', onScroll);
    };
  }, [eligible]);

  useEffect(() => {
    if (visible && eligible && !viewed.current) {
      viewed.current = true;
      trackEvent('digest_bar_view', { path: pathname, symbol: symbol ?? '' });
    }
  }, [visible, eligible, pathname, symbol]);

  if (!visible || !eligible) return null;

  function dismiss() {
    try {
      localStorage.setItem(DISMISS_KEY, String(Date.now()));
    } catch {
      /* ignore */
    }
    trackEvent('digest_bar_dismiss', { path: pathname, done });
    setVisible(false);
  }

  return (
    <aside
      aria-label="Sabah özeti aboneliği"
      className={cn(
        'fixed z-40 rounded-2xl border border-[var(--accent)]/30 bg-[var(--popover-bg)]/95 p-3.5 shadow-2xl backdrop-blur-xl',
        'inset-x-2 bottom-[calc(4.75rem+env(safe-area-inset-bottom))]',
        'md:inset-x-auto md:bottom-6 md:right-6 md:w-[25rem]',
        'animate-[digest-bar-in_0.4s_ease-out]'
      )}
    >
      <style>{`@keyframes digest-bar-in{from{opacity:0;transform:translateY(12px)}to{opacity:1;transform:translateY(0)}}`}</style>
      <button
        type="button"
        onClick={dismiss}
        aria-label="Kapat"
        className="absolute right-2 top-2 rounded p-1 text-[var(--muted)] transition hover:bg-[var(--surface)] hover:text-[var(--foreground)]"
      >
        <X className="size-4" />
      </button>
      {!done ? (
        <div className="mb-2.5 flex items-start gap-2.5 pr-6">
          <Sunrise className="mt-0.5 size-4 shrink-0 text-[var(--accent)]" />
          <div>
            <p className="text-sm font-semibold leading-snug text-[var(--foreground)]">
              {symbol
                ? `${symbol} sayfasındasın. Günün en güçlü 5 hissesi de her sabah e-postanda olsun.`
                : 'Günün en yüksek skorlu 5 hissesi her sabah e-postanda.'}
            </p>
            <p className="mt-0.5 text-xs text-[var(--muted)]">
              Hafta içi 08:30 · skor ve kısa gerekçe · ücretsiz
            </p>
          </div>
        </div>
      ) : null}
      <DigestEmailForm source={symbol ? 'bar_symbol' : 'bar_page'} onDone={() => setDone(true)} className={done ? 'pr-6' : undefined} />
    </aside>
  );
}
