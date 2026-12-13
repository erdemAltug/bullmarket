import type { Metadata } from 'next';
import Link from 'next/link';
import { CheckCircle2, MailX, Sunrise, TriangleAlert } from 'lucide-react';
import { DigestEmailForm } from '@/components/growth/DigestEmailForm';
import { NOINDEX_FOLLOW } from '@/lib/seo/index-policy';

export const metadata: Metadata = {
  title: 'Sabah Özeti Aboneliği',
  description: 'Hafta içi 08:30’da günün en yüksek skorlu 5 hissesi e-postanda.',
  robots: NOINDEX_FOLLOW,
};

type Props = { searchParams: Promise<{ durum?: string }> };

const STATES = {
  onaylandi: {
    icon: CheckCircle2,
    tone: 'text-[var(--accent)]',
    title: 'Aboneliğin onaylandı',
    body: 'İlk sabah özeti bir sonraki iş günü 08:30’da gelen kutunda olacak. O zamana kadar bugünün listesine göz atabilirsin.',
  },
  gecersiz: {
    icon: TriangleAlert,
    tone: 'text-amber-400',
    title: 'Bağlantı geçersiz ya da süresi dolmuş',
    body: 'Aşağıdan e-posta adresini yeniden yaz, sana yeni bir onay bağlantısı gönderelim.',
  },
  cikis: {
    icon: MailX,
    tone: 'text-[var(--muted)]',
    title: 'Abonelikten çıktın',
    body: 'Artık sabah özeti göndermeyeceğiz. Fikrini değiştirirsen aşağıdan tekrar abone olabilirsin.',
  },
} as const;

export default async function AbonelikPage({ searchParams }: Props) {
  const { durum } = await searchParams;
  const state = durum && durum in STATES ? STATES[durum as keyof typeof STATES] : null;
  const Icon = state?.icon ?? Sunrise;

  return (
    <div className="mx-auto max-w-lg space-y-6 py-8">
      <div className="rounded-2xl border border-[var(--border)] bg-[var(--card)] p-6">
        <Icon className={`size-8 ${state?.tone ?? 'text-[var(--accent)]'}`} />
        <h1 className="mt-3 text-xl font-semibold text-[var(--foreground)]">
          {state?.title ?? 'Bullsye sabah özeti'}
        </h1>
        <p className="mt-2 text-sm leading-relaxed text-[var(--muted)]">
          {state?.body ??
            'Hafta içi her sabah 08:30’da günün en yüksek skorlu 5 hissesi, skoru ve kısa gerekçesiyle e-postanda. Ücretsiz, tek tıkla çıkış.'}
        </p>
        {durum !== 'onaylandi' ? <DigestEmailForm source={`abonelik_${durum ?? 'direct'}`} className="mt-5" /> : null}
      </div>

      {durum === 'onaylandi' ? (
        <div className="grid gap-3 sm:grid-cols-2">
          <Link
            href="/bist/en-yuksek-skorlu-hisseler"
            className="rounded-xl border border-[var(--border)] bg-[var(--card)] p-4 text-sm font-medium text-[var(--foreground)] transition hover:border-[var(--accent)]/40"
          >
            Bugünün en yüksek skorlu BİST hisseleri →
          </Link>
          <Link
            href="/alerts"
            className="rounded-xl border border-[var(--border)] bg-[var(--card)] p-4 text-sm font-medium text-[var(--foreground)] transition hover:border-[var(--accent)]/40"
          >
            Takip ettiğin hisseye fiyat alarmı kur →
          </Link>
        </div>
      ) : null}
    </div>
  );
}
