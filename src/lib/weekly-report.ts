import 'server-only';
import { and, eq, gte, inArray } from 'drizzle-orm';
import { getDb, isDatabaseConfigured } from '@/db';
import { marketScores, scoreHistory, type MarketScoreRow } from '@/db/schema';
import { istanbulDay } from '@/lib/score-scan';

export type WeeklyRow = {
  row: MarketScoreRow;
  scoreFrom: number;
  scoreDelta: number;
  priceChangePct: number;
};

export type WeeklyMarket = {
  category: 'BIST' | 'US';
  label: string;
  topScores: MarketScoreRow[];
  scoreUp: WeeklyRow[];
  scoreDown: WeeklyRow[];
  priceUp: WeeklyRow[];
  priceDown: WeeklyRow[];
};

export type WeeklyReport = {
  /** YYYY-MM-DD, Istanbul. */
  from: string;
  to: string;
  markets: WeeklyMarket[];
};

const DAY_MS = 86_400_000;
/** A base older than this many days counts as "a week ago". */
const MIN_SPAN_DAYS = 5;
/** BIST can move ~61% in five limit-up sessions; beyond that it's a split. */
const MAX_WEEKLY_MOVE = 65;

const MARKETS: { category: 'BIST' | 'US'; label: string }[] = [
  { category: 'BIST', label: 'Borsa İstanbul' },
  { category: 'US', label: 'ABD (NASDAQ & NYSE)' },
];

async function buildMarket(
  category: 'BIST' | 'US',
  label: string,
  since: string,
  latestBase: string
): Promise<WeeklyMarket> {
  const db = getDb();
  const current = await db
    .select()
    .from(marketScores)
    .where(eq(marketScores.category, category));
  const bySymbol = new Map(current.map((r) => [r.symbol, r]));

  const history = current.length
    ? await db
        .select({
          symbol: scoreHistory.symbol,
          day: scoreHistory.day,
          score: scoreHistory.score,
          price: scoreHistory.price,
        })
        .from(scoreHistory)
        .where(
          and(
            inArray(scoreHistory.symbol, [...bySymbol.keys()]),
            gte(scoreHistory.day, since)
          )
        )
    : [];

  // Oldest snapshot inside the window is the week's starting point.
  const base = new Map<string, { day: string; score: number; price: number }>();
  for (const h of history) {
    const prev = base.get(h.symbol);
    if (!prev || h.day < prev.day) base.set(h.symbol, h);
  }

  const rows: WeeklyRow[] = [];
  for (const [symbol, b] of base) {
    const row = bySymbol.get(symbol);
    if (!row || b.day > latestBase || b.price <= 0 || row.price <= 0) continue;
    const priceChangePct = ((row.price - b.price) / b.price) * 100;
    if (Math.abs(priceChangePct) > MAX_WEEKLY_MOVE) continue;
    rows.push({ row, scoreFrom: b.score, scoreDelta: row.score - b.score, priceChangePct });
  }

  const by = (fn: (r: WeeklyRow) => number) => [...rows].sort((a, b) => fn(b) - fn(a));

  return {
    category,
    label,
    topScores: [...current].sort((a, b) => b.score - a.score).slice(0, 10),
    scoreUp: by((r) => r.scoreDelta).filter((r) => r.scoreDelta > 0).slice(0, 10),
    scoreDown: by((r) => -r.scoreDelta).filter((r) => r.scoreDelta < 0).slice(0, 10),
    priceUp: by((r) => r.priceChangePct).filter((r) => r.priceChangePct > 0).slice(0, 5),
    priceDown: by((r) => -r.priceChangePct).filter((r) => r.priceChangePct < 0).slice(0, 5),
  };
}

/**
 * Public "Haftalık Skor Raporu": the last 7 Istanbul days of score_history
 * against the latest scan. Data only Bullsye has — the point of the page.
 */
export async function buildWeeklyReport(now = new Date()): Promise<WeeklyReport | null> {
  if (!isDatabaseConfigured()) return null;
  const to = istanbulDay(now);
  // Seven calendar days including today, e.g. 22–28 Kasım.
  const from = istanbulDay(new Date(now.getTime() - 6 * DAY_MS));
  const latestBase = istanbulDay(new Date(now.getTime() - MIN_SPAN_DAYS * DAY_MS));
  try {
    const markets = await Promise.all(
      MARKETS.map((m) => buildMarket(m.category, m.label, from, latestBase))
    );
    return { from, to, markets };
  } catch {
    return null;
  }
}

/** "22–28 Kasım 2026" (or "29 Kasım – 5 Aralık 2026"). */
export function formatWeekRange(from: string, to: string): string {
  const f = new Date(`${from}T12:00:00Z`);
  const t = new Date(`${to}T12:00:00Z`);
  const month = (d: Date) => d.toLocaleDateString('tr-TR', { month: 'long', timeZone: 'UTC' });
  const year = t.getUTCFullYear();
  return month(f) === month(t)
    ? `${f.getUTCDate()}–${t.getUTCDate()} ${month(t)} ${year}`
    : `${f.getUTCDate()} ${month(f)} – ${t.getUTCDate()} ${month(t)} ${year}`;
}
