// Тексти вікових сторінок з content/kharkiv/{стать}-{вік}.md (age-page-zones v0.9.2 §12.2, my-plan v0.8.1 §1).
// Ключ розділу має вигляд `ключ: "текст"` (або `ключ: ["пункт", …]`). Ключа немає або в тексті лишився
// незаповнений плейсхолдер – тексту немає (null / порожній список): сторінка нічого не підставляє замість нього.
// Плейсхолдери – camelCase, як у .md: {cityLoc}, {inCity}, {groupGen}, {genderGen}; значення – з конфігу
// міста (lib/cities/checkup-cities.ts) і вікових груп (lib/plan/age-groups.ts), у .tsx їх немає.

import type { CheckupCity } from '@/lib/cities/checkup-cities';
import { fillPlaceholders, loadCityMdSections, type CityMdVars } from '@/lib/content/city-md';
import { ageTx } from '@/lib/i18n/age-ru';
import { genderHubPath, HUB_UI, type HubLang } from '@/lib/i18n/hub-ui';
import { GENDER_GEN, groupGen, groupGenRu, type AgeSegment, type PlanGender } from '@/lib/plan/age-groups';

/** Тека з .md вікових сторінок: шаблони однакові для всіх міст, тексти – з цих файлів. */
export const AGE_MD_DIR = 'kharkiv';

const UNRESOLVED = /\{[A-Za-z_0-9]+\}/;

/** Значення плейсхолдерів: camelCase з .md + старі snake_case, які ще є в інших ключах файлу. */
export function ageMdVars(city: CheckupCity, gender: PlanGender, seg: AgeSegment, lang: HubLang = 'uk'): CityMdVars {
  return {
    city: city.name,
    city_loc: city.loc,
    city_slug: city.slug,
    in_city: city.inCity,
    cityLoc: city.loc,
    inCity: city.inCity,
    genderGen: HUB_UI[lang].genderGen?.[gender] ?? GENDER_GEN[gender],
    groupGen: lang === 'ru' ? groupGenRu(gender, seg) : groupGen(gender, seg),
  };
}

/** Сирий текст розділу «## ключ» файлу {стать}-{вік}.md; null – файлу або розділу немає. */
export function loadAgeSection(gender: PlanGender, seg: AgeSegment, section: string): string | null {
  const doc = loadCityMdSections(AGE_MD_DIR, `${gender}-${seg}`, {});
  return doc?.raw[section] ?? null;
}

/** `key: "текст"` → текст з підставленими плейсхолдерами; null – ключа немає, він порожній або з незаповненим плейсхолдером. */
export function mdString(raw: string | null, key: string, vars: CityMdVars, lang: HubLang = 'uk'): string | null {
  const m = raw?.match(new RegExp(`^${key}:\\s*"(.*)"\\s*$`, 'm'));
  const text = m ? fillPlaceholders(ageTx(lang)(m[1]), vars).trim() : '';
  return text && !UNRESOLVED.test(text) ? text : null;
}

/** `key: ["a", "b"]` → пункти без порожніх і без незаповнених плейсхолдерів. */
export function mdList(raw: string | null, key: string, vars: CityMdVars, lang: HubLang = 'uk'): string[] {
  const m = raw?.match(new RegExp(`^${key}:\\s*(\\[.*\\])\\s*$`, 'm'));
  if (!m) return [];
  try {
    const arr: unknown = JSON.parse(m[1]);
    if (!Array.isArray(arr)) return [];
    return arr
      .filter((x): x is string => typeof x === 'string')
      .map((x) => fillPlaceholders(ageTx(lang)(x), vars).trim())
      .filter((x) => x && !UNRESOLVED.test(x));
  } catch {
    return [];
  }
}

/** Тексти зони програм клінік (6c_clinic_zone). catalog* – для посилання на каталог, яке поки вимкнене. */
export interface ClinicZoneTexts {
  h2: string | null;
  sub: string | null;
  nature: string | null;
  catalogMore: string | null;
  catalogAll: string | null;
  /** Речення біля посилання на каталог (Київ, ageCardsUnlimited): у каталозі є й програми для будь-якого віку. */
  catalogNote: string | null;
}

export function clinicZoneTexts(city: CheckupCity, gender: PlanGender, seg: AgeSegment, programsCount: number, lang: HubLang = 'uk'): ClinicZoneTexts {
  const raw = loadAgeSection(gender, seg, '6c_clinic_zone');
  const vars = ageMdVars(city, gender, seg, lang);
  return {
    h2: mdString(raw, 'h2', vars, lang),
    sub: mdString(raw, 'sub', vars, lang),
    nature: mdString(raw, 'nature', vars, lang),
    catalogMore: mdString(raw, 'catalog_more', { ...vars, n: programsCount }, lang),
    catalogAll: mdString(raw, 'catalog_all', vars, lang),
    catalogNote: mdString(raw, 'catalog_note', vars, lang),
  };
}

/** Тексти блоку «Мій план» (4p_plan). add_h3 і add_line – блок «Додати дослідження», пакет 2: не читаються. */
export interface PlanTexts {
  eyebrow: string | null;
  h2: string | null;
  lead: string | null;
  why: string[];
  saveNote: string | null;
  disclaimer: string | null;
}

export function planTexts(city: CheckupCity, gender: PlanGender, seg: AgeSegment, lang: HubLang = 'uk'): PlanTexts {
  const raw = loadAgeSection(gender, seg, '4p_plan');
  const vars = ageMdVars(city, gender, seg, lang);
  return {
    eyebrow: mdString(raw, 'eyebrow', vars, lang),
    h2: mdString(raw, 'h2', vars, lang),
    lead: mdString(raw, 'lead', vars, lang),
    why: mdList(raw, 'why', vars, lang).slice(0, 3),
    saveNote: mdString(raw, 'save_note', vars, lang),
    disclaimer: mdString(raw, 'disclaimer', vars, lang),
  };
}

/** Адреса каталогу хабу статі з фільтром за віком: фрагмент `#age={вік}`, параметр адреси не вживається
 *  (age-page-zones v0.9.2 §2.4), напр. /ukr/female-checkup/kharkiv#age=40-50-rokiv. */
export function catalogHref(gender: PlanGender, seg: AgeSegment, city: CheckupCity, lang: HubLang = 'uk'): string {
  return `${genderHubPath(gender, city, lang)}#age=${seg}`;
}

// ─── Каталог програм клінік на хабі статі (content/{contentDir}/{стать}-checkup.md, розділ `## catalog`) ──────────
// Плейсхолдери хабу – snake_case, як у файлі (рішення Нормативу 26.11): {in_city}, {min_price}, {group_gen}, {n}, {total}, {k}.
// {in_city}, {min_price}, {gender_gen} підставляє сервер; {n}, {total}, {k}, {group_gen} залишаються в тексті для клієнта.
// Ключа немає – тексту немає (рядок або елемент не виводиться).

/** `key: "текст"` з підставленими значеннями; плейсхолдер без значення лишається в тексті ({n}, {total}, {k}, {group_gen}). */
export function mdTemplate(raw: string | null, key: string, vars: CityMdVars): string | null {
  const m = raw?.match(new RegExp(`^${key}:\\s*"(.*)"\\s*$`, 'm'));
  const text = m ? fillPlaceholders(m[1], vars).trim() : '';
  return text || null;
}

export interface CatalogTexts {
  eyebrow: string | null;
  h2: string | null;
  /** «Програми від {min_price} грн» – вже з ціною; null – ціни немає або ключа немає. */
  priceLine: string | null;
  /** Речення про знижку – показується лише коли хоч одна програма каталогу має знижку. */
  discount: string | null;
  ageCardLink: string | null;
  filterLabel: string | null;
  filterAll: string | null;
  /** Вікові групи за порядком: до 30, 30–40, 40–50, після 50. */
  filterAges: string[];
  sortLabel: string | null;
  sortOptions: string[];
  sortNote: string | null;
  shown: string | null;
  more: string | null;
  open: string | null;
  ageAny: string | null;
  ageAfter40: string | null;
  empty: string | null;
  emptyPlanLink: string | null;
  emptyAllLink: string | null;
}

export function catalogTexts(raw: string | null, vars: CityMdVars, minPrice: number | null): CatalogTexts {
  const t = (key: string, extra: CityMdVars = {}) => mdTemplate(raw, key, { ...vars, ...extra });
  const priceText = minPrice === null ? null : minPrice.toLocaleString('uk-UA').replace(/\s/g, '\u00a0');
  return {
    eyebrow: t('eyebrow'),
    h2: t('h2'),
    priceLine: priceText === null ? null : t('price_line', { min_price: priceText }),
    discount: t('discount'),
    ageCardLink: t('age_card_link'),
    filterLabel: t('filter_label'),
    filterAll: t('filter_all'),
    filterAges: listFrom(raw, 'filter_ages'),
    sortLabel: t('sort_label'),
    sortOptions: listFrom(raw, 'sort_options'),
    sortNote: t('sort_note'),
    shown: t('shown'),
    more: t('more'),
    open: t('open'),
    ageAny: t('program_age_any'),
    ageAfter40: t('program_age_after_40'),
    empty: t('empty'),
    emptyPlanLink: t('empty_plan_link'),
    emptyAllLink: t('empty_all_link'),
  };
}

/** `key: ["a", "b"]` без підстановки (підписи фільтра і сортування). */
function listFrom(raw: string | null, key: string): string[] {
  const m = raw?.match(new RegExp(`^${key}:\\s*(\\[.*\\])\\s*$`, 'm'));
  if (!m) return [];
  try {
    const arr: unknown = JSON.parse(m[1]);
    return Array.isArray(arr) ? arr.filter((x): x is string => typeof x === 'string' && x.trim() !== '').map((x) => x.trim()) : [];
  } catch {
    return [];
  }
}
