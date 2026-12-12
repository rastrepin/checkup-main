import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';

// Сторінка лікаря-консультанта /ukr/doctors/{slug} (checkup-platform docs/ux/specs/2026-12-doctor-consultant.md v0.1).
// Дані сторінки – з content/doctors/{slug}.md (рішення Норматива 06.12: рядка лікаря в таблиці doctors немає,
// полів місця прийому в базі немає; перенесення в базу – разом з ботом графіка, хвиля 2).
//
// Формат файлу (специфікація §11):
//   --- фронтметеріал (key: value) ---
//   тіло: ключі розділів верхнього рівня
//     key: |          – блок тексту (рядки з відступом, абзаци через порожній рядок);
//     key: текст      – один рядок;
//     key:            – список «  - пункт» (поля пункту через « | »);
//     faq:            – список «  - q: …» / «    a: …»;
//   рядки «# …» – коментарі, не рендеряться;
//   окремий рядок «---» після тіла – службовий блок, не рендериться.
// Немає ключа – немає блоку (специфікація §1). Числа (ціни, тривалість) – лише з файлу, запасних у коді немає.

const DIR = join(process.cwd(), 'content', 'doctors');

export interface DoctorFront {
  slug: string;
  title: string;
  description: string;
  h1: string;
  eyebrow?: string;
  formats?: string;
  /** v2.4: спеціальність під H1 («Імунолог для дорослих і дітей, доктор медичних наук»). */
  subtitle?: string;
  /** v2.4: міста і ціна «від» у hero («Харків · Київ · онлайн · від 1 500 грн»). */
  hero_meta?: string;
}

export interface DoctorPrice {
  format: string;
  price: string;
  duration: string;
  /** «12.2026» – дата ціни. */
  date: string;
}

export interface DoctorLocation {
  city: string;
  /** Очно – назва клініки; онлайн – текст каналу. */
  name: string;
  address?: string;
  online: boolean;
}

export interface DoctorCredential {
  label: string;
  kind: string;
  detail?: string;
}

/** Абзац (рядок) або список (масив пунктів) у текстовому ключі: рядки «- …» – список (вступний рядок перед ними – окремий абзац). */
export type TextBlock = string | string[];

/** Плитка «З чим можна записатися»: група | назва | коли звертатися | формат. */
export interface DoctorService {
  group: string;
  name: string;
  when: string;
  /** «очно · онлайн» | «тільки очно». */
  format: string;
  inPersonOnly: boolean;
}

/** Напрям «Експертиза і підхід»: що досліджує / що це дає на консультації. */
export interface DoctorExpertise {
  title: string;
  research: string;
  gives: string;
}

export interface DoctorContent {
  front: DoctorFront;
  lead?: string;
  reassurance?: string;
  reasons?: string[];
  reasonsNote?: string;
  approach?: TextBlock[];
  experience?: TextBlock[];
  credentials?: DoctorCredential[];
  career?: { year: string; event: string }[];
  /** stage – етап до «·» у заголовку кроку («До консультації · Заявка»); без «·» – етап і є заголовком. */
  consultationOnline?: { stage?: string; title?: string; text: string }[];
  consultationOffline?: string[];
  prepare?: string[];
  /** Рядок під списком «Що підготувати». */
  prepareNote?: string;
  prices?: DoctorPrice[];
  locations?: DoctorLocation[];
  /** v2.4 – плитки послуг. */
  services?: DoctorService[];
  /** v2.4 – етапи консультації (до / під час / після), один перелік для очно й онлайн. */
  consultation?: { stage?: string; title?: string; text: string }[];
  /** v2.4 – рядок «що взяти» під таблицею форматів. */
  prepareLine?: string;
  expertise?: DoctorExpertise[];
  principles?: string[];
  /** v2.4 – ключові факти досвіду (видно одразу). */
  experienceKey?: string[];
  /** v2.4 – решта досвіду (згорнуто). */
  experienceMore?: TextBlock[];
  faq?: { q: string; a: string }[];
  cta?: string;
  author?: string;
}

const unquote = (s: string) => {
  const t = s.trim();
  return (t.startsWith('"') && t.endsWith('"')) || (t.startsWith("'") && t.endsWith("'")) ? t.slice(1, -1) : t;
};
/** Позначки «[УТОЧНИТИ: …]» – питання до лікаря, на сторінку не виходять (разом з пробілом перед ними). */
const UNCLEAR = /\s*\[УТОЧНИТИ[^\]]*\]/g;
const clean = (s: string) => s.replace(UNCLEAR, '').trim();
const pipe = (s: string) => s.split('|').map((x) => x.trim());
const paragraphs = (s: string) =>
  s
    .split(/\n\s*\n/)
    .map((p) => p.replace(/\s*\n\s*/g, ' ').trim())
    .filter(Boolean);

const textBlocks = (s: string): TextBlock[] =>
  s
    .split(/\n\s*\n/)
    .map((p) => p.split('\n').map((l) => l.trim()).filter(Boolean))
    .filter((lines) => lines.length > 0)
    .flatMap((lines): TextBlock[] => {
      // Абзац може починатися вступним рядком («…теми:») і далі мати список «- …» без порожнього рядка.
      const first = lines.findIndex((l) => l.startsWith('- '));
      if (first < 0) return [lines.join(' ')];
      const intro = lines.slice(0, first);
      const items = lines.slice(first);
      if (!items.every((l) => l.startsWith('- '))) return [lines.join(' ')];
      return [...(intro.length ? [intro.join(' ')] : []), items.map((l) => l.slice(2).trim())];
    });

type Raw = { text?: string; items?: string[]; faq?: { q: string; a: string }[] };

/** Розбирає тіло: ключ верхнього рівня → текст / список / FAQ. */
function parseBody(lines: string[]): Record<string, Raw> {
  const out: Record<string, Raw> = {};
  let key: string | null = null;
  let mode: 'block' | 'list' | null = null;
  let buf: string[] = [];

  const flush = () => {
    if (key && mode === 'block') out[key] = { text: buf.join('\n').trim() };
    buf = [];
  };

  for (const line of lines) {
    const top = line.match(/^([a-z][a-z0-9_]*):\s*(.*)$/);
    if (top) {
      flush();
      key = top[1];
      const rest = top[2].trim();
      if (rest === '|') {
        mode = 'block';
      } else if (rest === '') {
        mode = 'list';
        out[key] = {};
      } else {
        mode = null;
        out[key] = { text: unquote(rest) };
      }
      continue;
    }
    if (/^#/.test(line)) continue; // коментар верхнього рівня
    if (!key) continue;
    if (mode === 'block') {
      buf.push(line.replace(/^ {2}/, ''));
      continue;
    }
    if (mode === 'list') {
      const r = out[key];
      const q = line.match(/^\s*-\s+q:\s*(.*)$/);
      const a = line.match(/^\s+a:\s*(.*)$/);
      const item = line.match(/^\s*-\s+(.*)$/);
      if (q) (r.faq ??= []).push({ q: unquote(q[1]), a: '' });
      else if (a && r.faq?.length) r.faq[r.faq.length - 1].a = unquote(a[1]);
      else if (item) (r.items ??= []).push(item[1].trim());
    }
  }
  flush();
  return out;
}

function parseFront(lines: string[]): Record<string, string> {
  const out: Record<string, string> = {};
  for (const line of lines) {
    const m = line.match(/^([a-z][a-z0-9_]*):\s*(.*)$/);
    if (m) out[m[1]] = unquote(m[2]);
  }
  return out;
}

export function doctorSlugs(): string[] {
  if (!existsSync(DIR)) return [];
  return readdirSync(DIR)
    .filter((f) => f.endsWith('.md') && !f.endsWith('.ru.md'))
    .map((f) => f.replace(/\.md$/, ''));
}

/** lang 'ru' – російська версія сторінки: content/doctors/{slug}.ru.md (рішення Ігоря 12.12.2026). */
export function readDoctor(slug: string, lang: 'uk' | 'ru' = 'uk'): DoctorContent {
  const file = join(DIR, lang === 'ru' ? `${slug}.ru.md` : `${slug}.md`);
  const lines = readFileSync(file, 'utf8').replace(/\r\n/g, '\n').split('\n');
  // Межі: перший «---» відкриває фронтметеріал, другий закриває, третій – початок службового блоку.
  const marks = lines.map((l, i) => (l.trim() === '---' ? i : -1)).filter((i) => i >= 0);
  if (marks.length < 2) throw new Error(`[doctors] ${slug}.md: немає фронтметеріалу`);
  const front = parseFront(lines.slice(marks[0] + 1, marks[1]));
  const body = parseBody(lines.slice(marks[1] + 1, marks[2] ?? lines.length));

  for (const k of ['slug', 'title', 'description', 'h1']) {
    if (!front[k]) throw new Error(`[doctors] ${slug}.md: немає «${k}» у фронтметеріалі`);
  }
  if (front.slug !== slug) throw new Error(`[doctors] ${slug}.md: slug у файлі – «${front.slug}»`);

  const text = (k: string) => (body[k]?.text ? clean(body[k].text!) || undefined : undefined);
  const items = (k: string) => {
    const list = body[k]?.items?.map(clean).filter(Boolean);
    return list?.length ? list : undefined;
  };
  const steps = (k: string) =>
    stagify(
      items(k)
        ?.map((s) => {
          const [head, ...rest] = pipe(s);
          const text = rest.join(' | ');
          const dot = head.indexOf(' · ');
          return dot >= 0 ? { stage: head.slice(0, dot).trim(), title: head.slice(dot + 3).trim(), text } : { title: head, text };
        })
        // Крок, у якому був лише «[УТОЧНИТИ]», – без тексту: на сторінку не виходить.
        .filter((st) => st.text),
    );
  const blocks = (k: string) => {
    const t = text(k);
    return t ? textBlocks(t) : undefined;
  };
  const paras = (k: string) => {
    const t = text(k);
    return t ? paragraphs(t) : undefined;
  };

  return {
    front: front as unknown as DoctorFront,
    lead: paras('lead')?.join(' '),
    reassurance: paras('reassurance')?.join(' '),
    reasons: items('reasons'),
    reasonsNote: text('reasons_note'),
    approach: blocks('approach'),
    experience: blocks('experience'),
    credentials: items('credentials')?.map((s) => {
      const [label, kind, detail] = pipe(s);
      return { label, kind, ...(detail ? { detail } : {}) };
    }),
    career: items('career')?.map((s) => {
      const [year, event] = pipe(s);
      return { year, event };
    }),
    consultationOnline: steps('consultation_online'),
    consultation: steps('consultation'),
    services: items('services')?.map((s) => {
      const [group, name, when, format = ''] = pipe(s);
      return { group, name, when, format, inPersonOnly: /(тільки|только)\s+очно/i.test(format) };
    }),
    prepareLine: text('prepare_line'),
    expertise: items('expertise')?.map((s) => {
      const [title, research, gives] = pipe(s);
      return { title, research, gives };
    }),
    principles: items('principles'),
    experienceKey: items('experience_key'),
    experienceMore: blocks('experience_more'),
    consultationOffline: paras('consultation_offline'),
    prepare: items('prepare'),
    prepareNote: text('prepare_note'),
    prices: items('prices')?.map((s) => {
      const [format, price, duration, date] = pipe(s);
      return { format, price, duration, date };
    }),
    locations: items('locations')?.map((s) => {
      const [city, name, address] = pipe(s);
      const online = /^онлайн$/i.test(city);
      return { city, name, ...(address ? { address } : {}), online };
    }),
    // Відповідь, яку ще уточнюють у лікаря («[УТОЧНИТИ]»), – питання на сторінку не виходить.
    faq: body.faq?.faq?.map((f) => ({ q: f.q, a: clean(f.a) })).filter((f) => f.q && f.a),
    cta: paras('cta')?.join(' '),
    author: text('author'),
  };
}

/** Якщо хоч один крок має етап («До консультації · Заявка»), крок без «·» («Під час консультації») – сам етап без заголовка. */
function stagify(steps?: { stage?: string; title?: string; text: string }[]) {
  if (!steps || !steps.some((s) => s.stage)) return steps;
  return steps.map((s) => (s.stage ? s : { stage: s.title, text: s.text }));
}

/** Порядок форматів (специфікація §2, §5): міста за абеткою, онлайн останнім. */
export function byFormatOrder<T>(list: T[], name: (x: T) => string): T[] {
  const isOnline = (x: T) => /^онлайн$/i.test(name(x));
  return [...list].sort((a, b) => {
    if (isOnline(a) !== isOnline(b)) return isOnline(a) ? 1 : -1;
    return name(a).localeCompare(name(b), 'uk');
  });
}
