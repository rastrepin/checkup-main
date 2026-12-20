// Мовні версії хабу міста і сторінок статі (Київ, Ігор 19.12: ru-версія паралельно, за прецедентом /turkey).
// uk – /ukr/{slug}, /ukr/{female,male}-checkup/{slug}; ru – ті самі адреси Tilda без префікса: /{slug}, /{female,male}-checkup/{slug}.
// Тексти сторінок – content/{contentDir}/{name}.ru.md (переклад затвердженого укр. тексту, вмикається після «так» Ігоря).
// Тут – лише підписи компонентів і дані міста мовою сторінки. Українські значення – як були в компонентах.

import type { CheckupCity } from '@/lib/cities/checkup-cities';
import type { SiteLang } from '@/lib/nav/header';
import type { HubReviewer } from '@/lib/cities/hub-reviewers';

export type HubLang = SiteLang;

export interface HubUi {
  /** Підпис-застереження під лідом hero. */
  heroDisclaimer: string;
  /** Сполучник переліку «A, B і C». */
  and: string;
  sources: string;
  /** «Медичні відповіді {verb}: …». */
  reviewerPrefix: string;
  address: string;
  branches: string;
  license: string;
  branchAddresses: string;
  clinicPage: string;
  /** Форми слова «філія»: [one, few, many]. */
  branchWords: [string, string, string];
  crumbs: { female: string; male: string };
  bank: { label: string; all: string; right: string; left: string };
  catalog: { book: string; bookWithPrice: string; kicker: string; more: string; priceAt: string; inCity: string };
  /** Форматування ціни – локаль Intl. */
  numberLocale: string;
}

export const HUB_UI: Record<HubLang, HubUi> = {
  uk: {
    heroDisclaimer: 'Інформаційний матеріал. Свій план обстеження обговоріть з лікарем.',
    and: 'і',
    sources: 'Джерела',
    reviewerPrefix: 'Медичні відповіді',
    address: 'Адреса',
    branches: 'Філії',
    license: 'Ліцензія',
    branchAddresses: 'Адреси філій',
    clinicPage: 'Сторінка клініки →',
    branchWords: ['філія', 'філії', 'філій'],
    crumbs: { female: 'Жінкам', male: 'Чоловікам' },
    bank: { label: 'Берег', all: 'Усі', right: 'Правий берег', left: 'Лівий берег' },
    catalog: { book: 'Записатися', bookWithPrice: 'Записатися · {price}', kicker: 'Клініка', more: 'Адреси філій', priceAt: 'Ціна клініки станом на', inCity: 'в' },
    numberLocale: 'uk-UA',
  },
  ru: {
    heroDisclaimer: 'Информационный материал. Свой план обследования обсудите с врачом.',
    and: 'и',
    sources: 'Источники',
    reviewerPrefix: 'Медицинские ответы',
    address: 'Адрес',
    branches: 'Филиалы',
    license: 'Лицензия',
    branchAddresses: 'Адреса филиалов',
    clinicPage: 'Страница клиники →',
    branchWords: ['филиал', 'филиала', 'филиалов'],
    crumbs: { female: 'Женщинам', male: 'Мужчинам' },
    bank: { label: 'Берег', all: 'Все', right: 'Правый берег', left: 'Левый берег' },
    catalog: { book: 'Записаться', bookWithPrice: 'Записаться · {price}', kicker: 'Клиника', more: 'Адреса филиалов', priceAt: 'Цена клиники на', inCity: 'в' },
    numberLocale: 'uk-UA',
  },
};

/** Форма слова «філія» для числа n мовою сторінки. */
export function branchWordFor(n: number, lang: HubLang = 'uk'): string {
  const [one, few, many] = HUB_UI[lang].branchWords;
  const mod10 = n % 10;
  const mod100 = n % 100;
  if (mod10 === 1 && mod100 !== 11) return one;
  if (mod10 >= 2 && mod10 <= 4 && (mod100 < 12 || mod100 > 14)) return few;
  return many;
}

/** Місто мовою сторінки: для ru – назва і відмінки з city.ru, короткі назви клінік – shortNameRu (немає – як є). */
export function cityForLang(city: CheckupCity, lang: HubLang): CheckupCity {
  if (lang !== 'ru' || !city.ru) return city;
  return {
    ...city,
    name: city.ru.name,
    loc: city.ru.loc,
    inCity: city.ru.inCity,
    clinics: city.clinics.map((c) => ({ ...c, shortName: c.shortNameRu ?? c.shortName })),
  };
}

/** Адреса хабу міста мовою сторінки. */
export function hubPath(citySlug: string, lang: HubLang): string {
  return lang === 'ru' ? `/${citySlug}` : `/ukr/${citySlug}`;
}

/** Адреса сторінки статі мовою сторінки. */
export function genderHubPath(gender: 'female' | 'male', citySlug: string, lang: HubLang): string {
  return lang === 'ru' ? `/${gender}-checkup/${citySlug}` : `/ukr/${gender}-checkup/${citySlug}`;
}

/** Рецензент мовою сторінки: ru – ім'я, дієслово, посада російською; дата, профіль і schema – ті самі. */
export function reviewerForLang(r: HubReviewer, lang: HubLang): HubReviewer {
  if (lang !== 'ru') return r;
  const ru = REVIEWERS_RU[r.name];
  return ru ? { ...r, ...ru } : r;
}

const REVIEWERS_RU: Record<string, Pick<HubReviewer, 'name' | 'verb' | 'specialty' | 'org'>> = {
  'Балан Анна Вікторівна': { name: 'Балан Анна Викторовна', verb: 'проверила', specialty: 'врач акушер-гинеколог', org: 'КНП «КМЦРПМ»' },
  'Бондаренко Денис Олегович': { name: 'Бондаренко Денис Олегович', verb: 'проверил', specialty: 'врач-уролог, хирург', org: 'ОН Клиник Днепр' },
};
