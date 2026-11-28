import { ScoreHistoryCard } from '@/components/asset/ScoreHistoryCard';
import type { Metadata } from 'next';
import { notFound, permanentRedirect } from 'next/navigation';
import { SymbolAnalysisIsland } from '@/components/analysis/SymbolAnalysisIsland';
import { AnalystTargetCard } from '@/components/asset/AnalystTargetCard';
import { AssetFundamentalsStrip } from '@/components/asset/AssetFundamentalsStrip';
import { BistHealthScorecard } from '@/components/dashboard/AssetHealthScorecard';
import { ChartPanel } from '@/components/dashboard/ChartPanel';
import { AssetSeoShell } from '@/components/seo/AssetSeoShell';
import { SymbolVerdict } from '@/components/seo/SymbolVerdict';
import { fetchSymbolHeadlines } from '@/lib/api/news';
import { fetchFundamentals, fetchQuotes } from '@/lib/api/yahoo';
import { asYieldPercent } from '@/lib/seo/symbol-verdict';
import { bistShortName } from '@/lib/seo/bist-names';
import { fromLiveFundamentals } from '@/lib/analystData';
import { resolveSeoLang, withLangAlternates } from '@/lib/seo/hreflang';
import {
  SITE_URL,
  SEO_BIST_TICKERS,
  canonicalSymbol,
  formatMetaChange,
  formatMetaPrice,
  moveTitleFragment,
  targetTitleFragment,
  isIndexedBistSymbol,
  toYahooSymbol,
} from '@/lib/seo/symbols';
import { absoluteCanonical } from '@/lib/seo/canonical';
import { NOINDEX_FOLLOW } from '@/lib/seo/index-policy';
import { isCoreBistSymbol } from '@/lib/seo/core-index';
import { yahooSymbolExists } from '@/lib/market/long-tail';

export const revalidate = 300;
export const dynamicParams = true;

type Props = {
  params: Promise<{ symbol: string }>;
  searchParams: Promise<{ lang?: string }>;
};

export async function generateStaticParams() {
  return SEO_BIST_TICKERS.filter((s) => !s.startsWith('XU'))
    .slice(0, 100)
    .map((symbol) => ({ symbol }));
}

export async function generateMetadata({
  params,
  searchParams,
}: Props): Promise<Metadata> {
  const raw = (await params).symbol;
  const symbol = canonicalSymbol(raw);
  const lang = resolveSeoLang((await searchParams).lang);
  const isTr = lang === 'tr';
  const yahoo = toYahooSymbol(symbol);

  let priceNum = 0;
  let changeNum = 0;
  let name = symbol;
  // Shared with the page render via fetchFundamentals' request cache.
  const fundamentalsPromise = fetchFundamentals(yahoo).catch(() => null);
  try {
    const [q] = await fetchQuotes([yahoo]);
    if (q) {
      priceNum = q.price;
      changeNum = q.changePercent;
      name = q.name || symbol;
    }
  } catch {
    /* metadata still renders */
  }

  const price = formatMetaPrice(priceNum, 'TRY');
  const change = formatMetaChange(changeNum);
  const hasLiveQuote = priceNum > 0;
  const path = `/bist/${symbol}`;
  const canonicalUrl = absoluteCanonical(path, { upperSymbol: true });

  const year = new Date().getFullYear();
  // Target only (no upside) — the /hedef-fiyat page owns that query.
  const targetFragment = targetTitleFragment(
    (await fundamentalsPromise)?.analyst?.targetMean,
    0,
    '₺'
  );
  const trName = bistShortName(symbol);
  const trLabel = trName ? `${symbol} ${trName}` : symbol;
  // "<kod> hisse" is the biggest query group; /hedef-fiyat owns "hedef fiyat".
  // On a big move "<kod> neden düşüyor" outweighs both, so it leads.
  const moveFragment = hasLiveQuote ? moveTitleFragment(changeNum, 4) : null;
  const title = isTr
    ? moveFragment
      ? `${symbol} ${moveFragment} · ${trName ?? 'Hisse'} Yorum ve Grafik`
      : targetFragment
      ? `${symbol} Hisse ${year}: ${trName ?? symbol} Yorum, Grafik · Hedef ${targetFragment}`
      : `${trLabel} Hisse ${year}: Hedef Fiyat, Yorum ve Canlı Grafik`
    : `${symbol} Analysis Score, Live Price & Chart ${year} | Bullsye`;

  const description = isTr
    ? `${moveFragment ? `${trLabel} son seansta ${change} hareket etti; sebebi için günün haberleri, skor ve teknik görünüm burada. ` : ''}${trName ?? name} (${symbol}) hissesi${hasLiveQuote ? ` bugün ₺${price} (${change})` : ''}: analist hedef fiyatı, 0–100 analiz skoru, F/K, temettü, canlı grafik ve neden yükseliyor/düşüyor özeti. Yatırım tavsiyesi değildir.`
    : `Live ${name} (${symbol}) BIST quote, Bullsye score (0–100), fundamentals and chart.${hasLiveQuote ? ` Now ₺${price} (${change}).` : ''}`;

  const ogImage = `${SITE_URL}/api/og/bist/${encodeURIComponent(symbol)}`;

  return {
    title: { absolute: title },
    description,
    keywords: isTr
      ? [
          `${symbol} canlı`,
          `${symbol} hisse fiyatı`,
          `${symbol} grafik`,
          `${symbol} analiz skoru`,
          `${symbol} analiz`,
          `${symbol} neden düşüyor`,
          `${symbol} hisse yorum`,
          'BİST canlı',
        ]
      : [
          `${symbol} live price`,
          `${symbol} chart`,
          `${symbol} stock analysis`,
          'BIST live',
          'stock scorecard',
        ],
    alternates: withLangAlternates(path),
    // Only the core set is indexed; long-tail renders as noindex, follow.
    ...(isCoreBistSymbol(symbol) ? {} : { robots: NOINDEX_FOLLOW }),
    openGraph: {
      title,
      description,
      url: canonicalUrl,
      siteName: 'Bullsye',
      locale: isTr ? 'tr_TR' : 'en_US',
      alternateLocale: [isTr ? 'en_US' : 'tr_TR'],
      type: 'website',
      images: [
        {
          url: ogImage,
          width: 1200,
          height: 630,
          alt: `${symbol} Bullsye Analysis Card`,
        },
      ],
    },
    twitter: {
      card: 'summary_large_image',
      title,
      description,
      images: [ogImage],
    },
  };
}

export default async function BistSymbolPage({ params }: Props) {
  const raw = (await params).symbol;
  const symbol = canonicalSymbol(raw);

  if (!symbol || symbol === 'HEATMAP') notFound();
  if (
    !isIndexedBistSymbol(symbol) &&
    !(await yahooSymbolExists(toYahooSymbol(symbol)))
  ) {
    notFound();
  }
  if (raw !== symbol) permanentRedirect(`/bist/${symbol}`);

  const yahoo = toYahooSymbol(symbol);
  let quote: {
    name: string;
    price: number;
    changePercent: number;
    currency: 'TRY' | 'USD';
    dayHigh: number | null;
    dayLow: number | null;
  } = {
    name: symbol,
    price: 0,
    changePercent: 0,
    currency: 'TRY',
    dayHigh: null,
    dayLow: null,
  };

  try {
    const [q] = await fetchQuotes([yahoo]);
    if (q) {
      quote = {
        name: q.name || symbol,
        price: q.price,
        changePercent: q.changePercent,
        currency: q.currency === 'USD' ? 'USD' : 'TRY',
        dayHigh: q.dayHigh ?? null,
        dayLow: q.dayLow ?? null,
      };
    }
  } catch {
    /* show page shell anyway */
  }

  const [fundamentals, headlines] = await Promise.all([
    fetchFundamentals(yahoo).catch(() => null),
    fetchSymbolHeadlines({ symbol, name: quote.name, kind: 'bist' }),
  ]);
  const analystCard = fundamentals ? fromLiveFundamentals(fundamentals) : null;
  const yieldPct = asYieldPercent(fundamentals?.dividendYield);
  const hasRatios = Boolean(
    fundamentals &&
      (fundamentals.trailingPE != null ||
        fundamentals.priceToBook != null ||
        fundamentals.returnOnEquity != null)
  );
  const factLinks = [
    fundamentals?.analyst?.targetMean != null && fundamentals.analyst.targetMean > 0
      ? { href: `/bist/${symbol}/hedef-fiyat`, label: 'Hedef fiyat' }
      : null,
    yieldPct != null ? { href: `/bist/${symbol}/temettu`, label: 'Temettü' } : null,
    hasRatios ? { href: `/bist/${symbol}/bilanco`, label: 'Bilanço' } : null,
  ].filter((link): link is { href: string; label: string } => link != null);

  const currencySymbol = quote.currency === 'USD' ? '$' : '₺';

  return (
    <AssetSeoShell
      symbol={symbol}
      name={bistShortName(symbol) ?? quote.name}
      price={quote.price}
      changePercent={quote.changePercent}
      currency={quote.currency}
      currencySymbol={currencySymbol}
      kind="bist"
    >
      <SymbolVerdict
        symbol={symbol}
        price={quote.price}
        changePercent={quote.changePercent}
        currencySymbol={currencySymbol}
        dayHigh={quote.dayHigh}
        dayLow={quote.dayLow}
        bandScope="gün"
        targetMean={fundamentals?.analyst?.targetMean ?? null}
        dividendYield={fundamentals?.dividendYield}
        links={factLinks}
        headlines={headlines}
      />
      {/* Price already sits in the header; the chart gets the full width. */}
      <ChartPanel
        title={`${symbol} · Canlı grafik`}
        symbol={yahoo}
        source="yahoo"
        isPositive={quote.changePercent >= 0}
        currencySymbol={currencySymbol}
        defaultTimeframe="1M"
        height={400}
        detailed
      />

      {fundamentals ? (
        <AssetFundamentalsStrip
          data={fundamentals}
          currencySymbol={currencySymbol}
        />
      ) : null}

      <div className="grid gap-4 lg:grid-cols-2">
        <BistHealthScorecard
          yahooSymbol={yahoo}
          displaySymbol={symbol}
          changePercent={quote.changePercent}
        />
        {analystCard ? <AnalystTargetCard data={analystCard} /> : null}
      </div>

      <ScoreHistoryCard symbol={yahoo} label={symbol} />

      <SymbolAnalysisIsland symbol={symbol} yahooSymbol={yahoo} />
    </AssetSeoShell>
  );
}
