import type { Metadata } from 'next';
import Link from 'next/link';
import { buildComparePairs, type ComparePair } from '@/lib/seo/compare-pairs';
import { absoluteCanonical } from '@/lib/seo/canonical';
import { withLangAlternates } from '@/lib/seo/hreflang';

export const revalidate = 86_400;

const YEAR = new Date().getFullYear();
const TITLE = `Hisse Karşılaştırma ${YEAR}: Hangisi Daha İyi? Sektör Sektör X vs Y`;
const DESCRIPTION =
  'THYAO mu PGSUS mu, AKBNK mı ISCTR mı, NVDA mı AMD mi? Aynı sektördeki hisseleri F/K, PD/DD, temettü, 1 yıllık getiri ve Bullsye skoruyla yan yana karşılaştır.';

export const metadata: Metadata = {
  title: { absolute: TITLE },
  description: DESCRIPTION,
  alternates: withLangAlternates('/karsilastir'),
  openGraph: { title: TITLE, description: DESCRIPTION, url: absoluteCanonical('/karsilastir') },
};

function groups(pairs: ComparePair[]) {
  const map = new Map<string, { title: string; market: string; items: ComparePair[] }>();
  for (const p of pairs) {
    const title = p.sectorTr ?? (p.market === 'us' ? 'ABD popüler' : 'BİST');
    const key = `${p.market}:${title}`;
    if (!map.has(key)) map.set(key, { title, market: p.market, items: [] });
    map.get(key)!.items.push(p);
  }
  return [...map.values()].sort((x, y) => (x.market === y.market ? 0 : x.market === 'bist' ? -1 : 1));
}

export default function KarsilastirIndexPage() {
  const pairs = buildComparePairs();
  return (
    <div className="mx-auto max-w-4xl space-y-8">
      <header className="space-y-2">
        <h1 className="text-3xl font-semibold tracking-tight">Hisse karşılaştırma</h1>
        <p className="text-sm leading-relaxed text-[var(--muted)]">
          Aynı sektördeki {pairs.length} hisse çifti: hangisi daha ucuz, hangisi daha çok temettü
          veriyor, son bir yılda hangisi kazandırdı? Listede olmayan iki hisse için{' '}
          <Link href="/compare" className="text-[var(--accent)] hover:underline">
            interaktif karşılaştırma aracı
          </Link>
          .
        </p>
      </header>
      {groups(pairs).map((g) => (
        <section key={`${g.market}-${g.title}`} className="space-y-2">
          <h2 className="text-sm font-semibold">
            {g.market === 'us' && g.title !== 'ABD popüler' ? `ABD · ${g.title}` : g.title}
          </h2>
          <ul className="flex flex-wrap gap-2">
            {g.items.map((p) => (
              <li key={p.slug}>
                <Link
                  href={`/karsilastir/${p.slug}`}
                  className="inline-block rounded-lg border border-[var(--border)] bg-[var(--card)] px-3 py-1.5 text-sm hover:border-[var(--accent)]/40 hover:text-[var(--accent)]"
                >
                  {p.a} vs {p.b}
                </Link>
              </li>
            ))}
          </ul>
        </section>
      ))}
    </div>
  );
}
