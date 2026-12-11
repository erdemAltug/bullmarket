import { BIST_SECTOR_PEERS } from '@/lib/sector-peers';
import { isCoreBistSymbol, isCoreUsSymbol } from '@/lib/seo/core-index';
import { BIST_SECTORS, US_SECTORS } from '@/lib/seo/sectors';

export type CompareMarket = 'bist' | 'us';

export type ComparePair = {
  a: string;
  b: string;
  slug: string;
  market: CompareMarket;
  sectorTr?: string;
  /** Sector page slug, for the "same sector" links. */
  sectorSlug?: string;
};

/**
 * Comparison pages rank 3–6 in GSC (aygaz-vs-tuprs, clebi-vs-thyao) — the
 * best page type we have. Pair the most liquid names inside every sector.
 */
const BIST_PER_SECTOR = 7;
const US_PER_SECTOR = 6;

function normBist(s: string) {
  return s.toUpperCase().replace(/\.IS$/i, '');
}

function pairSlug(a: string, b: string) {
  const [x, y] = [a.toLowerCase(), b.toLowerCase()].sort();
  // Prefer focus-first order for SEO: lower alphabetical for stable canon
  return `${x}-vs-${y}`;
}

/** Sector peer cartesian (undirected) + curated US megacap pairs */
export function buildComparePairs(): ComparePair[] {
  const seen = new Set<string>();
  const out: ComparePair[] = [];

  function add(
    a: string,
    b: string,
    market: CompareMarket,
    sectorTr?: string,
    sectorSlug?: string
  ) {
    if (a === b) return;
    const slug = pairSlug(a, b);
    if (seen.has(slug)) return;
    seen.add(slug);
    const [x, y] = slug.split('-vs-');
    out.push({
      a: x.toUpperCase(),
      b: y.toUpperCase(),
      slug,
      market,
      sectorTr,
      sectorSlug,
    });
  }

  function addSector(symbols: string[], market: CompareMarket, name: string, slug: string, take: number) {
    const isCore = market === 'bist' ? isCoreBistSymbol : isCoreUsSymbol;
    const top = symbols.filter((s) => isCore(s)).slice(0, take);
    for (let i = 0; i < top.length; i++) {
      for (let j = i + 1; j < top.length; j++) add(top[i], top[j], market, name, slug);
    }
  }

  for (const [focus, group] of Object.entries(BIST_SECTOR_PEERS)) {
    const focusD = normBist(focus);
    for (const p of group.peers) {
      add(focusD, normBist(p), 'bist', group.sectorTr);
    }
    for (let i = 0; i < group.peers.length; i++) {
      for (let j = i + 1; j < group.peers.length; j++) {
        add(normBist(group.peers[i]), normBist(group.peers[j]), 'bist', group.sectorTr);
      }
    }
  }

  const usPairs: [string, string][] = [
    ['NVDA', 'AMD'],
    ['AAPL', 'MSFT'],
    ['GOOGL', 'META'],
    ['AMZN', 'TSLA'],
    ['QQQ', 'SPY'],
    ['SMH', 'SOXX'],
    ['JPM', 'BAC'],
    ['XOM', 'CVX'],
    ['KO', 'PEP'],
    ['COST', 'WMT'],
    ['NFLX', 'DIS'],
    ['INTC', 'AMD'],
    ['AVGO', 'NVDA'],
    ['CRM', 'ORCL'],
    ['UBER', 'LYFT'],
    ['COIN', 'MSTR'],
    ['PLTR', 'SNOW'],
    ['BA', 'LMT'],
    ['GS', 'MS'],
    ['V', 'MA'],
  ];
  for (const [a, b] of usPairs) add(a, b, 'us');

  for (const sec of BIST_SECTORS) addSector(sec.symbols, 'bist', sec.name, sec.slug, BIST_PER_SECTOR);
  for (const sec of US_SECTORS) addSector(sec.symbols, 'us', sec.name, sec.slug, US_PER_SECTOR);

  return out;
}

export function parseCompareSlug(raw: string): { a: string; b: string } | null {
  const m = raw.trim().toLowerCase().match(/^([a-z0-9]+)-vs-([a-z0-9]+)$/);
  if (!m) return null;
  return { a: m[1].toUpperCase(), b: m[2].toUpperCase() };
}

let cached: ComparePair[] | null = null;
const bySlug = () => {
  cached ??= buildComparePairs();
  return cached;
};

export function findComparePair(slug: string): ComparePair | undefined {
  return bySlug().find((p) => p.slug === slug);
}

/** Other pairs that share a ticker, then the same sector — the internal-link graph. */
export function relatedComparePairs(pair: ComparePair, limit = 10): ComparePair[] {
  const all = bySlug().filter((p) => p.slug !== pair.slug && p.market === pair.market);
  const shares = all.filter((p) => [p.a, p.b].some((s) => s === pair.a || s === pair.b));
  const sector = all.filter((p) => p.sectorSlug && p.sectorSlug === pair.sectorSlug && !shares.includes(p));
  return [...shares, ...sector].slice(0, limit);
}

export function compareHref(a: string, b: string) {
  return `/karsilastir/${pairSlug(a, b)}`;
}
