import { readFileSync } from 'node:fs';
import { join } from 'node:path';

// Сторінка клініки на основному домені (SEO-INTENT-MAP v4.8 §4б): тексти – content/clinics/<slug>.md,
// дані карток програм і лікарів – content/clinics/<slug>.data.json (знімок каталогів Tilda, крок 1).
// Формат .md: front matter; розділи «## key: Заголовок»; підрозділи «### Назва»; рядки «- ключ: значення» або «- пункт»;
// цитата – «> текст» і наступний рядок «— Автор»; рядок «Далі:» – решта тексту йде під «Показати більше» (more).

export interface ClinicQuote { text: string; author: string }
/** Прихований текст: абзаци і переліки в порядку файлу. */
export type ClinicMore = (string | string[])[];
export interface ClinicItem { more?: ClinicMore; title: string; paragraphs: string[]; list: string[]; fields: Record<string, string> }
export interface ClinicSection { more?: ClinicMore; key: string; title: string; paragraphs: string[]; list: string[]; quote?: ClinicQuote; items: ClinicItem[] }
export interface ClinicContent { front: Record<string, string>; sections: Record<string, ClinicSection> }

export interface ClinicProgram { uid: string; title: string; price: number; price_old?: number | null; url: string; blocks: ({ text: string[] } | { list: string[] })[] }
export interface ClinicDoctor { uid: string; name: string; roles: string[]; experience: string | null; focus: string[]; price: number; photo: string | null; url: string }
export interface ClinicPhoto { src: string; w: number; h: number; alt: string; caption?: string; branch?: string | null }
export interface ClinicData {
  programs: ClinicProgram[];
  doctors: ClinicDoctor[];
  gallery?: ClinicPhoto[];
  branch_photos?: Record<string, ClinicPhoto>;
  founder?: { photo: string; w: number; h: number };
}

function parseBody(lines: string[], target: { paragraphs: string[]; list: string[]; fields?: Record<string, string>; more?: ClinicMore }, onQuote?: (q: ClinicQuote) => void) {
  let para: string[] = [];
  const flush = () => {
    if (para.length) target.paragraphs.push(para.join(' '));
    para = [];
  };
  for (let i = 0; i < lines.length; i++) {
    const l = lines[i].trim();
    if (!l) { flush(); continue; }
    if (l === 'Далі:') {
      flush();
      target.more = parseMore(lines.slice(i + 1));
      return;
    }
    if (l.startsWith('> ')) {
      flush();
      const next = (lines[i + 1] ?? '').trim();
      const author = next.startsWith('— ') ? next.slice(2) : '';
      if (author) i++;
      onQuote?.({ text: l.slice(2), author });
      continue;
    }
    if (l.startsWith('— ') && onQuote) { flush(); onQuote({ text: '', author: l.slice(2) }); continue; }
    if (l.startsWith('- ')) {
      flush();
      const v = l.slice(2);
      const m = target.fields ? v.match(/^([а-яіїєґ' ]{3,20}):\s+(.+)$/i) : null;
      if (m && target.fields) target.fields[m[1]] = m[2];
      else target.list.push(v);
      continue;
    }
    para.push(l);
  }
  flush();
}

function parseMore(lines: string[]): ClinicMore {
  const more: ClinicMore = [];
  for (const line of lines.map((l) => l.trim()).filter(Boolean)) {
    const last = more[more.length - 1];
    if (!line.startsWith('- ')) more.push(line);
    else if (Array.isArray(last)) last.push(line.slice(2));
    else more.push([line.slice(2)]);
  }
  return more;
}

/** dir – інша папка з тим самим форматом .md (напр. content/screening). */
export function readClinic(slug: string, dir = 'content/clinics'): ClinicContent {
  const raw = readFileSync(join(process.cwd(), dir, `${slug}.md`), 'utf8');
  const fm = raw.match(/^---\n([\s\S]*?)\n---\n/);
  const front: Record<string, string> = {};
  for (const line of (fm?.[1] ?? '').split('\n')) {
    const i = line.indexOf(':');
    if (i > 0) front[line.slice(0, i).trim()] = line.slice(i + 1).trim();
  }
  const body = fm ? raw.slice(fm[0].length) : raw;
  const sections: Record<string, ClinicSection> = {};
  for (const chunk of body.split(/^## /m).slice(1)) {
    const [head, ...rest] = chunk.split('\n');
    const [key, ...t] = head.split(':');
    const sec: ClinicSection = { key: key.trim(), title: t.join(':').trim(), paragraphs: [], list: [], items: [] };
    const parts = rest.join('\n').split(/^### /m);
    parseBody(parts[0].split('\n'), sec, (q) => {
      if (q.text) sec.quote = q;
      else if (sec.quote) sec.quote.author = q.author;
      else if (sec.paragraphs.length) sec.quote = { text: '', author: q.author };
    });
    for (const p of parts.slice(1)) {
      const [title, ...lines] = p.split('\n');
      const item: ClinicItem = { title: title.trim(), paragraphs: [], list: [], fields: {} };
      parseBody(lines, item);
      sec.items.push(item);
    }
    sections[sec.key] = sec;
  }
  return { front, sections };
}

export function readClinicData(slug: string): ClinicData {
  return JSON.parse(readFileSync(join(process.cwd(), 'content/clinics', `${slug}.data.json`), 'utf8'));
}
