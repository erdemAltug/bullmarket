import type { Metadata } from 'next';
import Link from 'next/link';
import type { MarketScoreRow } from '@/db/schema';
import { SeoSignupCard } from '@/components/seo/SeoSignupCard';
import { ShareBar } from '@/components/seo/ShareBar';
import { withLangAlternates } from '@/lib/seo/hreflang';
import { hubOgImages } from '@/lib/seo/og';
import { SITE_URL } from '@/lib/seo/symbols';
import { cn } from '@/lib/utils';
import {
  buildWeeklyReport,
  formatWeekRange,
  type WeeklyMarket,
  type WeeklyRow,
} from '@/lib/weekly-report';

export const revalidate = 3600;

const PATH = '/haftalik-rapor';

function hrefFor(row: MarketScoreRow) {
  return row.category === 'BIST' ? `/bist/${row.displaySymbol}` : `/nasdaq/${row.symbol}`;
}

function money(row: MarketScoreRow) {
  const cur = row.category === 'BIST' ? '₺' : '$';
  return `${cur}${row.price.toLocaleString('tr-TR', { maximumFractionDigits: row.price >= 100 ? 2 : 4 })}`;
}

function signed(v: number, digits = 1) {
  if (Math.abs(v) < 0.05) return '0';
  return `${v >= 0 ? '+' : '-'}${Math.abs(v).toLocaleString('tr-TR', { maximumFractionDigits: digits })}`;
}

/** Turkish order: "+%11,1". */
function signedPct(v: number) {
  const s = signed(v);
  return s === '0' ? '%0' : `${s[0]}%${s.slice(1)}`;
}

function headline(markets: WeeklyMarket[]) {
  const bist = markets.find((m) => m.category === 'BIST');
  return (bist?.scoreUp.length ? bist.scoreUp : bist?.priceUp ?? [])
    .slice(0, 3)
    .map((r) => r.row.displaySymbol);
}

export async function generateMetadata(): Promise<Metadata> {
  const report = await buildWeeklyReport();
  const range = report ? formatWeekRange(report.from, report.to) : null;
  const leaders = report ? headline(report.markets) : [];
  const title = range
    ? `Haftalık Borsa Raporu (${range}): Skoru En Çok Artan Hisseler`
    : 'Haftalık Borsa Raporu: Skoru En Çok Artan Hisseler | Bullsye';
  const description = `${range ? `${range} haftası: ` : ''}${leaders.length ? `${leaders.join(', ')} öne çıktı. ` : ''}BİST ve ABD'de analiz skoru en çok artan ve düşen hisseler, haftanın en yüksek skorluları ve en çok yükselenleri. Her hafta güncellenir.`;
  return {
    title: { absolute: title },
    description,
    alternates: withLangAlternates(PATH),
    openGraph: {
      title,
      description,
      url: `${SITE_URL}${PATH}`,
      type: 'article',
      images: hubOgImages(
        'Haftalık Skor Raporu',
        range ? `${range}${leaders.length ? ` · ${leaders.join(' · ')}` : ''}` : 'BİST ve ABD'
      ),
    },
  };
}

function DeltaTable({ title, rows, mode }: { title: string; rows: WeeklyRow[]; mode: 'score' | 'price' }) {
  if (!rows.length) return null;
  return (
    <section className="space-y-2">
      <h3 className="text-sm font-semibold text-[var(--foreground)]">{title}</h3>
      <div className="overflow-x-auto rounded-2xl border border-[var(--border)] bg-[var(--card)]">
        <table className="w-full text-sm sm:min-w-[420px]">
          <thead>
            <tr className="border-b border-[var(--border)] text-left text-[11px] uppercase tracking-wide text-[var(--muted)]">
              <th className="px-4 py-2.5 font-medium">Sembol</th>
              <th className="hidden px-4 py-2.5 text-right font-medium sm:table-cell">Fiyat</th>
              <th className="px-4 py-2.5 text-right font-medium">Haftalık</th>
              <th className="px-4 py-2.5 text-right font-medium">Skor</th>
            </tr>
          </thead>
          <tbody>
            {rows.map((r) => (
              <tr key={r.row.symbol} className="border-b border-[var(--border)] last:border-0">
                <td className="px-3 py-2 sm:px-4">
                  <Link href={hrefFor(r.row)} className="font-semibold hover:text-[var(--accent)]">
                    {r.row.displaySymbol}
                  </Link>
                  <span className="ml-2 hidden text-xs text-[var(--muted)] sm:inline">{r.row.name}</span>
                </td>
                <td className="hidden px-4 py-2 text-right tabular-nums sm:table-cell">{money(r.row)}</td>
                <td
                  className={cn(
                    'px-4 py-2 text-right tabular-nums',
                    r.priceChangePct >= 0 ? 'text-emerald-400' : 'text-rose-400'
                  )}
                >
                  {signedPct(r.priceChangePct)}
                </td>
                <td className="px-4 py-2 text-right tabular-nums">
                  {mode === 'score' ? (
                    <span>
                      <span className="text-[var(--muted)]">{r.scoreFrom} → </span>
                      <span className="font-semibold">{r.row.score}</span>{' '}
                      <span className={r.scoreDelta >= 0 ? 'text-emerald-400' : 'text-rose-400'}>
                        ({signed(r.scoreDelta, 0)})
                      </span>
                    </span>
                  ) : (
                    <span className="font-semibold">{r.row.score}</span>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>
  );
}

function MarketSection({ m, range }: { m: WeeklyMarket; range: string }) {
  const leaders = m.scoreUp.slice(0, 3).map((r) => `${r.row.displaySymbol} (${signed(r.scoreDelta, 0)})`);
  return (
    <section className="space-y-5">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <h2 className="text-xl font-semibold tracking-tight">{m.label}</h2>
        {leaders.length ? (
          <ShareBar
            path={PATH}
            text={`${range} ${m.category === 'BIST' ? 'BİST' : 'ABD'}: skoru en çok artanlar ${leaders.join(', ')} · Bullsye haftalık rapor`}
            source={`weekly_${m.category.toLowerCase()}`}
          />
        ) : null}
      </div>

      <DeltaTable title="Skoru en çok artan 10 hisse" rows={m.scoreUp} mode="score" />
      <DeltaTable title="Skoru en çok düşen 10 hisse" rows={m.scoreDown} mode="score" />
      <div className="grid gap-5 lg:grid-cols-2">
        <DeltaTable title="Haftanın en çok yükselenleri" rows={m.priceUp} mode="price" />
        <DeltaTable title="Haftanın en çok düşenleri" rows={m.priceDown} mode="price" />
      </div>

      {m.topScores.length ? (
        <section className="space-y-2">
          <h3 className="text-sm font-semibold">Şu an en yüksek skorlu 10 hisse</h3>
          <div className="flex flex-wrap gap-2">
            {m.topScores.map((r) => (
              <Link
                key={r.symbol}
                href={hrefFor(r)}
                className="inline-flex items-center gap-2 rounded-full border border-[var(--border)] px-3 py-1 text-xs hover:border-[var(--accent)]"
              >
                <span className="font-semibold">{r.displaySymbol}</span>
                <span className="tabular-nums text-[var(--accent)]">{r.score}</span>
              </Link>
            ))}
          </div>
        </section>
      ) : null}
    </section>
  );
}

export default async function WeeklyReportPage() {
  const report = await buildWeeklyReport();
  const range = report ? formatWeekRange(report.from, report.to) : '';
  const hasData = report?.markets.some((m) => m.scoreUp.length || m.topScores.length);

  return (
    <div className="mx-auto max-w-4xl space-y-10">
      <header className="space-y-3">
        <p className="text-xs font-semibold uppercase tracking-wider text-[var(--accent)]">
          Bullsye haftalık rapor{range ? ` · ${range}` : ''}
        </p>
        <h1 className="text-3xl font-semibold tracking-tight">
          Haftalık Borsa Raporu: Skoru en çok artan ve düşen hisseler
        </h1>
        <p className="text-sm leading-relaxed text-[var(--muted)]">
          Her gün Borsa İstanbul ve ABD borsalarında yüzlerce hisseyi tarayıp 0–100 arası bir
          analiz skoru hesaplıyoruz. Bu rapor, son yedi günde skoru en çok değişen hisseleri,
          haftanın en çok yükselen ve düşenlerini ve şu an skoru en yüksek olanları tek sayfada
          topluyor. Skorun değişmesi, bir hissenin görünümünün haftalar içinde nasıl
          değiştiğini fiyat grafiğinden daha erken gösterebilir.
        </p>
        <ShareBar path={PATH} text={`Bullsye haftalık borsa raporu${range ? ` (${range})` : ''}`} source="weekly" />
      </header>

      {hasData && report ? (
        report.markets.map((m) => <MarketSection key={m.category} m={m} range={range} />)
      ) : (
        <p className="rounded-xl border border-dashed border-[var(--border)] p-6 text-center text-sm text-[var(--muted)]">
          Rapor şu an hazırlanıyor. Birkaç dakika sonra tekrar bak.
        </p>
      )}

      <SeoSignupCard
        where="weekly"
        title="Takip ettiğin hisselerin skoru değişince ilk sen bil"
        bullets={[
          'Skor belirlediğin seviyeyi geçince e-posta',
          'Hafta içi 08:30’da günün en yüksek skorlu 5 hissesi e-postanda',
          'Fiyat ve günlük % hareket alarmları, ücretsiz',
        ]}
      />

      <section className="space-y-2 text-sm leading-relaxed text-[var(--muted)]">
        <h2 className="text-lg font-semibold text-[var(--foreground)]">Bu rapor nasıl okunur?</h2>
        <p>
          <strong className="font-medium text-[var(--foreground)]">Skor değişimi</strong>, hissenin
          bir hafta önceki skoru ile bugünkü skoru arasındaki farktır. Fiyat yerinde sayarken skoru
          artan bir hisse, hacim ve momentumun güçlendiğine; fiyatı yükselirken skoru düşen bir hisse
          ise yükselişin zayıfladığına işaret edebilir. Skor tek başına alım ya da satım gerekçesi
          değildir; hisse sayfasında analist hedef fiyatını, skor geçmişini ve haberleri birlikte
          incele.{' '}
          <Link href="/metodoloji" className="text-[var(--accent)] hover:underline">
            Skor nasıl hesaplanır?
          </Link>
        </p>
        <p>
          Haftalık değişimler, bedelsiz sermaye artırımı gibi fiyat ayarlamalarından etkilenmemesi için
          olağan dışı sıçramalar rapordan çıkarılır. Bu sayfa bilgi amaçlıdır, yatırım tavsiyesi
          değildir.
        </p>
      </section>

      <nav aria-label="İlgili listeler" className="flex flex-wrap gap-2">
        {[
          { href: '/bist/en-cok-yukselen-hisseler', label: 'Bugün en çok yükselen hisseler' },
          { href: '/bist/en-cok-dusen-hisseler', label: 'Bugün en çok düşen hisseler' },
          { href: '/bist/en-yuksek-skorlu-hisseler', label: 'En yüksek skorlu BİST hisseleri' },
          { href: '/nasdaq/en-cok-yukselen-hisseler', label: 'NASDAQ en çok yükselenler' },
          { href: '/targets', label: 'Analist hedef fiyatları' },
        ].map((l) => (
          <Link
            key={l.href}
            href={l.href}
            className="rounded-full border border-[var(--border)] px-3 py-1 text-xs hover:border-[var(--accent)] hover:text-[var(--accent)]"
          >
            {l.label}
          </Link>
        ))}
      </nav>
    </div>
  );
}
