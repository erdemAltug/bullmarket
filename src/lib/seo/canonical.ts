import { SITE_URL } from '@/lib/seo/symbols';

const SYMBOL_ROUTE_ROOTS = /^(bist|kripto|nasdaq|crypto|us|fon|fx)$/i;

/** Single-word real pages that live next to the [symbol] routes. */
const STATIC_HUB_WORDS = new Set(['heatmap', 'sektor', 'sektorler']);

/**
 * Is this second segment a ticker (uppercase it) or a real page slug?
 * Slugs are lowercase-hyphenated ("en-cok-yukselen-hisseler",
 * "2026-one-cikan-abd-hisseleri"); tickers never are. An allowlist here went
 * stale and sent every new hub page's canonical to a 404.
 */
function isTickerSegment(root: string, seg: string): boolean {
  if (STATIC_HUB_WORDS.has(seg.toLowerCase())) return false;
  // FX pairs are hyphenated tickers: /fx/usd-try -> /fx/USD-TRY.
  if (root.toLowerCase() === 'fx') return true;
  return !(seg.includes('-') && /[a-z]/.test(seg));
}

/**
 * Absolute canonical: https, no www, no trailing slash (except root),
 * no query/hash. Path segments uppercased for ticker routes when asked.
 */
export function absoluteCanonical(
  pathOrUrl: string,
  opts?: { upperSymbol?: boolean }
): string {
  const raw = pathOrUrl.trim();
  let url: URL;
  try {
    url = raw.startsWith('http')
      ? new URL(raw)
      : new URL(raw.startsWith('/') ? raw : `/${raw}`, SITE_URL);
  } catch {
    return SITE_URL;
  }

  url.protocol = 'https:';
  url.hostname = url.hostname.replace(/^www\./i, '');
  url.search = '';
  url.hash = '';

  let pathname = url.pathname.replace(/\/{2,}/g, '/');
  if (pathname.length > 1 && pathname.endsWith('/')) {
    pathname = pathname.slice(0, -1);
  }

  if (opts?.upperSymbol) {
    pathname = pathname
      .split('/')
      .map((seg, i, arr) => {
        // Only the ticker segment (/bist/THYAO, /kripto/BTCUSDT, /nasdaq/AAPL)
        // is uppercased. Intent slugs (/temettu, /bilanco, /hedef-fiyat) and
        // static hub pages (/bist/halka-arz-takvimi) keep their real casing,
        // otherwise the canonical points at a URL that 404s.
        if (
          i === 2 &&
          arr[1] &&
          SYMBOL_ROUTE_ROOTS.test(arr[1]) &&
          isTickerSegment(arr[1], seg)
        ) {
          return seg.toUpperCase();
        }
        return seg;
      })
      .join('/');
  }

  return `${SITE_URL}${pathname === '/' ? '' : pathname}`;
}

export function canonicalPath(path: string): string {
  const abs = absoluteCanonical(path, { upperSymbol: true });
  return abs.replace(SITE_URL, '') || '/';
}
