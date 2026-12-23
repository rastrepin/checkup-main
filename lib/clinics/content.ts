import { readFileSync } from 'node:fs';
import { join } from 'node:path';

// Сторінка клініки на основному домені (SEO-INTENT-MAP v4.8 §4б): тексти – content/clinics/<slug>.md,
// дані карток програм і лікарів – content/clinics/<slug>.data.json (знімок каталогів Tilda, крок 1).
// Формат .md: front matter; розділи «## key: Заголовок»; підрозділи «### Назва»; рядки «- ключ: значення» або «- пункт»;
// цитата – «> текст» і наступний рядок «— Автор».

export interface ClinicQuote { text: string; author: string }
export interface ClinicItem { title: string; paragraphs: string[]; list: string[]; fields: Record<string, string> }
export interface ClinicSection { key: string; title: string; paragraphs: string[]; list: string[]; quote?: ClinicQuote; items: ClinicItem[] }
export interface ClinicContent { front: Record<string, string>; sections: Record<string, ClinicSection> }

export interface ClinicProgram { uid: string; /** Група програм на сторінці (Кредоклінік: t – цільові, v – ведення вагітності). */ group?: string; title: string; price: number; price_old?: number | null; url: string; blocks: ({ text: string[] } | { list: string[] })[] }
export interface ClinicDoctor { uid: string; name: string; roles: string[]; experience: string | null; focus: string[]; price: number | null; /** Ціна залежить від спеціальності або категорії – показ «від N грн». */ price_from?: boolean; /** Що саме коштує price; немає – «Консультація». */ price_label?: string; photo: string | null; /** null – сторінки лікаря немає: рядок без посилання. */ url: string | null }
export interface ClinicPhoto { src: string; w: number; h: number; alt: string; caption?: string; branch?: string | null }
export interface ClinicData {
  programs: ClinicProgram[];
  doctors: ClinicDoctor[];
  gallery?: ClinicPhoto[];
  branch_photos?: Record<string, ClinicPhoto>;
  founder?: { photo: string; w: number; h: number };
}

function parseBody(lines: string[], target: { paragraphs: string[]; list: string[]; fields?: Record<string, string> }, onQuote?: (q: ClinicQuote) => void) {
  let para: string[] = [];
  const flush = () => {
    if (para.length) target.paragraphs.push(para.join(' '));
    para = [];
  };
  for (let i = 0; i < lines.length; i++) {
    const l = lines[i].trim();
    if (!l) { flush(); continue; }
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
