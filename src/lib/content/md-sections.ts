import type { ContentSection } from '@/content/types';

export function slugifyHeading(heading: string): string {
  return heading
    .toLocaleLowerCase('tr-TR')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/ğ/g, 'g')
    .replace(/ü/g, 'u')
    .replace(/ş/g, 's')
    .replace(/ı/g, 'i')
    .replace(/ö/g, 'o')
    .replace(/ç/g, 'c')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '');
}

/**
 * Split markdown body into ContentSection[] using ## headings. Inside a
 * section, paragraphs, ### subheadings and bullet / numbered lists keep their
 * order in `blocks`; `paragraphs` and `bullets` stay for schema text.
 */
export function markdownToSections(body: string): ContentSection[] {
  const lines = body.replace(/\r\n/g, '\n').trim().split('\n');
  const sections: ContentSection[] = [];
  let current: ContentSection | null = null;
  let paraBuf: string[] = [];
  let list: { type: 'ul' | 'ol'; items: string[] } | null = null;

  function flushPara() {
    if (!current) return;
    const text = paraBuf.join(' ').trim();
    if (text) {
      current.paragraphs.push(text);
      current.blocks!.push({ type: 'p', text });
    }
    paraBuf = [];
  }

  function flushList() {
    if (!current || !list || !list.items.length) {
      list = null;
      return;
    }
    current.bullets = [...(current.bullets ?? []), ...list.items];
    current.blocks!.push({ type: list.type, items: list.items });
    list = null;
  }

  for (const line of lines) {
    const h2 = /^##\s+(.+)$/.exec(line);
    if (h2) {
      flushPara();
      flushList();
      if (current) sections.push(current);
      const heading = h2[1].trim();
      current = {
        id: slugifyHeading(heading),
        heading,
        paragraphs: [],
        blocks: [],
      };
      continue;
    }

    if (!current) continue;

    const h3 = /^###\s+(.+)$/.exec(line);
    if (h3) {
      flushPara();
      flushList();
      current.blocks!.push({ type: 'h3', text: h3[1].trim() });
      continue;
    }

    const bullet = /^[-*]\s+(.+)$/.exec(line);
    const numbered = /^\d+[.)]\s+(.+)$/.exec(line);
    if (bullet || numbered) {
      flushPara();
      const type = bullet ? 'ul' : 'ol';
      if (list && list.type !== type) flushList();
      list ??= { type, items: [] };
      list.items.push((bullet ?? numbered)![1].trim());
      continue;
    }

    if (line.trim() === '') {
      flushPara();
      flushList();
      continue;
    }

    flushList();
    paraBuf.push(line.trim());
  }

  flushPara();
  flushList();
  if (current) sections.push(current);
  return sections;
}
