'use client';

import { useState, useSyncExternalStore } from 'react';
import { Check, Link2, Share2 } from 'lucide-react';
import { trackEvent } from '@/lib/analytics';
import { SITE_URL } from '@/lib/seo/symbols';

type Props = {
  /** Site path, e.g. "/haftalik-rapor". */
  path: string;
  /** Message that leads the share ("THYAO skoru 72/100 · Bullsye"). */
  text: string;
  /** Analytics label for card_shared. */
  source: string;
};

const CHANNELS = [
  {
    id: 'whatsapp',
    label: 'WhatsApp',
    href: (t: string, u: string) => `https://wa.me/?text=${encodeURIComponent(`${t} ${u}`)}`,
  },
  {
    id: 'telegram',
    label: 'Telegram',
    href: (t: string, u: string) =>
      `https://t.me/share/url?url=${encodeURIComponent(u)}&text=${encodeURIComponent(t)}`,
  },
  {
    id: 'x',
    label: 'X',
    href: (t: string, u: string) =>
      `https://twitter.com/intent/tweet?text=${encodeURIComponent(t)}&url=${encodeURIComponent(u)}`,
  },
] as const;

const noopSubscribe = () => () => {};
const hasNativeShare = () => typeof navigator.share === 'function';

/**
 * Every share is a backlink and a new visitor. WhatsApp and Telegram first:
 * that's where Turkish retail investors pass stock links around.
 */
export function ShareBar({ path, text, source }: Props) {
  const url = `${SITE_URL}${path}?utm_source=share&utm_medium=${source}`;
  // Server and first paint render without it; phones swap it in after hydration.
  const canNative = useSyncExternalStore(noopSubscribe, hasNativeShare, () => false);
  const [copied, setCopied] = useState(false);

  const track = (channel: string) => trackEvent('card_shared', { source, channel, path });

  const native = async () => {
    try {
      await navigator.share({ title: text, text, url });
      track('native');
    } catch {
      /* user closed the sheet */
    }
  };

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(`${text} ${url}`);
      setCopied(true);
      track('copy');
      setTimeout(() => setCopied(false), 1600);
    } catch {
      /* clipboard blocked */
    }
  };

  const chip =
    'inline-flex h-8 items-center gap-1.5 rounded-full border border-[var(--border)] px-3 text-xs font-medium hover:border-[var(--accent)] hover:text-[var(--accent)]';

  return (
    <div className="flex flex-wrap items-center gap-2" aria-label="Paylaş">
      {canNative ? (
        <button type="button" onClick={native} className={chip}>
          <Share2 className="size-3.5" />
          Paylaş
        </button>
      ) : null}
      {CHANNELS.map((c) => (
        <a
          key={c.id}
          href={c.href(text, url)}
          target="_blank"
          rel="noopener noreferrer"
          onClick={() => track(c.id)}
          className={chip}
        >
          {c.label}
        </a>
      ))}
      <button type="button" onClick={copy} className={chip}>
        {copied ? <Check className="size-3.5" /> : <Link2 className="size-3.5" />}
        {copied ? 'Kopyalandı' : 'Linki kopyala'}
      </button>
    </div>
  );
}
