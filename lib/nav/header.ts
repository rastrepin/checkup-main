// Меню шапки сайту – docs/HEADER-SPEC.md v1.0, розділи 2, 3 і 8.
// Підписи й адреси – дослівно як у шапці Tilda на хабі міста: /ukr/kharkiv (знято 30.09.2026);
// /ukr/dnipro, /ukr/odesa, /ukr/uzhgorod – зі знімків Tilda 01.11.2026 (checkup-platform, docs/kb/snapshots/2026-11-01).
// Склад і порядок пунктів у кожного міста свій, як на Tilda.
// Нове місто – новий запис у HEADER_NAV; розмітка components/shared/SiteHeader.tsx не змінюється.
// Telegram-бот і Viber у шапку не переносяться (рішення Координатора 01.10.2026).
// Рішення Ігоря 07.11.2026: «Сертифікат» прибрано звідусіль; «Дітям» – прибрано в хвилі 1 (додамо пізніше);
// «Спеціалізовані» (планування вагітності, колоноскопія) – друга хвиля.
// Рішення Ігоря 07.11.2026: «Для корпоративних клієнтів» прибрано звідусіль – «Це не наш напрямок».

/** Слаг міста. Меню є лише для міст з HEADER_NAV; для інших шапка – варіант без міста. */
export type HeaderCity = string;

/** Розділ сайту, до якого належить сторінка: відповідний пункт меню отримує aria-current="page". */
export type HeaderSection = 'female' | 'male' | 'about';

export interface HeaderLink {
  label: string;
  href: string;
}

export interface HeaderItem {
  label: string;
  /** Пункт-посилання. */
  href?: string;
  /** Пункт з підменю. */
  children?: HeaderLink[];
  /** Пункт позначається активним на сторінках цього розділу. */
  section?: HeaderSection;
}

export interface HeaderNav {
  /** Куди веде логотип. */
  logoHref: string;
  items: HeaderItem[];
}

// Рішення Ігоря 21.11.2026: «Про сервіс» – один пункт на /ukr/about, без підменю; «Співпраця з клініками» – вкладка «Партнерам» (#partneram).
const ABOUT: HeaderItem = { label: 'Про сервіс', href: '/ukr/about', section: 'about' };

/** Міський варіант: повне меню, логотип веде на хаб міста. */
export const HEADER_NAV: Record<string, HeaderNav> = {
  kharkiv: {
    logoHref: '/ukr/kharkiv',
    items: [
      { label: 'Чоловікам', href: '/ukr/male-checkup/kharkiv', section: 'male' },
      { label: 'Жінкам', href: '/ukr/female-checkup/kharkiv', section: 'female' },
      { label: 'Лікарі', href: '/ukr/doctors/kharkiv' },
      ABOUT,
    ],
  },
  dnipro: {
    logoHref: '/ukr/dnipro',
    items: [
      { label: 'Чоловікам', href: '/ukr/male-checkup/dnipro', section: 'male' },
      { label: 'Жінкам', href: '/ukr/female-checkup/dnipro', section: 'female' },
      { label: 'Лікарі', href: '/ukr/doctors/dnipro' },
      ABOUT,
    ],
  },
  odesa: {
    logoHref: '/ukr/odesa',
    items: [
      { label: 'Чоловікам', href: '/ukr/male-checkup/odesa', section: 'male' },
      { label: 'Жінкам', href: '/ukr/female-checkup/odesa', section: 'female' },
      { label: 'Лікарі', href: '/ukr/doctors/odesa' },
      ABOUT,
    ],
  },
  uzhgorod: {
    logoHref: '/ukr/uzhgorod',
    items: [
      { label: 'Чоловікам', href: '/ukr/male-checkup/uzhgorod', section: 'male' },
      { label: 'Жінкам', href: '/ukr/female-checkup/uzhgorod', section: 'female' },
      { label: 'Лікарі', href: '/ukr/doctors/uzhgorod' },
      ABOUT,
    ],
  },
  // Львів – як Рівне (14.12.2026).
  kiev: {
    logoHref: '/ukr/kiev',
    items: [
      { label: 'Чоловікам', href: '/ukr/male-checkup/kiev', section: 'male' },
      { label: 'Жінкам', href: '/ukr/female-checkup/kiev', section: 'female' },
      { label: 'Лікарі', href: '/ukr/doctors/kyiv' },
      ABOUT,
    ],
  },
  lviv: {
    logoHref: '/ukr/lviv',
    items: [
      { label: 'Чоловікам', href: '/ukr/male-checkup/lviv', section: 'male' },
      { label: 'Жінкам', href: '/ukr/female-checkup/lviv', section: 'female' },
      { label: 'Лікарі', href: '/ukr/doctors/lviv' },
      ABOUT,
    ],
  },
  // Рівне – зі сторінки Tilda /ukr/rivne (02.11.2026). «Чек-ап в Турції» з «Про сервіс» не перенесено,
  // як у Дніпрі й Одесі (рішення Ігоря 01.11.2026).
  rivne: {
    logoHref: '/ukr/rivne',
    items: [
      { label: 'Чоловікам', href: '/ukr/male-checkup/rivne', section: 'male' },
      { label: 'Жінкам', href: '/ukr/female-checkup/rivne', section: 'female' },
      { label: 'Лікарі', href: '/ukr/doctors/rivne' },
      ABOUT,
    ],
  },
  // Полтава – зі сторінки Tilda /ukr/poltava (02.11.2026). «Чек-ап в Турції» не перенесено, як у Дніпрі й Одесі.
  poltava: {
    logoHref: '/ukr/poltava',
    items: [
      { label: 'Чоловікам', href: '/ukr/male-checkup/poltava', section: 'male' },
      { label: 'Жінкам', href: '/ukr/female-checkup/poltava', section: 'female' },
      { label: 'Лікарі', href: '/ukr/doctors/poltava' },
      ABOUT,
    ],
  },
  // Черкаси – зі сторінки Tilda /ukr/cherkasy (02.11.2026).
  cherkasy: {
    logoHref: '/ukr/cherkasy',
    items: [
      { label: 'Чоловікам', href: '/ukr/male-checkup/cherkasy', section: 'male' },
      { label: 'Жінкам', href: '/ukr/female-checkup/cherkasy', section: 'female' },
      ABOUT,
    ],
  },
  // Миколаїв – зі сторінки Tilda /ukr/mykolaiv (12.12.2026). Сторінки лікарів міста на Tilda немає (/ukr/doctors/mykolaiv – 404),
  // тому без «Лікарі», як у Черкасах.
  mykolaiv: {
    logoHref: '/ukr/mykolaiv',
    items: [
      { label: 'Чоловікам', href: '/ukr/male-checkup/mykolaiv', section: 'male' },
      { label: 'Жінкам', href: '/ukr/female-checkup/mykolaiv', section: 'female' },
      ABOUT,
    ],
  },
  // Кропивницький, Біла Церква, Чернігів, Суми (21.12.2026) – як Миколаїв: сторінок лікарів міста на Tilda немає, без «Лікарі».
  kropyvnytskyi: {
    logoHref: '/ukr/kropyvnytskyi',
    items: [
      { label: 'Чоловікам', href: '/ukr/male-checkup/kropyvnytskyi', section: 'male' },
      { label: 'Жінкам', href: '/ukr/female-checkup/kropyvnytskyi', section: 'female' },
      ABOUT,
    ],
  },
  'bila-tserkva': {
    logoHref: '/ukr/bila-tserkva',
    items: [
      { label: 'Чоловікам', href: '/ukr/male-checkup/bila-tserkva', section: 'male' },
      { label: 'Жінкам', href: '/ukr/female-checkup/bila-tserkva', section: 'female' },
      ABOUT,
    ],
  },
  chernigiv: {
    logoHref: '/ukr/chernigiv',
    items: [
      { label: 'Чоловікам', href: '/ukr/male-checkup/chernigiv', section: 'male' },
      { label: 'Жінкам', href: '/ukr/female-checkup/chernigiv', section: 'female' },
      ABOUT,
    ],
  },
  sumy: {
    logoHref: '/ukr/sumy',
    items: [
      { label: 'Чоловікам', href: '/ukr/male-checkup/sumy', section: 'male' },
      { label: 'Жінкам', href: '/ukr/female-checkup/sumy', section: 'female' },
      ABOUT,
    ],
  },
  // Вінниця – зі сторінки Tilda /ukr/vinnytsia (21.12.2026). Сторінки лікарів міста на Tilda немає – без «Лікарі»,
  // як у Миколаєві. «Дітям», «Материнство», «Сертифікат» лишаються на Tilda.
  vinnytsia: {
    logoHref: '/ukr/vinnytsia',
    items: [
      { label: 'Чоловікам', href: '/ukr/male-checkup/vinnytsia', section: 'male' },
      { label: 'Жінкам', href: '/ukr/female-checkup/vinnytsia', section: 'female' },
      ABOUT,
    ],
  },
  // Хмельницький, Житомир, Умань (01.01.2027) – як Вінниця. «Дітям», «Материнство», «Сертифікат» лишаються на Tilda.
  khmelnytskyi: {
    logoHref: '/ukr/khmelnytskyi',
    items: [
      { label: 'Чоловікам', href: '/ukr/male-checkup/khmelnytskyi', section: 'male' },
      { label: 'Жінкам', href: '/ukr/female-checkup/khmelnytskyi', section: 'female' },
      ABOUT,
    ],
  },
  zhytomyr: {
    logoHref: '/ukr/zhytomyr',
    items: [
      { label: 'Чоловікам', href: '/ukr/male-checkup/zhytomyr', section: 'male' },
      { label: 'Жінкам', href: '/ukr/female-checkup/zhytomyr', section: 'female' },
      ABOUT,
    ],
  },
  uman: {
    logoHref: '/ukr/uman',
    items: [
      { label: 'Чоловікам', href: '/ukr/male-checkup/uman', section: 'male' },
      { label: 'Жінкам', href: '/ukr/female-checkup/uman', section: 'female' },
      ABOUT,
    ],
  },
};

/** Варіант без міста (сторінки /ukr/screening/...): лише «Про сервіс», логотип веде на /ukr. */
export const HEADER_NAV_NO_CITY: HeaderNav = {
  logoHref: '/ukr',
  items: [ABOUT],
};

/** Мова сторінки: шапка і підвал ru-сторінок – російською (Ігор 19.12: Київ, /turkey*, /ru/doctors/*). */
export type SiteLang = 'uk' | 'ru';

// RU-варіант. «О сервисе» – російська сторінка Tilda /about. «Врачи» немає: російської сторінки лікарів міста на Tilda немає.
const ABOUT_RU: HeaderItem = { label: 'О сервисе', href: '/about', section: 'about' };

/** Міський варіант ru: адреси російських сторінок міста (без префікса /ukr, як на Tilda). */
export const HEADER_NAV_RU: Record<string, HeaderNav> = {
  kharkiv: {
    logoHref: '/kharkov',
    items: [
      { label: 'Мужчинам', href: '/male-checkup/kharkov', section: 'male' },
      { label: 'Женщинам', href: '/female-checkup/kharkov', section: 'female' },
      ABOUT_RU,
    ],
  },
  cherkasy: {
    logoHref: '/cherkassy',
    items: [
      { label: 'Мужчинам', href: '/male-checkup/cherkassy', section: 'male' },
      { label: 'Женщинам', href: '/female-checkup/cherkassy', section: 'female' },
      ABOUT_RU,
    ],
  },
  kropyvnytskyi: {
    logoHref: '/kropivnickij',
    items: [
      { label: 'Мужчинам', href: '/male-checkup/kropivnickij', section: 'male' },
      { label: 'Женщинам', href: '/female-checkup/kropivnickij', section: 'female' },
      ABOUT_RU,
    ],
  },
  chernigiv: {
    logoHref: '/chernigov',
    items: [
      { label: 'Мужчинам', href: '/male-checkup/chernigov', section: 'male' },
      { label: 'Женщинам', href: '/female-checkup/chernigov', section: 'female' },
      ABOUT_RU,
    ],
  },
  kiev: {
    logoHref: '/kiev',
    items: [
      { label: 'Мужчинам', href: '/male-checkup/kiev', section: 'male' },
      { label: 'Женщинам', href: '/female-checkup/kiev', section: 'female' },
      ABOUT_RU,
    ],
  },
};

/** Варіант без міста ru (/turkey, /ru/doctors/*): лише «О сервисе», логотип – як в українського варіанта. */
export const HEADER_NAV_NO_CITY_RU: HeaderNav = {
  logoHref: '/ukr',
  items: [ABOUT_RU],
};

export function headerNav(city: HeaderCity | null, lang: SiteLang = 'uk'): HeaderNav {
  if (lang === 'ru') return (city && HEADER_NAV_RU[city]) || HEADER_NAV_NO_CITY_RU;
  return (city && HEADER_NAV[city]) || HEADER_NAV_NO_CITY;
}

/** Службові підписи шапки (екранні читачі). */
export const HEADER_UI: Record<SiteLang, { nav: string; menu: string; close: string }> = {
  uk: { nav: 'Основне меню', menu: 'Меню', close: 'Закрити' },
  ru: { nav: 'Основное меню', menu: 'Меню', close: 'Закрыть' },
};
