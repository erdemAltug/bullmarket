import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound, permanentRedirect } from 'next/navigation';
import {
  BreadcrumbSchema,
  FaqSchema,
} from '@/components/seo/FinancialSchema';
import { SeoSignupCard } from '@/components/seo/SeoSignupCard';
import { ShareScorecardButton } from '@/components/seo/ShareScorecardButton';
import { fetchFundamentals } from '@/lib/api/yahoo';
import { getScoresByDisplay } from '@/lib/score-scan';
import { bistShortName } from '@/lib/seo/bist-names';
import { absoluteCanonical } from '@/lib/seo/canonical';
import { shortCompanyName } from '@/lib/seo/company-name';
import {
  buildComparePairs,
  findComparePair,
  parseCompareSlug,
  relatedComparePairs,
  type ComparePair,
} from '@/lib/seo/compare-pairs';
import { isCoreUsSymbol } from '@/lib/seo/core-index';
import { withLangAlternates } from '@/lib/seo/hreflang';
import { NOINDEX_FOLLOW } from '@/lib/seo/index-policy';
import { ISR_STATIC_TOP_N } from '@/lib/seo/matrix';
import { asYieldPercent } from '@/lib/seo/symbol-verdict';
import { SITE_URL, toYahooSymbol } from '@/lib/seo/symbols';
import type { CompareMetrics } from '@/types';

export const revalidate = 86400;
export const dynamicParams = true;

type Props = { params: Promise<{ pair: string }> };

const YEAR = new Date().getFullYear();

export async function generateStaticParams() {
  return buildComparePairs()
    .slice(0, ISR_STATIC_TOP_N)
    .map((p) => ({ pair: p.slug }));
}

type Side = CompareMetrics & { label: string };

function marketFor(a: string, b: string, known?: ComparePair): 'bist' | 'us' {
  if (known) return known.market;
  return isCoreUsSymbol(a) && isCoreUsSymbol(b) ? 'us' : 'bist';
}

async function loadSide(ticker: string, market: 'bist' | 'us'): Promise<Side | null> {
  try {
    const f = await fetchFundamentals(market === 'bist' ? toYahooSymbol(ticker) : ticker);
    const label =
      (market === 'bist' ? bistShortName(ticker) : null) ||
      shortCompanyName(f.name ?? '', ticker) ||
      ticker;
    return {
      symbol: ticker,
      label,
      name: f.name,
      price: f.price,
      trailingPE: f.trailingPE,
      priceToBook: f.priceToBook,
      yearReturn: f.yearReturn,
      earningsGrowth: f.earningsGrowth,
      beta: f.beta,
      dividendYield: asYieldPercent(f.dividendYield),
    };
  } catch {
    return null;
  }
}

function resolve(raw: string) {
  const parsed = parseCompareSlug(raw);
  if (!parsed) return null;
  const slug = [parsed.a, parsed.b].map((s) => s.toLowerCase()).sort().join('-vs-');
  const known = findComparePair(slug);
  const [a, b] = known ? [known.a, known.b] : slug.split('-vs-').map((s) => s.toUpperCase());
  return { a, b, slug, known, market: marketFor(a, b, known) };
}

/** Turkish question particle by vowel harmony: "Aygaz mı", "Ereğli mi", "Koç mu". */
function mi(word: string): string {
  const v = word.toLocaleLowerCase('tr-TR').match(/[aıeiouöü](?=[^aıeiouöü]*$)/)?.[0];
  const p = v === 'a' || v === 'ı' ? 'mı' : v === 'o' || v === 'u' ? 'mu' : v === 'ö' || v === 'ü' ? 'mü' : 'mi';
  return `${word} ${p}`;
}

const pct = (n: number, d = 1) =>
  `%${n.toLocaleString('tr-TR', { maximumFractionDigits: d, minimumFractionDigits: d })}`;
const signedPct = (n: number) => `${n >= 0 ? '+' : '-'}${pct(Math.abs(n))}`;
const fix = (n: number, d: number) => n.toLocaleString('tr-TR', { maximumFractionDigits: d, minimumFractionDigits: d });

/** Plain-language findings, one per metric that both sides have. */
function findings(l: Side, r: Side, scores: Map<string, number>) {
  const out: { q: string; a: string }[] = [];
  const pe = (s: Side) => (s.trailingPE != null && s.trailingPE > 0 ? s.trailingPE : null);

  if (pe(l) && pe(r)) {
    const [cheap, dear] = pe(l)! < pe(r)! ? [l, r] : [r, l];
    const gap = ((pe(dear)! - pe(cheap)!) / pe(dear)!) * 100;
    out.push({
      q: `${mi(l.label)}, ${mi(r.label)} daha ucuz?`,
      a: `F/K oranına göre ${cheap.label} (${cheap.symbol}) daha ucuz: ${fix(pe(cheap)!, 1)} F/K ile işlem görüyor, ${dear.label} ise ${fix(pe(dear)!, 1)} F/K ile. Aradaki iskonto yaklaşık ${pct(gap, 0)}. Düşük F/K tek başına fırsat demek değildir; kâr büyümesi ve borçluluk farkı çarpan farkını açıklayabilir.`,
    });
  }

  if (l.priceToBook != null && r.priceToBook != null && l.priceToBook > 0 && r.priceToBook > 0) {
    const [low, high] = l.priceToBook < r.priceToBook ? [l, r] : [r, l];
    out.push({
      q: `PD/DD’ye göre hangisi daha cazip?`,
      a: `${low.label} ${fix(low.priceToBook!, 2)} PD/DD ile defter değerine daha yakın fiyatlanıyor; ${high.label} ise ${fix(high.priceToBook!, 2)}. PD/DD özellikle banka, holding ve GYO gibi bilançosu ağır şirketlerde önemlidir.`,
    });
  }

  if (l.yearReturn != null && r.yearReturn != null) {
    const [win, lose] = l.yearReturn >= r.yearReturn ? [l, r] : [r, l];
    out.push({
      q: `Son 1 yılda hangisi daha çok kazandırdı?`,
      a: `Son 12 ayda ${win.label} ${signedPct(win.yearReturn!)}, ${lose.label} ${signedPct(lose.yearReturn!)} getiri sağladı. Aradaki fark ${fix(Math.abs(win.yearReturn! - lose.yearReturn!), 1)} puan.`,
    });
  }

  if (l.dividendYield != null || r.dividendYield != null) {
    const ly = l.dividendYield ?? 0;
    const ry = r.dividendYield ?? 0;
    const [hi, lo] = ly >= ry ? [l, r] : [r, l];
    const loY = lo.dividendYield ?? 0;
    out.push({
      q: `Hangisi daha çok temettü veriyor?`,
      a:
        loY > 0
          ? `Temettü veriminde ${hi.label} ${pct(hi.dividendYield!)} ile önde; ${lo.label} tarafında verim ${pct(loY)}. Verim, son dağıtılan temettünün güncel fiyata oranıdır ve her yıl değişebilir.`
          : `${hi.label} ${pct(hi.dividendYield!)} temettü verimine sahip; ${lo.label} için son dönemde temettü verimi görünmüyor.`,
    });
  }

  if (l.beta != null && r.beta != null) {
    const [calm, wild] = l.beta <= r.beta ? [l, r] : [r, l];
    out.push({
      q: `Hangisi daha az riskli (daha az oynak)?`,
      a: `Beta değerine göre ${calm.label} (${fix(calm.beta!, 2)}) piyasaya göre daha sakin, ${wild.label} (${fix(wild.beta!, 2)}) daha oynak hareket ediyor. Beta 1’in üzerindeyse hisse endeksten daha sert iner ve çıkar.`,
    });
  }

  const sl = scores.get(l.symbol);
  const sr = scores.get(r.symbol);
  if (sl != null && sr != null) {
    const [top, other] = sl >= sr ? [l, r] : [r, l];
    out.push({
      q: `Bullsye skoruna göre hangisi önde?`,
      a: `Bugünkü Bullsye analiz skorunda ${top.symbol} ${scores.get(top.symbol)}/100, ${other.symbol} ${scores.get(other.symbol)}/100. Skor; günlük momentum, gün içi fiyat konumu, işlem hacmi ve F/K değerlemesini birleştiren, yaklaşık 15 dakikada bir güncellenen bir tarama göstergesidir.`,
    });
  }
  return out;
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const r = resolve((await params).pair);
  if (!r) return { title: 'Karşılaştırma' };
  const { a, b, slug, known, market } = r;
  const [left, right] = await Promise.all([loadSide(a, market), loadSide(b, market)]);
  const path = `/karsilastir/${slug}`;
  const names = left && right && left.label !== a && right.label !== b ? ` ${mi(left.label)}, ${mi(right.label)}?` : '';
  const base = `${a} vs ${b} Hisse Karşılaştırma ${YEAR}:`;
  const title = names && (base + names).length <= 70 ? base + names : `${a} vs ${b}: Hangisi Daha İyi? F/K, Temettü, Getiri ${YEAR}`;
  const pe =
    left?.trailingPE && right?.trailingPE
      ? ` F/K: ${a} ${fix(left.trailingPE, 1)}, ${b} ${fix(right.trailingPE, 1)}.`
      : '';
  const description = `${left?.label ?? a} ve ${right?.label ?? b} yan yana: hangisi daha ucuz, hangisi daha çok temettü veriyor, son 1 yılda hangisi kazandırdı?${pe} Güncel veriler, yatırım tavsiyesi değildir.`;
  const og = `${SITE_URL}/api/og?symbol=${a}-vs-${b}&label=Karşılaştırma&type=${market === 'bist' ? 'BIST' : 'US'}`;

  return {
    title: { absolute: title },
    description,
    keywords: [`${a} vs ${b}`, `${a} ${b} karşılaştırma`, `${mi(a)} ${mi(b)}`],
    alternates: withLangAlternates(path),
    // Only curated pairs are indexed; any other slug still renders for users.
    robots: known ? undefined : NOINDEX_FOLLOW,
    openGraph: {
      title,
      description,
      url: absoluteCanonical(path),
      images: [{ url: og, width: 1200, height: 630 }],
    },
    twitter: { card: 'summary_large_image', title, description, images: [og] },
  };
}

function MetricRow({
  label,
  a,
  b,
  fmt,
  better,
}: {
  label: string;
  a: number | null;
  b: number | null;
  fmt: (n: number) => string;
  /** Which value wins: 'low' (F/K), 'high' (getiri) or none. */
  better?: 'low' | 'high';
}) {
  const win =
    better && a != null && b != null && a !== b
      ? (better === 'low' ? a < b : a > b)
        ? 'a'
        : 'b'
      : null;
  const cell = (v: number | null, side: 'a' | 'b') => (
    <td
      className={`py-2 text-right text-sm tabular-nums ${win === side ? 'font-semibold text-emerald-400' : 'font-medium'}`}
    >
      {v == null ? '—' : fmt(v)}
    </td>
  );
  return (
    <tr className="border-b border-[var(--border)] last:border-0">
      <td className="py-2 pr-3 text-sm text-[var(--muted)]">{label}</td>
      {cell(a, 'a')}
      {cell(b, 'b')}
    </tr>
  );
}

export default async function KarsilastirPairPage({ params }: Props) {
  const raw = (await params).pair.toLowerCase();
  const r = resolve(raw);
  if (!r) notFound();
  if (raw !== r.slug) permanentRedirect(`/karsilastir/${r.slug}`);
  const { a, b, slug, known, market } = r;

  const [left, right, scores] = await Promise.all([
    loadSide(a, market),
    loadSide(b, market),
    getScoresByDisplay([a, b], market === 'bist' ? 'BIST' : 'US'),
  ]);

  // Ad-hoc pairs with an unknown ticker would be empty shells.
  if (!known && (!left || !right)) notFound();

  const labelA = left?.label ?? a;
  const labelB = right?.label ?? b;
  const path = `/karsilastir/${slug}`;
  const facts = left && right ? findings(left, right, scores) : [];
  const faqs = [
    ...facts.slice(0, 4).map((f) => ({ question: f.q, answer: f.a })),
    {
      question: `${mi(labelA)}, ${mi(labelB)} alınır?`,
      answer:
        'Bu sayfa iki hisseyi kamuya açık verilerle yan yana koyar; alım ya da satım önerisi değildir. Tek bir çarpana bakmak yerine değerleme, büyüme, temettü ve risk farkını birlikte değerlendirin.',
    },
  ];

  const prefix = market === 'bist' ? '/bist' : '/nasdaq';
  const related = known ? relatedComparePairs(known, 12) : [];

  return (
    <article className="mx-auto max-w-3xl space-y-6">
      <FaqSchema items={faqs} />
      <BreadcrumbSchema
        items={[
          { name: 'Bullsye', path: '/' },
          { name: 'Karşılaştır', path: '/karsilastir' },
          { name: `${a} vs ${b}`, path },
        ]}
      />

      <header className="space-y-2">
        <p className="text-xs uppercase tracking-wider text-[var(--muted)]">
          Hisse karşılaştırma{known?.sectorTr ? ` · ${known.sectorTr}` : ''} · {YEAR}
        </p>
        <h1 className="text-3xl font-semibold tracking-tight">
          {a} vs {b}
          {labelA !== a || labelB !== b ? (
            <span className="mt-1 block text-lg font-medium text-[var(--muted)]">
              {mi(labelA)}, {mi(labelB)}?
            </span>
          ) : null}
        </h1>
        <p className="text-sm text-[var(--muted)]">
          F/K, PD/DD, 1 yıllık getiri, temettü verimi, beta ve Bullsye skoru yan yana. Daha iyi olan
          değer yeşil.{' '}
          <Link href={`${prefix}/${a}`} className="text-[var(--accent)] hover:underline">
            {a} detay
          </Link>
          {' · '}
          <Link href={`${prefix}/${b}`} className="text-[var(--accent)] hover:underline">
            {b} detay
          </Link>
        </p>
        <ShareScorecardButton symbol={`${a} vs ${b}`} path={path} scoreHint="kıyas" />
      </header>

      {left && right ? (
        <div className="overflow-x-auto rounded-2xl border border-[var(--border)] bg-[var(--card)] p-4">
          <table className="w-full min-w-[300px]">
            <thead>
              <tr className="text-left text-xs text-[var(--muted)]">
                <th className="pb-2">Metrik</th>
                <th className="pb-2 text-right">{a}</th>
                <th className="pb-2 text-right">{b}</th>
              </tr>
            </thead>
            <tbody>
              <MetricRow
                label="Fiyat"
                a={left.price}
                b={right.price}
                fmt={(n) => `${market === 'bist' ? '₺' : '$'}${n.toLocaleString('tr-TR', { maximumFractionDigits: 2 })}`}
              />
              <MetricRow
                label="Bullsye skoru"
                a={scores.get(a) ?? null}
                b={scores.get(b) ?? null}
                fmt={(n) => `${n}/100`}
                better="high"
              />
              <MetricRow
                label="F/K"
                a={left.trailingPE && left.trailingPE > 0 ? left.trailingPE : null}
                b={right.trailingPE && right.trailingPE > 0 ? right.trailingPE : null}
                fmt={(n) => fix(n, 1)}
                better="low"
              />
              <MetricRow label="PD/DD" a={left.priceToBook} b={right.priceToBook} fmt={(n) => fix(n, 2)} better="low" />
              <MetricRow label="1 yıllık getiri" a={left.yearReturn} b={right.yearReturn} fmt={signedPct} better="high" />
              <MetricRow
                label="Kâr büyümesi"
                a={left.earningsGrowth}
                b={right.earningsGrowth}
                fmt={(n) => signedPct(n * 100)}
                better="high"
              />
              <MetricRow label="Temettü verimi" a={left.dividendYield} b={right.dividendYield} fmt={(n) => pct(n, 2)} better="high" />
              <MetricRow label="Beta" a={left.beta} b={right.beta} fmt={(n) => fix(n, 2)} />
            </tbody>
          </table>
        </div>
      ) : (
        <p className="text-sm text-[var(--muted)]">
          Kıyas verisi şu an alınamadı.{' '}
          <Link href={`/compare?a=${a}&b=${b}`} className="text-[var(--accent)]">
            İnteraktif karşılaştırma aracını dene
          </Link>
        </p>
      )}

      {facts.length ? (
        <section className="space-y-4">
          <h2 className="text-xl font-semibold tracking-tight">
            {a} ve {b} karşılaştırması: öne çıkanlar
          </h2>
          {facts.map((f) => (
            <div key={f.q} className="space-y-1">
              <h3 className="text-sm font-semibold">{f.q}</h3>
              <p className="text-sm leading-relaxed text-[var(--muted)]">{f.a}</p>
            </div>
          ))}
          <p className="text-xs text-[var(--muted)]">
            Veriler günlük güncellenir; yatırım tavsiyesi değildir.
          </p>
        </section>
      ) : null}

      <SeoSignupCard
        where="compare"
        symbol={`${a}-${b}`}
        title={`${labelA} ve ${labelB} için alarm kur, hareket edince haber al`}
        bullets={[
          `${a} veya ${b} istediğin fiyata gelince e-posta`,
          'Günlük % hareket ya da skor eşiği aşılınca bildirim',
          'Hafta içi 08:30’da günün en yüksek skorlu 5 hissesi e-postanda',
        ]}
      />

      {related.length ? (
        <section>
          <h2 className="mb-2 text-sm font-semibold">
            Benzer karşılaştırmalar
            {known?.sectorSlug ? (
              <>
                {' · '}
                <Link
                  href={`${prefix}/sektor/${known.sectorSlug}`}
                  className="font-normal text-[var(--accent)] hover:underline"
                >
                  {known.sectorTr} hisseleri
                </Link>
              </>
            ) : null}
          </h2>
          <ul className="flex flex-wrap gap-2 text-sm">
            {related.map((p) => (
              <li key={p.slug}>
                <Link
                  href={`/karsilastir/${p.slug}`}
                  className="rounded-lg border border-[var(--border)] px-2.5 py-1 text-[var(--accent)] hover:bg-[var(--surface)]"
                >
                  {p.a} vs {p.b}
                </Link>
              </li>
            ))}
          </ul>
        </section>
      ) : null}
    </article>
  );
}
