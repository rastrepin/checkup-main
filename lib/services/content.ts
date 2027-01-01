import { readClinic, type ClinicContent, type ClinicItem, type ClinicMore } from '@/lib/clinics/content';
import { formatPrice } from '@/lib/format/price';
import { isApprovedRoute } from '@/lib/seo/approved-routes';
import { INDEX_ROBOTS } from '@/lib/seo/robots';
import { parseOfferPlan, type OfferPlan } from '@/lib/services/plan';
import { db } from '@/lib/supabase';
import type { BranchLite } from '@/components/city/BookingFlow';
import type { Metadata } from 'next';

// Формат «хаб послуги + міста» (рішення 23.12.2026; Ігор доручив обрати формат, придатний для багатьох послуг).
//   Хаб      /ukr/<послуга>          – запит без міста: пояснення, способи, ціни і клініки всіх міст.
//   Місто    /ukr/<послуга>/<місто>  – лише де є ціна послуги і місцеві дані. Клініка з піддоменом має сторінку там.
// Нова послуга = папка content/services/<послуга>/ (hub.md, common.md, offers.md, <місто>.md) і тонкі page.tsx.
// Формат .md – як у lib/clinics/content.ts. Адреса поза approved-routes.json – чернетка: noindex, посилань на неї немає.

export interface ServiceBranch extends BranchLite {
  name_ua: string;
  schedule: { mon_fri?: string; sat?: string; sun?: string } | null;
}

export interface ServiceClinic {
  id: string;
  branches: ServiceBranch[];
}

export interface ServiceOffer {
  city: string;
  cityName: string;
  clinic: string;
  clinicSlug: string;
  clinicId: string;
  /** Рядок під цінами (offers.md, method_label): спосіб послуги або за що ціна. */
  method: string | null;
  /** Умова клініки, яка впливає на вибір (offers.md, «умова»): чого тут не роблять або за що платять окремо. */
  limit: string | null;
  /** Ціна послуги з анестезією (offers.md, «з анестезією»), вже з «грн». */
  anesthesia: string | null;
  /** Ціна послуги, вже з «грн»; немає на сайті клініки – null. */
  price: string | null;
  /** Перевірка без самої послуги (напр. дерматоскопія), ціна окремо від прийому. */
  check: string | null;
  visit: string | null;
  visitDermoscopy: string | null;
  addresses: string[];
  /** Філія для заявки – лише коли вона в місті одна. */
  branches: BranchLite[];
  page: string | null;
  /** Склад і бюджет за сценаріями (lib/services/plan.ts); рядків складу в offers.md немає – null. */
  plan: OfferPlan | null;
}

const NO_CLINIC: ServiceClinic = { id: '', branches: [] };

/** Позначка в тексті «це ще підтверджує лікар або клініка». На сторінку не потрапляє. */
const UNCONFIRMED = '[УТОЧНИТИ';
const UNCONFIRMED_SENTENCE = /[^.!?]*[.!?]?\s*\[УТОЧНИТИ[^\]]*\](?:\.(?=\s|$))?/g;

const confirmed = (texts: string[]) =>
  texts.map((t) => (t.includes(UNCONFIRMED) ? t.replace(UNCONFIRMED_SENTENCE, '').trim() : t)).filter(Boolean);

const confirmedMore = (more: ClinicMore): ClinicMore =>
  more.flatMap((b): ClinicMore => (Array.isArray(b) ? [confirmed(b)] : confirmed([b]))).filter((b) => b.length > 0);

/**
 * Речення з позначкою [УТОЧНИТИ] прибираємо з тексту. Питання FAQ ховаємо повністю: без одного речення
 * відповідь втрачає зміст. Погоджена адреса з такою позначкою зупиняє білд.
 */
export function readService(service: string, file: string): ClinicContent {
  const content = readClinic(file, `content/services/${service}`);
  if (!JSON.stringify(content.sections).includes(UNCONFIRMED)) return content;
  if (isApprovedRoute(servicePath(service))) {
    throw new Error(`content/services/${service}/${file}.md: є позначки [УТОЧНИТИ], сторінку відкривати не можна`);
  }
  for (const s of Object.values(content.sections)) {
    if (s.key === 'faq') s.items = s.items.filter((i) => !i.paragraphs.some((p) => p.includes(UNCONFIRMED)));
    s.paragraphs = confirmed(s.paragraphs);
    s.list = confirmed(s.list);
    if (s.more) s.more = confirmedMore(s.more);
    for (const i of s.items) {
      i.paragraphs = confirmed(i.paragraphs);
      i.list = confirmed(i.list);
      if (i.more) i.more = confirmedMore(i.more);
    }
  }
  return content;
}

export const servicePath = (service: string, city?: string) => `/ukr/${service}${city ? `/${city}` : ''}`;

/** Погоджена адреса індексується, чернетка – ні. */
export function serviceRobots(path: string): Metadata['robots'] {
  return isApprovedRoute(path) ? INDEX_ROBOTS : { index: false, follow: false };
}

/** «1000» → «1 000 грн»; «від 750» і «900–1050» – так само, зі словом чи діапазоном. */
export function priceLabel(raw: string): string {
  const range = raw.match(/^(\d+)–(\d+)$/);
  if (range) return `${formatPrice(Number(range[1])).replace(/\s*грн$/, '')}–${formatPrice(Number(range[2]))}`;
  const from = raw.match(/^від (\d+)$/);
  if (from) return `від ${formatPrice(Number(from[1]))}`;
  if (!/^\d+$/.test(raw)) throw new Error(`Ціна в .md не розпізнана: «${raw}»`);
  return formatPrice(Number(raw));
}

/** Рядок .md «назва | значення». */
export function pair(line: string): [string, string] {
  const i = line.lastIndexOf(' | ');
  // Рядок без « | » (джерело без адреси, наприклад друкована книга): уся назва, адреса порожня.
  if (i < 0) return [line, ''];
  return [line.slice(0, i), line.slice(i + 3)];
}

const minPrice = (raw: (string | undefined)[]) => {
  const all = raw.filter((v): v is string => Boolean(v)).map((v) => Number(v.match(/\d+/)?.[0]));
  return all.length ? Math.min(...all) : null;
};

/** Клініки з філіями за clinics.slug. Помилка бази → порожньо, сторінка бере запасні адреси з .md. */
export async function loadServiceClinics(slugs: string[]): Promise<Record<string, ServiceClinic>> {
  try {
    const sb = db() as any;
    const { data: clinics } = await sb.from('clinics').select('id, slug').in('slug', slugs);
    const list = (clinics ?? []) as { id: string; slug: string }[];
    if (list.length === 0) return {};
    // Без фільтра checkup-branches: він ховає філії, які не роблять чекапів, але лікар послуги там приймає.
    const { data: branches } = await sb
      .from('clinic_branches')
      .select('id, clinic_id, name_ua, address_ua, metro_ua, schedule')
      .in('clinic_id', list.map((c) => c.id))
      .order('sort_order', { ascending: true });
    const rows = (branches ?? []) as (ServiceBranch & { clinic_id: string })[];
    return Object.fromEntries(
      list.map((c) => [
        c.slug,
        {
          id: c.id,
          branches: rows
            .filter((b) => b.clinic_id === c.id)
            .map(({ id, name_ua, address_ua, metro_ua, schedule }) => ({ id, name_ua, address_ua, metro_ua, schedule })),
        },
      ]),
    );
  } catch {
    return {};
  }
}

/** Рядок рецензента – лише зі згодою лікаря у front matter hub.md (reviewer_consent: так). */
export function serviceReviewer(front: Record<string, string>): { name: string; role: string; date: string } | null {
  if (front.reviewer_consent !== 'так' || !front.reviewer || !front.reviewer_role || !front.reviewed) return null;
  return { name: front.reviewer, role: front.reviewer_role, date: front.reviewed };
}

export const clinicOf = (clinics: Record<string, ServiceClinic>, slug: string) => clinics[slug] ?? NO_CLINIC;

/** Сторінка міста, на яку можна посилатися: відкрита, або чернетка з чернетки хабу (для перегляду на прев'ю). */
function linkablePage(item: ClinicItem, hubPath: string): string | null {
  const page = item.fields['сторінка'];
  if (!page || item.fields['сторінка відкрита'] === 'ні') return null;
  if (page.startsWith('/') && isApprovedRoute(hubPath) && !isApprovedRoute(page)) return null;
  return page;
}

export function serviceOffers(service: string): { front: Record<string, string>; items: ClinicItem[] } {
  const { front, sections } = readService(service, 'offers');
  const own = sections.offers.items;
  if (!front.checks_of) return { front, items: own };
  return { front, items: [...checksOf(front.checks_of), ...own] };
}

/**
 * Хаб перевірки (offers.md, checks_of: <послуга>): ціни перевірки беруться з offers.md самої послуги,
 * тому число лежить в одному файлі. У власному offers.md – лише клініки, які роблять тільки перевірку.
 */
function checksOf(service: string): ClinicItem[] {
  return readService(service, 'offers')
    .sections.offers.items.filter((i) => i.fields['перевірка'] || i.fields['з дерматоскопією'])
    .map((i) => {
      const f = i.fields;
      const fields: Record<string, string> = {};
      for (const k of ['слаг', 'клініка', 'канал', 'огляд', 'з дерматоскопією', 'адреси']) if (f[k]) fields[k] = f[k];
      if (f['перевірка']) fields['ціна'] = f['перевірка'];
      if (f['перевірка за']) fields['спосіб'] = f['перевірка за'];
      return { ...i, fields };
    });
}

export async function loadServiceOffers(service: string): Promise<ServiceOffer[]> {
  const { front, items } = serviceOffers(service);
  const clinics = await loadServiceClinics(items.map((i) => i.fields['канал']));
  const label = (v?: string) => (v ? priceLabel(v) : null);
  return items.map((i) => {
    const f = i.fields;
    const clinic = clinicOf(clinics, f['канал']);
    const own = (f['адреси'] ?? '').split('; ').filter(Boolean);
    // «адреси точні: так» – послугу роблять лише в цих філіях клініки.
    const branches = f['адреси точні'] === 'так' ? clinic.branches.filter((b) => own.includes(b.address_ua)) : clinic.branches;
    return {
      city: f['слаг'],
      cityName: i.title,
      clinic: f['клініка'],
      clinicSlug: f['канал'],
      clinicId: clinic.id,
      method: f['спосіб'] ?? null,
      limit: f['умова'] ?? null,
      price: label(f['видалення'] ?? f['ціна']),
      anesthesia: label(f['з анестезією']),
      check: label(f['перевірка']),
      visit: label(f['огляд']),
      visitDermoscopy: label(f['з дерматоскопією']),
      addresses: [...new Set(branches.length ? branches.map((b) => b.address_ua) : own)],
      branches: branches.length === 1 ? branches : [],
      page: linkablePage(i, servicePath(service)),
      plan: parseOfferPlan(i, front),
    };
  });
}

/** Посилання на пов'язану сторінку (hub.md, related: «адреса | текст»). Чернетку показує лише інша чернетка. */
export function relatedLink(raw: string | undefined, hubPath: string): { href: string; label: string } | null {
  if (!raw) return null;
  const i = raw.indexOf(' | ');
  const href = raw.slice(0, i);
  if (isApprovedRoute(hubPath) && !isApprovedRoute(href)) return null;
  return { href, label: raw.slice(i + 3) };
}

/** Підстановки в тексти хабу: числа рахуються з offers.md, тому не розходяться з картками. */
export function serviceFill(service: string): (text: string) => string {
  const { items } = serviceOffers(service);
  const removal = minPrice(items.map((i) => i.fields['видалення'] ?? i.fields['ціна']));
  const check = minPrice(items.map((i) => i.fields['перевірка']));
  const visit = minPrice(items.flatMap((i) => [i.fields['огляд'], i.fields['з дерматоскопією']]));
  const vars: Record<string, string> = {
    cities: String(new Set(items.map((i) => i.fields['слаг'])).size),
    price_min: removal === null ? '' : formatPrice(removal),
    removal_min: removal === null ? '' : formatPrice(removal),
    check_min: check === null ? '' : formatPrice(check),
    visit_min: visit === null ? '' : formatPrice(visit),
  };
  return (text) =>
    text.replace(/\{\{(\w+)\}\}/g, (_, key: string) => {
      if (!vars[key]) throw new Error(`Немає значення {{${key}}} у послузі ${service}`);
      return vars[key];
    });
}
