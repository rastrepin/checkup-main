import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import type { AgeSegment, PlanGender } from '@/lib/plan/age-groups';

// Вікова сторінка без міста (my-plan v0.10 §13): тексти – content/age/{стать}-{вік}.md, дослівно з документа Контенту.
// Формат: front matter; розділи «## key: Заголовок»; підрозділи «### key: Заголовок»; абзаци через порожній рядок;
// перелік «- пункт»; розкриття «+ Питання» – усе до наступного «+», «###» або «##» під ним.
// У рядку: **жирне**, [текст](адреса), [n] або [n, m] – номери джерел (порядок у «## sources»).

export type TextBlock = string | { list: string[] };
export interface Toggle {
  title: string;
  blocks: TextBlock[];
}
export interface AgePart {
  key: string;
  title: string;
  blocks: TextBlock[];
  toggles: Toggle[];
}
export interface AgeSection extends AgePart {
  items: AgePart[];
}
export interface AgeContent {
  front: Record<string, string>;
  sections: Record<string, AgeSection>;
}

function parsePart(chunk: string): AgePart {
  const [head, ...rest] = chunk.split('\n');
  const i = head.indexOf(':');
  if (i < 0) throw new Error(`Вікова сторінка: заголовок без ключа «${head}»`);
  const part: AgePart = { key: head.slice(0, i).trim(), title: head.slice(i + 1).trim(), blocks: [], toggles: [] };
  let target = part.blocks;
  for (const raw of rest) {
    const line = raw.trim();
    if (!line) continue;
    if (line.startsWith('+ ')) {
      const toggle: Toggle = { title: line.slice(2), blocks: [] };
      part.toggles.push(toggle);
      target = toggle.blocks;
      continue;
    }
    const last = target[target.length - 1];
    if (!line.startsWith('- ')) target.push(line);
    else if (last && typeof last !== 'string') last.list.push(line.slice(2));
    else target.push({ list: [line.slice(2)] });
  }
  return part;
}

export function readAgeContent(gender: PlanGender, seg: AgeSegment): AgeContent {
  const raw = readFileSync(join(process.cwd(), 'content/age', `${gender}-${seg}.md`), 'utf8');
  const fm = raw.match(/^---\n([\s\S]*?)\n---\n/);
  if (!fm) throw new Error(`Вікова сторінка ${gender}-${seg}: немає front matter`);
  const front: Record<string, string> = {};
  for (const line of fm[1].split('\n')) {
    const i = line.indexOf(':');
    if (i > 0) front[line.slice(0, i).trim()] = line.slice(i + 1).trim();
  }
  const sections: Record<string, AgeSection> = {};
  for (const chunk of raw.slice(fm[0].length).split(/^## /m).slice(1)) {
    const [own, ...items] = chunk.split(/^### /m);
    const section = parsePart(own);
    sections[section.key] = { ...section, items: items.map(parsePart) };
  }
  return { front, sections };
}

/** Підрозділ розділу; немає – помилка білда: текст не губиться мовчки. */
export function part(section: AgeSection, key: string): AgePart {
  const found = section.items.find((i) => i.key === key);
  if (!found) throw new Error(`Вікова сторінка: у розділі «${section.key}» немає «### ${key}»`);
  return found;
}

/** Єдиний абзац підрозділу (підписи кнопок плану). */
export function partText(section: AgeSection, key: string): string {
  const [text, ...rest] = part(section, key).blocks;
  if (typeof text !== 'string' || rest.length) throw new Error(`Вікова сторінка: «### ${key}» має один абзац`);
  return text;
}

/** Текст без розмітки і номерів джерел – для FAQPage. */
export function plainText(blocks: TextBlock[]): string {
  return blocks
    .flatMap((b) => (typeof b === 'string' ? [b] : b.list))
    .join(' ')
    .replace(/\s?\[\d+(?:, \d+)*\]/g, '')
    .replace(/\[([^\]]+)\]\([^)]+\)/g, '$1')
    .replace(/\*\*/g, '');
}
