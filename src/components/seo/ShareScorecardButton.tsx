'use client';

import { Share2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { trackEvent } from '@/lib/analytics';
import { SITE_URL } from '@/lib/seo/symbols';

type Props = {
  symbol: string;
  path: string;
  scoreHint?: string;
};

export function ShareScorecardButton({ symbol, path, scoreHint }: Props) {
  const url = `${SITE_URL}${path}?utm_source=share&utm_medium=symbol`;
  const text = `${symbol}${scoreHint ? ` (${scoreHint})` : ''} · Bullsye`;

  const share = async () => {
    // Phones: the native sheet reaches WhatsApp/Telegram/Instagram directly.
    if (typeof navigator !== 'undefined' && typeof navigator.share === 'function') {
      try {
        await navigator.share({ title: text, text, url });
        trackEvent('card_shared', { source: 'symbol', channel: 'native', symbol });
      } catch {
        /* sheet closed */
      }
      return;
    }
    trackEvent('card_shared', { source: 'symbol', channel: 'x', symbol });
    window.open(
      `https://twitter.com/intent/tweet?text=${encodeURIComponent(text)}&url=${encodeURIComponent(url)}`,
      '_blank',
      'noopener,noreferrer'
    );
  };

  return (
    <Button type="button" variant="outline" className="gap-1.5 text-xs" onClick={share}>
      <Share2 className="size-3.5" />
      Paylaş
    </Button>
  );
}
