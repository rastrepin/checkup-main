// RU-версія вікових сторінок (Харків, Ігор 22.12 «1а 2а»): переклад затверджених українських текстів.
// Ключ словника – український текст дослівно, як у шаблоні, .md або базі; {0}, {1} – підставлені значення.
//   content/i18n/age-pages.ru.json – шаблони app/ukr/{female,male}-checkup/{вік}/city-page.tsx, спільні блоки, 4p_plan і 6c_clinic_zone;
//   content/i18n/my-plan.ru.json – тексти бази для «Мого плану» (обстеження, умови, фактори ризику);
//   content/i18n/program-composition.ru.json – склад програм клінік (checkup_programs.composition).
// Змінили український текст – оновіть ключ і переклад тут: без перекладу RU-сторінка покаже український текст
// (перевіряє scripts/check-age-ru.mjs, попередження в лозі збірки).

import pages from '@/content/i18n/age-pages.ru.json';
import plan from '@/content/i18n/my-plan.ru.json';
import programs from '@/content/i18n/program-composition.ru.json';
import type { SiteLang } from '@/lib/nav/header';

type Dict = Record<string, string>;

const lookup = (dict: Dict, text: string): string => (Object.hasOwn(dict, text) ? dict[text] : text);

/** Текст сторінки її мовою: tx('…') або tx`… ${значення} …`. Для uk повертає текст без змін. */
export interface Tx {
  (text: string): string;
  (parts: TemplateStringsArray, ...values: (string | number)[]): string;
}

export function ageTx(lang: SiteLang): Tx {
  return (text: string | TemplateStringsArray, ...values: (string | number)[]) => {
    if (typeof text === 'string') return lang === 'ru' ? lookup(pages, text) : text;
    const key = text.reduce((acc, part, i) => (i === 0 ? part : `${acc}{${i - 1}}${part}`), '');
    const out = lang === 'ru' ? lookup(pages, key) : key;
    return out.replace(/\{(\d+)\}/g, (_, i) => String(values[Number(i)]));
  };
}

/** Текст «Мого плану» з бази мовою сторінки. */
export function planDbText<T extends string | null>(text: T, lang: SiteLang): T {
  return (text !== null && lang === 'ru' ? lookup(plan, text) : text) as T;
}

/** Назви складу програми російською; null – хоч однієї назви немає в словнику: склад лишається українським цілком, без суміші мов. */
export function compositionNamesRu(names: string[]): Map<string, string> | null {
  if (names.length === 0 || names.some((n) => !Object.hasOwn(programs, n))) return null;
  return new Map(names.map((n) => [n, (programs as Dict)[n]]));
}
