import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound, permanentRedirect } from 'next/navigation';
import { DividendSimModule } from '@/components/analysis/DividendSimModule';
import {
  BreadcrumbSchema,
  FaqSchema,
  FinancialSchema,
} from '@/components/seo/FinancialSchema';
import { BistMatrixShell } from '@/components/seo/BistMatrixShell';
import { RelatedSymbolRail } from '@/components/seo/RelatedSymbolRail';
import { SeoSignupCard } from '@/components/seo/SeoSignupCard';
import {
  fetchDividendHistory,
  fetchDividendSnapshot,
  fetchFundamentals,
  fetchQuotes,
  type DividendEvent,
} from '@/lib/api/yahoo';
import { bistShortName } from '@/lib/seo/bist-names';
import { buildSymbolAnalysisBundle } from '@/lib/analysis/build-bundle';
import { absoluteCanonical } from '@/lib/seo/canonical';
import { NOINDEX_FOLLOW } from '@/lib/seo/index-policy';
import { isCoreBistSymbol } from '@/lib/seo/core-index';
import { withLangAlternates } from '@/lib/seo/hreflang';
import { ISR_STATIC_TOP_N } from '@/lib/seo/matrix';
import {
  SITE_URL,
  SEO_BIST_TICKERS,
  canonicalSymbol,
  isIndexedBistSymbol,
  toYahooSymbol,
} from '@/lib/seo/symbols';

export const revalidate = 86400;
export const dynamicParams = true;

type Props = { params: Promise<{ symbol: string }> };

export async function generateStaticParams() {
  return SEO_BIST_TICKERS.filter((s) => !s.startsWith('XU'))
    .slice(0, ISR_STATIC_TOP_N)
    .map((symbol) => ({ symbol }));
}

type Summary = {
  last: DividendEvent | null;
  byYear: { year: number; total: number; count: number }[];
  /** Usual payout month(s), e.g. "Mart ve Eylül". */
  months: string | null;
  paidYears: number;
};

const MONTHS = ['Ocak', 'Şubat', 'Mart', 'Nisan', 'Mayıs', 'Haziran', 'Temmuz', 'Ağustos', 'Eylül', 'Ekim', 'Kasım', 'Aralık'];

function summarize(events: DividendEvent[]): Summary {
  const years = new Map<number, { total: number; count: number }>();
  const monthCount = new Map<number, number>();
  for (const e of events) {
    const y = Number(e.date.slice(0, 4));
    const m = Number(e.date.slice(5, 7)) - 1;
    const cur = years.get(y) ?? { total: 0, count: 0 };
    years.set(y, { total: cur.total + e.amount, count: cur.count + 1 });
    monthCount.set(m, (monthCount.get(m) ?? 0) + 1);
  }
  const usual = [...monthCount.entries()]
    .filter(([, c]) => c >= 2)
    .sort((a, b) => a[0] - b[0])
    .map(([m]) => MONTHS[m]);
  return {
    last: events.at(-1) ?? null,
    byYear: [...years.entries()].map(([year, v]) => ({ year, ...v })).sort((a, b) => b.year - a.year),
    months: usual.length ? usual.join(' ve ') : null,
    paidYears: years.size,
  };
}

const pctTr = (n: number) => `%${n.toLocaleString('tr-TR', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
const tl = (n: number) => `₺${n.toLocaleString('tr-TR', { maximumFractionDigits: n >= 1 ? 2 : 4 })}`;
const trDate = (iso: string) =>
  new Date(`${iso}T12:00:00Z`).toLocaleDateString('tr-TR', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' });

async function load(symbol: string) {
  const yahoo = toYahooSymbol(symbol);
  const [q, d, history] = await Promise.all([
    fetchQuotes([yahoo]).then((r) => r[0]).catch(() => undefined),
    fetchDividendSnapshot(yahoo),
    fetchDividendHistory(yahoo),
  ]);
  return { q, d, history, sum: summarize(history) };
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const symbol = canonicalSymbol((await params).symbol);
  const year = new Date().getFullYear();
  const path = `/bist/${symbol}/temettu`;
  const trName = bistShortName(symbol);
  let title = `${symbol} Temettü ${year}: Ne Zaman, Ne Kadar? Tarih ve Verim`;
  let description = `${trName ?? symbol} (${symbol}) temettü verecek mi, ne zaman yatacak, hisse başı ne kadar? Geçmiş temettü tarihleri, yıllık toplamlar, verim ve 5 yıllık DRIP simülasyonu.`;
  try {
    const { q, d, sum } = await load(symbol);
    const yieldPct = d?.dividendYield ?? null;
    if (sum.last) {
      title = `${symbol} Temettü ${year}: Ne Zaman, Ne Kadar? Son ${tl(sum.last.amount)}/Hisse`;
      description = `${trName ?? q?.name ?? symbol} son temettüsü hisse başı ${tl(sum.last.amount)}, hak kullanım tarihi ${trDate(sum.last.date)}.${yieldPct ? ` Verim ${pctTr(yieldPct)}.` : ''}${sum.months ? ` Genelde ${sum.months} aylarında dağıtıyor.` : ''} ${sum.paidYears} yıllık temettü geçmişi ve DRIP simülasyonu.`;
    }
  } catch {
    /* shell */
  }
  const og = `${SITE_URL}/api/og/bist/${symbol}?page=temettu`;

  return {
    title: { absolute: title },
    description,
    keywords: [
      `${symbol} temettü`,
      `${symbol} temettü ${year}`,
      `${symbol} temettü ne zaman`,
      `${symbol} temettü ne kadar`,
      `${symbol} temettü verecek mi`,
    ],
    alternates: withLangAlternates(path),
    openGraph: {
      title,
      description,
      url: absoluteCanonical(path, { upperSymbol: true }),
      images: [{ url: og, width: 1200, height: 630 }],
    },
    twitter: { card: 'summary_large_image', title, description, images: [og] },
    // "X temettü" is searched for non-payers too (the answer is "no"), so
    // every core symbol is indexed.
    ...(!isCoreBistSymbol(symbol) ? { robots: NOINDEX_FOLLOW } : {}),
  };
}

export default async function BistTemettuPage({ params }: Props) {
  const raw = (await params).symbol;
  const symbol = canonicalSymbol(raw);
  if (!symbol || !isIndexedBistSymbol(symbol)) notFound();
  if (raw !== symbol) permanentRedirect(`/bist/${symbol}/temettu`);

  const yahoo = toYahooSymbol(symbol);
  const year = new Date().getFullYear();
  const trName = bistShortName(symbol);
  let name = trName ?? symbol;
  let price = 0;
  let changePercent = 0;
  let yieldPct: number | null = null;
  let rate: number | null = null;
  let exDate: string | null = null;
  let bundle = null;
  let sum: Summary = summarize([]);

  try {
    const [{ q, d, sum: s }, f] = await Promise.all([load(symbol), fetchFundamentals(yahoo).catch(() => null)]);
    sum = s;
    if (q) {
      name = trName ?? (q.name || f?.name || symbol);
      price = q.price;
      changePercent = q.changePercent;
    }
    yieldPct = d?.dividendYield ?? (f?.dividendYield != null ? (f.dividendYield < 1 ? f.dividendYield * 100 : f.dividendYield) : null);
    rate = d?.trailingAnnualDividendRate ?? d?.dividendRate ?? null;
    exDate = d?.exDividendDate ?? null;
    bundle = await buildSymbolAnalysisBundle(yahoo).catch(() => null);
  } catch {
    /* shell */
  }

  const path = `/bist/${symbol}/temettu`;
  const last = sum.last;
  const paidThisYear = sum.byYear.find((y) => y.year === year);
  const lastYear = sum.byYear.find((y) => y.year === year - 1);
  const whenAnswer = last
    ? `${name} son temettüsünün hak kullanım (ex-temettü) tarihi ${trDate(last.date)} idi${sum.months ? `; geçmiş dağıtımları genelde ${sum.months} aylarına denk geliyor` : ''}. Bir sonraki temettünün tarihi ve tutarı genel kurul ya da yönetim kurulu kararıyla kesinleşir ve KAP’ta duyurulur; ödeme hak kullanım tarihinden genelde iki iş günü sonra hesaba geçer.`
    : `${name} için son yıllarda nakit temettü ödemesi görünmüyor. Şirket temettü dağıtmaya karar verirse tarih genel kurulda belirlenir ve KAP’ta duyurulur.`;
  const howMuchAnswer = last
    ? `Son ödeme hisse başı ${tl(last.amount)}.${paidThisYear ? ` ${year} yılında toplam ${tl(paidThisYear.total)} (${paidThisYear.count} ödeme).` : ''}${lastYear ? ` ${year - 1} yılında toplam ${tl(lastYear.total)}.` : ''}${yieldPct ? ` Güncel fiyata göre temettü verimi yaklaşık ${pctTr(yieldPct)}.` : ''}`
    : `Son dönemde dağıtılmış bir nakit temettü olmadığı için hisse başı tutar ve verim hesaplanamıyor.`;

  const faqs = [
    { question: `${symbol} temettü ne zaman yatacak?`, answer: whenAnswer },
    { question: `${symbol} temettü ne kadar?`, answer: howMuchAnswer },
    {
      question: `${symbol} temettü verecek mi?`,
      answer: last
        ? `${name} son ${sum.paidYears} yılın ${sum.paidYears === 1 ? 'birinde' : `${sum.paidYears}’inde`} temettü dağıttı. Gelecek dağıtım şirketin kârına ve genel kurul kararına bağlıdır; kesin bilgi KAP bildirimiyle gelir.`
        : `Geçmiş verilere göre ${name} düzenli temettü dağıtan bir şirket değil. Yeni bir karar KAP’ta duyurulur.`,
    },
    {
      question: 'Temettü hesaba ne zaman geçer?',
      answer:
        'Hak kullanım (ex-temettü) gününden önceki işlem günü sonunda hisseyi elinde tutan yatırımcı temettüye hak kazanır. Ödeme, Türkiye’de T+2 takas nedeniyle genelde hak kullanım tarihinden iki iş günü sonra aracı kurum hesabına geçer.',
    },
  ];

  return (
    <div className="space-y-6">
      <FinancialSchema symbol={symbol} name={name} price={price} currency="TRY" kind="bist" path={path} />
      <FaqSchema items={faqs} />
      <BreadcrumbSchema
        items={[
          { name: 'Bullsye', path: '/' },
          { name: 'BİST', path: '/bist' },
          { name: symbol, path: `/bist/${symbol}` },
          { name: 'Temettü', path },
        ]}
      />

      <BistMatrixShell
        symbol={symbol}
        name={name}
        price={price}
        changePercent={changePercent}
        active="temettu"
        path={path}
        title={`${symbol} Temettü ${year}: Ne Zaman, Ne Kadar?`}
        scoreHint={yieldPct != null ? `verim %${yieldPct.toFixed(1)}` : undefined}
      >
        <dl className="grid gap-2 sm:grid-cols-4">
          {[
            { k: 'Son temettü', v: last ? `${tl(last.amount)}/hisse` : 'Yok' },
            { k: 'Son hak kullanım', v: last ? trDate(last.date) : '—' },
            { k: 'Temettü verimi', v: yieldPct ? pctTr(yieldPct) : '—' },
            { k: 'Yıllık / hisse', v: rate != null && rate > 0 ? tl(rate) : '—' },
          ].map((c) => (
            <div key={c.k} className="rounded-xl border border-[var(--border)] bg-[var(--card)] p-3">
              <dt className="text-xs text-[var(--muted)]">{c.k}</dt>
              <dd className="text-base font-semibold">{c.v}</dd>
            </div>
          ))}
        </dl>

        <section className="space-y-3">
          {faqs.slice(0, 2).map((f) => (
            <div key={f.question} className="space-y-1">
              <h2 className="text-base font-semibold">{f.question}</h2>
              <p className="text-sm leading-relaxed text-[var(--muted)]">{f.answer}</p>
            </div>
          ))}
          {exDate && exDate >= new Date().toISOString().slice(0, 10) ? (
            <p className="text-sm">
              Yaklaşan hak kullanım tarihi: <strong>{trDate(exDate)}</strong>
            </p>
          ) : null}
        </section>

        {sum.byYear.length ? (
          <section className="space-y-2">
            <h2 className="text-base font-semibold">{symbol} temettü geçmişi (yıllara göre)</h2>
            <div className="overflow-x-auto rounded-xl border border-[var(--border)] bg-[var(--card)]">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b border-[var(--border)] text-left text-xs text-[var(--muted)]">
                    <th className="px-3 py-2 font-medium">Yıl</th>
                    <th className="px-3 py-2 text-right font-medium">Ödeme</th>
                    <th className="px-3 py-2 text-right font-medium">Toplam / hisse</th>
                  </tr>
                </thead>
                <tbody>
                  {sum.byYear.map((y) => (
                    <tr key={y.year} className="border-b border-[var(--border)] last:border-0">
                      <td className="px-3 py-2">{y.year}</td>
                      <td className="px-3 py-2 text-right tabular-nums">{y.count}</td>
                      <td className="px-3 py-2 text-right font-medium tabular-nums">{tl(y.total)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <p className="text-xs text-[var(--muted)]">
              Tutarlar bedelsiz ve bölünmelere göre düzeltilmiş hisse başı nakit temettüdür; kesin
              tutarlar için KAP bildirimine bakın.
            </p>
          </section>
        ) : null}

        <SeoSignupCard
          where="dividend"
          symbol={symbol}
          title={`${symbol} hareket edince ilk sen haberdar ol`}
          bullets={[
            `${symbol} istediğin fiyata gelince e-posta alarmı`,
            'Hafta içi 08:30’da günün en yüksek skorlu 5 hissesi e-postanda',
            'Temettü hisselerini tek listede takip et',
          ]}
        />

        {bundle ? (
          <DividendSimModule data={bundle} />
        ) : (
          <p className="text-sm text-[var(--muted)]">
            Simülasyon verisi yüklenemedi.{' '}
            <Link href="/bist/yuksek-temettu-verenler-2026" className="text-[var(--accent)] hover:underline">
              {year} yüksek temettü veren hisseler
            </Link>
          </p>
        )}

        <p className="text-sm">
          <Link href="/bist/yuksek-temettu-verenler-2026" className="text-[var(--accent)] hover:underline">
            {year}’da en yüksek temettü veren BİST hisseleri →
          </Link>
        </p>

        <RelatedSymbolRail symbol={symbol} kind="bist" />
      </BistMatrixShell>
    </div>
  );
}
