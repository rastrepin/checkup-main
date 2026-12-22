// Мовні версії хабу міста і сторінок статі (Київ, Ігор 19.12; Харків, 22.12: ru-версія паралельно, за прецедентом /turkey).
// uk – /ukr/{slug}, /ukr/{female,male}-checkup/{slug}; ru – ті самі адреси Tilda без префікса: /{ruSlug}, /{female,male}-checkup/{ruSlug}.
// Тексти сторінок – content/{contentDir}/{name}.ru.md (переклад затвердженого укр. тексту, вмикається після «так» Ігоря).
// Тут – лише підписи компонентів і дані міста мовою сторінки. Українські значення – як були в компонентах.

import type { CheckupCity } from '@/lib/cities/checkup-cities';
import type { SiteLang } from '@/lib/nav/header';
import type { HubReviewer } from '@/lib/cities/hub-reviewers';

export type HubLang = SiteLang;

/** Підписи складу програми (AgeProgramCard, ProgramLocation) мовою сторінки. */
export interface ProgramUi {
  consultations: [string, string, string];
  diagnostics: [string, string, string];
  analyses: [string, string, string];
  /** Кількість візитів словом: 1–4; далі – число. */
  visitNumbers: [string, string, string, string];
  visits: [string, string, string];
  includes: string;
  consultationsTitle: string;
  analysesTitle: string;
  diagnosticsTitle: string;
  firstVisit: string;
  secondVisit: string;
  metroStations: string;
}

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
  /** Картка і рамка програми каталогу: лічильники, візити, «Що входить», станції метро. */
  program: ProgramUi;
  /** Родовий відмінок статі для «План обстеження для {group_gen}»; немає – groupGen (uk). */
  genderGen: { female: string; male: string } | null;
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
    program: {
      consultations: ['консультація', 'консультації', 'консультацій'],
      diagnostics: ['обстеження', 'обстеження', 'обстежень'],
      analyses: ['аналіз', 'аналізи', 'аналізів'],
      visitNumbers: ['один', 'два', 'три', 'чотири'],
      visits: ['візит', 'візити', 'візитів'],
      includes: 'Що входить',
      consultationsTitle: 'Консультації',
      analysesTitle: 'Аналізи',
      diagnosticsTitle: 'Обстеження',
      firstVisit: 'Перший візит',
      secondVisit: 'Другий візит',
      metroStations: 'Станції метро',
    },
    genderGen: null,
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
    program: {
      consultations: ['консультация', 'консультации', 'консультаций'],
      diagnostics: ['обследование', 'обследования', 'обследований'],
      analyses: ['анализ', 'анализа', 'анализов'],
      visitNumbers: ['один', 'два', 'три', 'четыре'],
      visits: ['визит', 'визита', 'визитов'],
      includes: 'Что входит',
      consultationsTitle: 'Консультации',
      analysesTitle: 'Анализы',
      diagnosticsTitle: 'Обследования',
      firstVisit: 'Первый визит',
      secondVisit: 'Второй визит',
      metroStations: 'Станции метро',
    },
    genderGen: { female: 'женщин', male: 'мужчин' },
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

/** Назва програми мовою сторінки: ru – checkup_programs.name_ru (порожня – українська). */
export function programNameFor(p: { name_ua: string; name_ru?: string | null }, lang: HubLang): string {
  return (lang === 'ru' && p.name_ru?.trim()) || p.name_ua;
}

/** Назва клініки в каталозі: ru – коротка російська назва з конфігурації міста (shortNameRu), якщо є; інакше clinics.name. */
export function clinicNameFor(p: { clinic: { slug: string; name: string } }, city: CheckupCity, lang: HubLang): string {
  return (lang === 'ru' && city.clinics.find((c) => c.slug === p.clinic.slug)?.shortNameRu) || p.clinic.name;
}

type CitySlugs = Pick<CheckupCity, 'slug' | 'ruSlug' | 'ruAgePages'>;

/** Слаг міста в адресах RU-сторінок: kharkiv → kharkov, kiev → kiev. */
export function ruSlugOf(city: CitySlugs): string {
  return city.ruSlug ?? city.slug;
}

/** Адреса хабу міста мовою сторінки. */
export function hubPath(city: CitySlugs, lang: HubLang): string {
  return lang === 'ru' ? `/${ruSlugOf(city)}` : `/ukr/${city.slug}`;
}

/** Адреса сторінки статі мовою сторінки. */
export function genderHubPath(gender: 'female' | 'male', city: CitySlugs, lang: HubLang): string {
  return lang === 'ru' ? `/${gender}-checkup/${ruSlugOf(city)}` : `/ukr/${gender}-checkup/${city.slug}`;
}

/** Адреса вікової сторінки мовою сторінки; RU – лише для міст з ruAgePages, інакше українська. */
export function agePagePath(gender: 'female' | 'male', seg: string, city: CitySlugs, lang: HubLang): string {
  return lang === 'ru' && city.ruAgePages ? `/${gender}-checkup/${seg}/${ruSlugOf(city)}` : `/ukr/${gender}-checkup/${seg}/${city.slug}`;
}

/** canonical і hreflang вікової сторінки: hreflang – лише для міст з RU-версією (ruAgePages). */
export function agePageAlternates(gender: 'female' | 'male', seg: string, city: CitySlugs, lang: HubLang) {
  const url = (l: HubLang) => `https://check-up.in.ua${agePagePath(gender, seg, city, l)}`;
  return city.ruAgePages ? { canonical: url(lang), languages: { uk: url('uk'), ru: url('ru') } } : { canonical: url(lang) };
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
