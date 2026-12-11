export type ContentLevel = 'baslangic' | 'orta' | 'ileri';

export type ContentBlock =
  | { type: 'p'; text: string }
  | { type: 'h3'; text: string }
  | { type: 'ul'; items: string[] }
  | { type: 'ol'; items: string[] };

export interface ContentSection {
  id: string;
  heading: string;
  paragraphs: string[];
  bullets?: string[];
  /** Body in source order (markdown content). Renderers prefer this. */
  blocks?: ContentBlock[];
}

export interface ToolCta {
  href: string;
  label: string;
  blurb: string;
}

export interface ContentFaq {
  question: string;
  answer: string;
}

export interface EducationLesson {
  category: string;
  categoryTitle: string;
  slug: string;
  title: string;
  description: string;
  keywords: string[];
  level: ContentLevel;
  publishedAt: string;
  updatedAt: string;
  readingMinutes: number;
  sections: ContentSection[];
  faqs: ContentFaq[];
  toolCta: ToolCta;
}

export interface BlogPost {
  slug: string;
  title: string;
  description: string;
  keywords: string[];
  publishedAt: string;
  updatedAt: string;
  readingMinutes: number;
  tags: string[];
  sections: ContentSection[];
  faqs: ContentFaq[];
  toolCta: ToolCta;
  /** Too short to rank: noindex + left out of the sitemap. */
  thin?: boolean;
}

export const EDUCATION_CATEGORIES = [
  {
    slug: 'borsa-temelleri',
    title: 'Borsa & Hisse Temelleri',
    description:
      'Yeni başlayanlar için borsa, temettü ve temel değerleme kavramları.',
  },
  {
    slug: 'teknik-analiz',
    title: 'Teknik Analiz & Sinyaller',
    description:
      'RSI, Golden Cross, destek-direnç ve canlı sinyal okuma rehberleri.',
  },
  {
    slug: 'yatirim-araclari',
    title: 'Fonlar & Yatırım Araçları',
    description:
      'TEFAS fonları, ABD hisseleri, altın ve BES: birikimini nereye, nasıl yatırırsın.',
  },
  {
    slug: 'kripto-risk',
    title: 'Kripto & Risk Yönetimi',
    description:
      'Stop-loss, pozisyon boyutu ve smart money takip stratejileri.',
  },
] as const;
