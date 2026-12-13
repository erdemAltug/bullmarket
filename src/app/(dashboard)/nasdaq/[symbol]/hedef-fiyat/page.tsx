import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound, permanentRedirect } from 'next/navigation';
import { AnalystTargetCard } from '@/components/asset/AnalystTargetCard';
import {
  BreadcrumbSchema,
  FaqSchema,
  FinancialSchema,
} from '@/components/seo/FinancialSchema';
import { RelatedSymbolRail } from '@/components/seo/RelatedSymbolRail';
import { SeoSignupCard } from '@/components/seo/SeoSignupCard';
import { fetchFundamentals, fetchQuotes } from '@/lib/api/yahoo';
import { fromLiveFundamentals } from '@/lib/analystData';
import { withLangAlternates } from '@/lib/seo/hreflang';
import { absoluteCanonical } from '@/lib/seo/canonical';
import { isCoreUsSymbol } from '@/lib/seo/core-index';
import { NOINDEX_FOLLOW } from '@/lib/seo/index-policy';
import { shortCompanyName } from '@/lib/seo/company-name';
import {
  SITE_URL,
  SEO_US_TICKERS,
  isIndexedUsSymbol,
  targetTitleFragment,
} from '@/lib/seo/symbols';

export const revalidate = 300;
export const dynamicParams = true;

type Props = {
  params: Promise<{ symbol: string }>;
};

export async function generateStaticParams() {
  return SEO_US_TICKERS.filter(isCoreUsSymbol)
    .slice(0, 60)
    .map((symbol) => ({ symbol }));
}

function usd(n: number): string {
  return `$${n.toLocaleString('tr-TR', { maximumFractionDigits: 2 })}`;
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const symbol = (await params).symbol.trim().toUpperCase();

  let name = symbol;
  let priceNum = 0;
  let mean: number | null = null;
  let checked = false;
  try {
    const [q, f] = await Promise.all([
      fetchQuotes([symbol]).then((r) => r[0]),
      fetchFundamentals(symbol).catch(() => null),
    ]);
    if (q) {
      name = q.name || symbol;
      priceNum = q.price;
    }
    mean = f?.analyst?.targetMean ?? null;
    checked = true;
  } catch {
    /* metadata shell */
  }

  const path = `/nasdaq/${symbol}/hedef-fiyat`;
  const year = new Date().getFullYear();
  const short = shortCompanyName(name, symbol);
  const label = short ? `${short} (${symbol})` : symbol;
  const fragment = targetTitleFragment(mean, priceNum, '$');

  const title = fragment
    ? `${label} Hedef Fiyat ${year}: ${fragment} | Analist Konsensüsü`
    : `${label} Hedef Fiyat ${year}, Analist Konsensüsü | Bullsye`;
  const description = `${short || name} (${symbol}) hissesi için 12 aylık analist hedef fiyatı${mean != null ? ` (ort. ${usd(mean)})` : ''}, en yüksek/en düşük tahmin ve Al/Tut/Sat dağılımı.${priceNum > 0 ? ` Güncel fiyat ${usd(priceNum)}.` : ''} Türkçe, ücretsiz. Yatırım tavsiyesi değildir.`;
  const og = `${SITE_URL}/api/og?symbol=${encodeURIComponent(symbol)}&label=${encodeURIComponent('HEDEF FİYAT')}`;

  return {
    title: { absolute: title },
    description,
    keywords: [
      `${symbol} hedef fiyat`,
      `${short || symbol} hedef fiyat ${year}`,
      `${symbol} hisse yorum`,
      `${symbol} analist tavsiyesi`,
    ],
    alternates: withLangAlternates(path),
    openGraph: {
      title,
      description,
      url: absoluteCanonical(path, { upperSymbol: true }),
      siteName: 'Bullsye',
      locale: 'tr_TR',
      type: 'website',
      images: [{ url: og, width: 1200, height: 630 }],
    },
    twitter: { card: 'summary_large_image', title, description, images: [og] },
    ...(!isCoreUsSymbol(symbol) || (checked && mean == null)
      ? { robots: NOINDEX_FOLLOW }
      : {}),
  };
}

export default async function NasdaqTargetPricePage({ params }: Props) {
  const raw = (await params).symbol;
  const symbol = raw.trim().toUpperCase();

  if (!symbol || !isIndexedUsSymbol(symbol)) notFound();
  if (raw !== symbol) permanentRedirect(`/nasdaq/${symbol}/hedef-fiyat`);

  let name = symbol;
  let price = 0;
  let changePercent = 0;
  let analystCard = null;

  try {
    const [q, f] = await Promise.all([
      fetchQuotes([symbol]).then((r) => r[0]),
      fetchFundamentals(symbol),
    ]);
    if (q) {
      name = q.name || symbol;
      price = q.price;
      changePercent = q.changePercent;
    }
    analystCard = fromLiveFundamentals(f);
  } catch {
    /* shell */
  }

  const path = `/nasdaq/${symbol}/hedef-fiyat`;
  const short = shortCompanyName(name, symbol) || name;
  const mean = analystCard?.targetPriceMean;
  const upside = analystCard?.upsidePotential;
  const year = new Date().getFullYear();

  const faqs = [
    {
      question: `${short} (${symbol}) hedef fiyatı ${year} kaç dolar?`,
      answer:
        mean != null
          ? `${short} (${symbol}) için 12 aylık analist konsensüs hedefi yaklaşık ${usd(mean)}${upside != null ? `; güncel fiyata göre potansiyel %${upside.toFixed(1)}` : ''}. Bu yatırım tavsiyesi değildir.`
          : `${short} (${symbol}) için güncel analist konsensüsü şu an alınamadı; veri geldiğinde bu sayfada gösterilir.`,
    },
    {
      question: `${symbol} hedef fiyatı nasıl okunur?`,
      answer:
        'Ortalama hedef, hisseyi takip eden analistlerin 12 aylık tahminlerinin ortalamasıdır. En yüksek ve en düşük tahmin aralığı belirsizliği gösterir; Al/Tut/Sat dağılımı oyların özetidir, emir değildir.',
    },
    {
      question: `${symbol} hissesi Türkiye'den nasıl takip edilir?`,
      answer: `Bullsye'da ${symbol} fiyatını, analiz skorunu ve hedef fiyatını Türkçe ve ücretsiz izleyebilir, fiyat alarmı kurabilirsin.`,
    },
  ];

  const crumbs = [
    { name: 'Bullsye', path: '/' },
    { name: 'NASDAQ', path: '/nasdaq' },
    { name: symbol, path: `/nasdaq/${symbol}` },
    { name: 'Hedef Fiyat', path },
  ];

  return (
    <div className="space-y-6">
      <FinancialSchema
        symbol={symbol}
        name={name}
        price={price}
        currency="USD"
        kind="us"
        path={path}
      />
      <FaqSchema items={faqs} />
      <BreadcrumbSchema items={crumbs} />

      <article className="space-y-5">
        <header className="space-y-2">
          <p className="text-xs text-[var(--muted)]">
            <Link href={`/nasdaq/${symbol}`} className="hover:underline">
              ← {symbol} sayfası
            </Link>
          </p>
          <h1 className="text-2xl font-semibold tracking-tight text-[var(--foreground)] sm:text-3xl">
            {short} ({symbol}) Hedef Fiyat {year}
          </h1>
          {price > 0 ? (
            <p className="text-lg font-semibold tabular-nums">
              {usd(price)}{' '}
              <span
                className={
                  changePercent >= 0 ? 'text-emerald-500' : 'text-rose-500'
                }
              >
                ({changePercent >= 0 ? '+' : ''}
                {changePercent.toFixed(2)}%)
              </span>
            </p>
          ) : null}
        </header>

        {analystCard ? (
          <AnalystTargetCard data={analystCard} />
        ) : (
          <p className="rounded-xl border border-[var(--border)] bg-[var(--card)] p-5 text-sm text-[var(--muted)]">
            Bu hisse için analist konsensüsü şu an alınamadı. Tüm liste:{' '}
            <Link href="/targets" className="text-[var(--accent)] hover:underline">
              hedef fiyatlar
            </Link>
            .
          </p>
        )}

        <section className="rounded-2xl border border-[var(--border)] bg-[var(--card)] p-5">
          <h2 className="mb-3 text-base font-semibold text-[var(--foreground)]">
            Sıkça Sorulan Sorular
          </h2>
          <dl className="space-y-3">
            {faqs.map((item) => (
              <div key={item.question}>
                <dt className="text-sm font-medium text-[var(--foreground)]">
                  {item.question}
                </dt>
                <dd className="mt-1 text-sm leading-relaxed text-[var(--muted)]">
                  {item.answer}
                </dd>
              </div>
            ))}
          </dl>
        </section>

        <SeoSignupCard
          where="target"
          symbol={symbol}
          title={`${symbol} hedef fiyata yaklaşınca haber al`}
          bullets={[
            `${symbol} istediğin fiyata gelince e-posta alarmı`,
            'Günlük % hareket ya da skor eşiği aşılınca bildirim',
            'Hafta içi 08:30’da günün en yüksek skorlu 5 hissesi e-postanda',
          ]}
        />

        <RelatedSymbolRail symbol={symbol} kind="us" />
      </article>
    </div>
  );
}
