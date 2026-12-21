import { readFileSync } from 'node:fs';
import { join } from 'node:path';

// Інформаційні сторінки без даних клінік (міграція з Tilda, крок 1 – тексти дослівно): content/info/<slug>.md.
// Формат .md: front matter (url, lang, title, description, h1, eyebrow, lead, city, form);
// розділи «## вид: Заголовок» (заголовок може бути порожній), пункти розділу «### Назва».
// Вид розділу задає вигляд (components/info/InfoPage.tsx): text | cards | links | steps | accordion | cities | notice | note.
// У тексті: абзаци, «- пункт», «1. пункт», **жирний**, [текст](адреса).

export type InfoKind = 'text' | 'cards' | 'links' | 'steps' | 'accordion' | 'cities' | 'notice' | 'note';
export type InfoBlock =
  | { type: 'p'; text: string }
  | { type: 'ul'; items: string[] }
  | { type: 'ol'; items: string[]; start: number };
export interface InfoItem { title: string; blocks: InfoBlock[] }
export interface InfoSection { kind: InfoKind; title: string; blocks: InfoBlock[]; items: InfoItem[] }
export interface InfoFront {
  url: string;
  lang: 'uk' | 'ru';
  title: string;
  h1: string;
  description?: string;
  eyebrow?: string;
  lead?: string;
  city?: string;
  form?: string;
}
export interface InfoContent { front: InfoFront; sections: InfoSection[] }

const KINDS: readonly string[] = ['text', 'cards', 'links', 'steps', 'accordion', 'cities', 'notice', 'note'];

function pushLine(blocks: InfoBlock[], line: string) {
  const last = blocks[blocks.length - 1];
  if (line.startsWith('- ')) {
    if (last?.type === 'ul') last.items.push(line.slice(2));
    else blocks.push({ type: 'ul', items: [line.slice(2)] });
    return;
  }
  const num = line.match(/^(\d+)\. (.+)$/);
  if (num) {
    if (last?.type === 'ol') last.items.push(num[2]);
    else blocks.push({ type: 'ol', items: [num[2]], start: Number(num[1]) });
    return;
  }
  blocks.push({ type: 'p', text: line });
}

export function readInfo(slug: string): InfoContent {
  const raw = readFileSync(join(process.cwd(), 'content', 'info', `${slug}.md`), 'utf8');
  const [, head, body] = raw.match(/^---\n([\s\S]*?)\n---\n([\s\S]*)$/) ?? [];
  if (!head) throw new Error(`content/info/${slug}.md: немає front matter`);

  const front = Object.fromEntries(
    head.split('\n').map((l) => {
      const i = l.indexOf(': ');
      return [l.slice(0, i), l.slice(i + 2).trim()];
    }),
  ) as unknown as InfoFront;
  if (!front.url || !front.title || !front.h1) throw new Error(`content/info/${slug}.md: потрібні url, title, h1`);

  const sections: InfoSection[] = [];
  let item: InfoItem | null = null;
  for (const line of body.split('\n').map((l) => l.trim())) {
    if (!line) continue;
    const h2 = line.match(/^## ([a-z]+):\s*(.*)$/);
    if (h2) {
      if (!KINDS.includes(h2[1])) throw new Error(`content/info/${slug}.md: невідомий вид розділу «${h2[1]}»`);
      sections.push({ kind: h2[1] as InfoKind, title: h2[2], blocks: [], items: [] });
      item = null;
      continue;
    }
    const section = sections[sections.length - 1];
    if (!section) throw new Error(`content/info/${slug}.md: текст до першого розділу`);
    if (line.startsWith('### ')) {
      item = { title: line.slice(4), blocks: [] };
      section.items.push(item);
      continue;
    }
    pushLine((item ?? section).blocks, line);
  }
  return { front, sections };
}
