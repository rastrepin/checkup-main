import type { ClinicBank } from '@/lib/cities/banks';
// Міста вікових сторінок чекапу (тип 5a) – конвеєр міграції сторінок з Tilda, 30.10.2026.
// Шаблон кожної вікової сторінки – app/ukr/{female,male}-checkup/{вік}/city-page.tsx; сторінка міста –
// тонка обгортка {вік}/{slug}/page.tsx (буквальна папка, як вимагає scripts/check-routes.mjs).
// Програми, ціни і філії шаблон бере з Supabase за clinicSlug.
// Сторінки типу 5 (хаб міста /ukr/{slug}, «Жінкам» /ukr/female-checkup/{slug}, «Чоловікам» /ukr/male-checkup/{slug})
// зібрано так само: шаблони app/ukr/city-page.tsx, app/ukr/{female,male}-checkup/city-page.tsx + тонкі обгортки (31.10.2026).
// Нове місто: запис у CHECKUP_CITIES → node scripts/cities/new-city-pages.mjs {slug} → меню шапки в
// lib/nav/header.ts → перевірка на прев'ю (?drafts=1) → адреси в lib/seo/approved-routes.json
// (останнє вмикає сторінки на домені, тому лише після погодження).

/** Клініка-партнер міста для хабу і сторінок статі (тип 5). Порядок у масиві – порядок показу
 *  (PLATFORM-LINE 2.2: з конфігурації, не за алфавітом і не за ціною). Назва, філії, графік, ліцензія – з бази. */
export interface CityClinic {
  /** clinics.slug. Клініки може ще не бути в базі – тоді її картка, рядок GEO і ціна не рендеряться. */
  slug: string;
  /** Сторінка клініки на Tilda – запасне посилання «Сторінка клініки →», коли в базі немає clinics.website
   *  (субдомену). Ці сторінки лишаються на Tilda (SEO-MIGRATION §0, §6). */
  tildaPath: string;
  /** Коротка назва клініки в текстах хабу міста ({clinic}, {clinic_names}, {clinic_links}), у картці і GEO хабу:
   *  «ОН Клінік», «Кредоклінік» (CITY-HUB-TEXTS v1.9, рішення 21). clinics.name у базі не змінюється. */
  shortName: string;
  /** Показати в картці клініки «Сторінка клініки →» (clinics.website). Лише коли сторінка клініки закриває чекапи
   *  (РОКЛ: одна сторінка для чекапів і хірургії на піддомені, Ігор 13.12). Інакше посилання немає (рішення Ігоря 13.11). */
  pageLink?: boolean;
  /** Сторінка клініки на основному домені (Next.js, напр. /ukr/lviv-medical-center): картка веде на неї
   *  «Сторінка клініки →» замість clinics.website. Львів, 26.12. */
  pagePath?: string;
  /** Коротка назва російською для RU-сторінок міста (city.ru); немає – shortName. */
  shortNameRu?: string;
}

/** Тематичні сторінки міста, що лишаються на Tilda, – блок «Інші послуги в {city_loc}» хабу міста
 *  (CITY-HUB-TEXTS §7, SEO-MIGRATION §6). Ключ – послуга (анкор у content/city-template/city.md), значення – адреса.
 *  Послуги, якої в місті немає, у записі немає. Порожній запис – блоку на хабі немає.
 *  Рішення Ігоря 07.11.2026: у хвилі 1 блок порожній – дитячий чекап додамо пізніше, колоноскопія і
 *  планування вагітності – друга хвиля, сертифікат прибрано. */
export type OtherServiceKey = 'kolonoskopiya' | 'planuvannya-vahitnosti' | 'child-checkup';

export interface CheckupCity {
  /** Слаг у URL: /ukr/female-checkup/do-30-rokiv/{slug}. */
  slug: string;
  /** Назва в називному відмінку: «Харків» (крихти, «Чоловічий чекап · Харків»). */
  name: string;
  /** Місцевий відмінок без прийменника: «Харкові». Прийменник «в»/«у» лишається в тексті сторінки. */
  loc: string;
  /** Місцевий відмінок з прийменником для позиції після приголосного: «у Харкові», «в Одесі»
   *  (CITY-HUB-TEXTS v1.9, плейсхолдер {in_city}; {In_city} – те саме з великої літери). */
  inCity: string;
  /** clinics.slug клініки, програми якої показують вікові сторінки (одна клініка на вікову сторінку). */
  clinicSlug: string;
  /** Клініки вікових сторінок у порядку показу, коли їх кілька (перша – clinicSlug). Немає – лише clinicSlug. */
  ageClinicSlugs?: string[];
  /** Вікові сторінки: картки всіх програм першої клініки (до 3 разом), а не лише першої. Немає – одна програма першої клініки.
   *  Ігор 15.12: Львів (Symbiotyka, 3–5 програм на вік). Інші міста – окремим рішенням. */
  ageAllClinicOffers?: boolean;
  /** Клініки міста не мають власних програм чекапу з ціною: на сторінках лише «Мій план». Вікові – без розділу програм
   *  замість «Дані про програму … недоступні», meta хабу – без «програма клініки». Програма з'явилась у базі – її картка
   *  показується; тоді прибрати прапорець. Житомир, Умань (01.01.2027). */
  noClinicPrograms?: boolean;
  /** Вікові сторінки: картки всіх клінік (ageClinicSlugs) і всіх їхніх програм, без межі MAX_AGE_CARDS.
   *  Ігор 19.12 «1Б»: Київ – усі клініки 1 етапу списком. Інші міста – межа 3 картки, як було. */
  ageCardsUnlimited?: boolean;
  /** Берег Дніпра філії клініки для фільтра «Лівий / Правий берег» на хабі (Ігор 12.12, Київ). Ключ – clinics.slug.
   *  Тимчасово в конфігу: поля в clinic_branches ще немає (задача Data registry); після неї – читати з бази. */
  clinicBanks?: Record<string, ClinicBank>;
  /** Клініки-партнери міста для хабу і сторінок статі в порядку показу. Одна – варіант А, кілька – варіант Б
   *  (CITY-HUB-TEXTS: Ужгород – Б). */
  clinics: CityClinic[];
  /** «Інші послуги» хабу: адреси тематичних сторінок міста на Tilda (CITY-HUB-TEXTS §7). */
  otherServices: Partial<Record<OtherServiceKey, string>>;
  /** Папка content/ з текстами хабу і сторінок статі (city.md, female-checkup.md, male-checkup.md).
   *  Хвиля 1 (Харків, Дніпро, Одеса, Ужгород) – 'city-template': тексти хабу міста – CITY-HUB-TEXTS v1.9 дослівно,
   *  з плейсхолдерами. Старі v0-тексти Харкова в content/kharkiv/ шаблони більше не читають. */
  contentDir: 'city-template';
  /** Слаг російськомовних сторінок («kharkov» → /kharkov), як на Tilda. Є ru – з нього будуються адреси RU-версії
   *  на Next.js; немає ru – довідково (RU-сторінки міста лишаються на Tilda). */
  ruSlug: string | null;
  /** RU-версія хабу і сторінок статі на Next.js (/{ruSlug}, /{female,male}-checkup/{ruSlug}): Київ – Ігор 19.12, Харків – 22.12.
   *  Назва і відмінки російською для текстів .ru.md; немає – RU-сторінок на Next.js немає. */
  ru?: { name: string; loc: string; inCity: string };
  /** RU-версія 8 вікових сторінок (/{female,male}-checkup/{вік}/{ruSlug}): Харків – Ігор 22.12 «1а». Немає – RU-хаби ведуть на українські. */
  ruAgePages?: boolean;
}

export const CHECKUP_CITIES: Record<string, CheckupCity> = {
  kharkiv: {
    slug: 'kharkiv',
    name: 'Харків',
    loc: 'Харкові',
    inCity: 'у Харкові',
    clinicSlug: 'onclinic-kharkiv',
    clinics: [{ slug: 'onclinic-kharkiv', tildaPath: '/ukr/onclinic-kharkiv', shortName: 'ОН Клінік', shortNameRu: 'ОН Клиник' }],
    otherServices: {},
    contentDir: 'city-template',
    ruSlug: 'kharkov',
    // RU-версія – /kharkov, /female-checkup/kharkov, /male-checkup/kharkov, ті самі адреси Tilda (Ігор 22.12), як Київ.
    ru: { name: 'Харьков', loc: 'Харькове', inCity: 'в Харькове' },
    ruAgePages: true,
  },
  // Дніпро й Одеса (31.10.2026): клініка – ОН Клінік міста (clinics.slug перевірено в базі і в
  // checkup-tilda-content/{dnipro,odesa}.json → clinics[].db_slug).
  dnipro: {
    slug: 'dnipro',
    name: 'Дніпро',
    loc: 'Дніпрі',
    inCity: 'у Дніпрі',
    clinicSlug: 'onclinic-dnipro',
    clinics: [{ slug: 'onclinic-dnipro', tildaPath: '/ukr/onclinic-dnipro', shortName: 'ОН Клінік' }],
    otherServices: {},
    contentDir: 'city-template',
    ruSlug: null,
  },
  odesa: {
    slug: 'odesa',
    name: 'Одеса',
    loc: 'Одесі',
    inCity: 'в Одесі',
    clinicSlug: 'onclinic-odesa',
    clinics: [{ slug: 'onclinic-odesa', tildaPath: '/ukr/onclinic-odesa', shortName: 'ОН Клінік' }],
    otherServices: {},
    contentDir: 'city-template',
    ruSlug: null,
  },
  // Ужгород (01.11.2026, хвиля 1): варіант Б – ОН Клінік Ужгород і Кредоклінік (CITY-HUB-TEXTS v1.9, SEO-MIGRATION §0).
  // Обидві клініки є в базі (clinics, clinic_branches – по одній філії; перевірено 02.11.2026).
  uzhgorod: {
    slug: 'uzhgorod',
    name: 'Ужгород',
    loc: 'Ужгороді',
    inCity: 'в Ужгороді',
    clinicSlug: 'onclinic-uzhgorod',
    // Вікові сторінки Ужгорода показують програми обох клінік (рішення Ігоря 07.11.2026).
    ageClinicSlugs: ['onclinic-uzhgorod', 'credoclinic'],
    clinics: [
      { slug: 'onclinic-uzhgorod', tildaPath: '/ukr/onclinic-uzhgorod', shortName: 'ОН Клінік' },
      { slug: 'credoclinic', tildaPath: '/ukr/credoclinic', shortName: 'Кредоклінік' },
    ],
    otherServices: {},
    contentDir: 'city-template',
    ruSlug: null,
  },
  // Рівне (02.11.2026): РОКЛ ім. Юрія Семенюка (clinics.slug rokl) і «100% життя» (100zhyttya-rivne), варіант Б з 22.12.2026
  // (Ігор 21.12 «25а»; до того місто показувало одну клініку, рішення 07.11). На вікових – 2 програми РОКЛ + 1 «100% життя»
  // (межа 3 картки), решта – у каталозі сторінки статі. «100% життя» не має послуг «Мого плану» в базі – у плані лише РОКЛ.
  rivne: {
    slug: 'rivne',
    name: 'Рівне',
    loc: 'Рівному',
    inCity: 'у Рівному',
    clinicSlug: 'rokl',
    ageClinicSlugs: ['rokl', '100zhyttya-rivne'],
    ageAllClinicOffers: true,
    clinics: [
      { slug: 'rokl', tildaPath: '/ukr/rokl', shortName: 'РОКЛ', pageLink: true },
      // Окремої сторінки клініки на Tilda немає – запасна адреса хаб міста (посилання в картці не показується).
      { slug: '100zhyttya-rivne', tildaPath: '/ukr/rivne', shortName: '«100% життя»' },
    ],
    otherServices: {},
    contentDir: 'city-template',
    // /rovno на Tilda – 404 (02.11.2026).
    ruSlug: null,
  },
  // Полтава: ОН Клінік, ЦМСД (cmsd-poltava) і «100% життя» (100zhyttya-poltava), варіант Б з 22.12.2026 (Ігор 21.12 «25а»;
  // запуск 22.11 був лише з ОН Клінік). На вікових – до 3 карток: ОН Клінік 1 + ЦМСД 2. У «100% життя» одна програма
  // (чоловіки до 30), тому на вікових вона стоїть перед ЦМСД – інакше її відрізала б межа 3 картки.
  poltava: {
    slug: 'poltava',
    name: 'Полтава',
    loc: 'Полтаві',
    inCity: 'у Полтаві',
    clinicSlug: 'onclinic-poltava',
    ageClinicSlugs: ['onclinic-poltava', '100zhyttya-poltava', 'cmsd-poltava'],
    clinics: [
      { slug: 'onclinic-poltava', tildaPath: '/ukr/onclinic-poltava', shortName: 'ОН Клінік' },
      { slug: 'cmsd-poltava', tildaPath: '/ukr/cmsd', shortName: 'ЦМСД' },
      // Окремої сторінки клініки на Tilda немає – запасна адреса хаб міста (посилання в картці не показується).
      { slug: '100zhyttya-poltava', tildaPath: '/ukr/poltava', shortName: '«100% життя»' },
    ],
    otherServices: {},
    contentDir: 'city-template',
    ruSlug: 'poltava',
  },
  // Черкаси (02.11.2026): ОН Клінік Черкаси (clinics.slug onclinic-cherkasy).
  cherkasy: {
    slug: 'cherkasy',
    name: 'Черкаси',
    loc: 'Черкасах',
    inCity: 'у Черкасах',
    clinicSlug: 'onclinic-cherkasy',
    clinics: [{ slug: 'onclinic-cherkasy', tildaPath: '/ukr/onclinic-cherkasy', shortName: 'ОН Клінік', shortNameRu: 'ОН Клиник' }],
    otherServices: {},
    contentDir: 'city-template',
    ruSlug: 'cherkassy',
    // RU-версія – /cherkassy, /female-checkup/cherkassy, /male-checkup/cherkassy, ті самі адреси Tilda (Ігор 23.12: російська версія – для ОН Клінік).
    ru: { name: 'Черкассы', loc: 'Черкассах', inCity: 'в Черкассах' },
  },
  // Миколаїв (12.12.2026): ОН Клінік Миколаїв (clinics.slug onclinic-mykolaiv), варіант А. 4 програми записано 12.12
  // (ціни сайту onclinic.ua, рішення Ігоря «Б»). Для чекапу – філія Велика Морська (рішення 28.11, 02.12).
  mykolaiv: {
    slug: 'mykolaiv',
    name: 'Миколаїв',
    loc: 'Миколаєві',
    inCity: 'у Миколаєві',
    clinicSlug: 'onclinic-mykolaiv',
    clinics: [{ slug: 'onclinic-mykolaiv', tildaPath: '/ukr/onclinic-mykolaiv', shortName: 'ОН Клінік' }],
    otherServices: {},
    contentDir: 'city-template',
    ruSlug: 'nikolaev',
  },
  // Кропивницький, Біла Церква, Чернігів, Суми (21.12.2026, хвиля 1): ОН Клінік міста, варіант А, як Миколаїв.
  // Слаги – як на Tilda (chernigiv, не chernihiv) і в clinics.slug.
  kropyvnytskyi: {
    slug: 'kropyvnytskyi',
    name: 'Кропивницький',
    loc: 'Кропивницькому',
    inCity: 'у Кропивницькому',
    clinicSlug: 'onclinic-kropyvnytskyi',
    clinics: [{ slug: 'onclinic-kropyvnytskyi', tildaPath: '/ukr/onclinic-kropyvnytskyi', shortName: 'ОН Клінік', shortNameRu: 'ОН Клиник' }],
    otherServices: {},
    contentDir: 'city-template',
    ruSlug: 'kropivnickij',
    // RU-версія – /kropivnickij, /female-checkup/kropivnickij, /male-checkup/kropivnickij, ті самі адреси Tilda (Ігор 23.12: російська версія – для ОН Клінік).
    ru: { name: 'Кропивницкий', loc: 'Кропивницком', inCity: 'в Кропивницком' },
  },
  'bila-tserkva': {
    slug: 'bila-tserkva',
    name: 'Біла Церква',
    loc: 'Білій Церкві',
    inCity: 'у Білій Церкві',
    clinicSlug: 'onclinic-bila-tserkva',
    clinics: [{ slug: 'onclinic-bila-tserkva', tildaPath: '/ukr/onclinic-bila-tserkva', shortName: 'ОН Клінік' }],
    otherServices: {},
    contentDir: 'city-template',
    ruSlug: null,
  },
  chernigiv: {
    slug: 'chernigiv',
    name: 'Чернігів',
    loc: 'Чернігові',
    inCity: 'у Чернігові',
    clinicSlug: 'onclinic-chernigiv',
    clinics: [{ slug: 'onclinic-chernigiv', tildaPath: '/ukr/onclinic-chernigiv', shortName: 'ОН Клінік', shortNameRu: 'ОН Клиник' }],
    otherServices: {},
    contentDir: 'city-template',
    ruSlug: 'chernigov',
    // RU-версія – /chernigov, /female-checkup/chernigov, /male-checkup/chernigov, ті самі адреси Tilda (Ігор 23.12: російська версія – для ОН Клінік).
    ru: { name: 'Чернигов', loc: 'Чернигове', inCity: 'в Чернигове' },
  },
  sumy: {
    slug: 'sumy',
    name: 'Суми',
    loc: 'Сумах',
    inCity: 'у Сумах',
    clinicSlug: 'onclinic-sumy',
    clinics: [{ slug: 'onclinic-sumy', tildaPath: '/ukr/onclinic-sumy', shortName: 'ОН Клінік' }],
    otherServices: {},
    contentDir: 'city-template',
    ruSlug: null,
  },
  // Вінниця (21.12.2026): MED OK (clinics.slug medok), варіант А. 5 програм з сайту medok.vn.ua (ціни 20.12),
  // записав Дует 21.12. МЦ «Статус» з Tilda поки не мігруємо (Ігор 20.12). На вікових – до 3 карток клініки:
  // у 40–50 перетинаються дві програми («до 45» і «45+»), тому ageAllClinicOffers, як Львів.
  vinnytsia: {
    slug: 'vinnytsia',
    name: 'Вінниця',
    loc: 'Вінниці',
    inCity: 'у Вінниці',
    clinicSlug: 'medok',
    ageAllClinicOffers: true,
    clinics: [{ slug: 'medok', tildaPath: '/ukr/medok', shortName: 'MED OK' }],
    otherServices: {},
    contentDir: 'city-template',
    ruSlug: 'vinnytsia',
  },
  // Львів (14.12.2026): Symbiotyka і Оксфорд Медікал Львів (clinics.slug symbiotyka, oxfordmed), варіант Б
  // (рішення Ігоря 14.12). Інші 5 клінік Tilda Львова у базі не записані – на нових сторінках їх немає.
  // Обидві клініки мають піддомен, але сторінки чекапу там ще немає – посилання «Сторінка клініки» не показуємо.
  lviv: {
    slug: 'lviv',
    name: 'Львів',
    loc: 'Львові',
    inCity: 'у Львові',
    clinicSlug: 'symbiotyka',
    ageClinicSlugs: ['symbiotyka', 'oxfordmed'],
    ageAllClinicOffers: true,
    clinics: [
      { slug: 'symbiotyka', tildaPath: '/ukr/symbiotyka', shortName: 'Symbiotyka' },
      { slug: 'oxfordmed', tildaPath: '/ukr/lviv', shortName: 'Оксфорд Медікал' },
      // 26.12 (Ігор «Б»): усі 4 клініки з власною сторінкою на основному домені; картка веде на неї.
      { slug: 'lviv-medical-center', tildaPath: '/ukr/lviv-medical-center', shortName: 'Lviv Medical Center', pagePath: '/ukr/lviv-medical-center' },
      { slug: 'likarnia-ekspert', tildaPath: '/ukr/experthospital', shortName: 'Лікарня Експерт', pagePath: '/ukr/experthospital' },
      { slug: 'pershyi-simeinyi', tildaPath: '/ukr/1simeinyi', shortName: 'Перший сімейний', pagePath: '/ukr/1simeinyi' },
      { slug: 'center-up', tildaPath: '/ukr/medicalcenterup', shortName: 'CenterUP', pagePath: '/ukr/medicalcenterup' },
    ],
    otherServices: {},
    contentDir: 'city-template',
    // RU-сторінки Львова в sitemap Tilda немає (14.12.2026).
    ruSlug: null,
  },
  // Хмельницький, Житомир, Умань (Ігор 01.01.2027, питання 30 «А»): клініки зі сторінок Tilda. «Повне» і «Регулярне»
  // обстеження Tilda не переносимо (їх замінює «Мій план»); програми – лише власні з сайту клініки.
  // Хмельницький: програми має БоМед (bomed.com.ua), тому він перший; ПрофіМед – «Мій план»; Призма ОН цін не публікує –
  // лише картка на хабі. Сторінки БоМеду і ПрофіМеду – в коді (01.01.2027), /ukr/prizmaon поки на Tilda, адреси ті самі.
  khmelnytskyi: {
    slug: 'khmelnytskyi',
    name: 'Хмельницький',
    loc: 'Хмельницькому',
    inCity: 'у Хмельницькому',
    clinicSlug: 'bomed',
    ageClinicSlugs: ['bomed', 'profimed'],
    ageAllClinicOffers: true,
    clinics: [
      { slug: 'bomed', tildaPath: '/ukr/bomed', shortName: 'БоМед', pagePath: '/ukr/bomed' },
      { slug: 'profimed', tildaPath: '/ukr/profimed', shortName: 'ПрофіМед', pagePath: '/ukr/profimed' },
      { slug: 'prizmaon', tildaPath: '/ukr/prizmaon', shortName: 'Призма ОН', pagePath: '/ukr/prizmaon' },
    ],
    otherServices: {},
    contentDir: 'city-template',
    // /ru/khmelnytskyi – 301 на українську після запуску (Ігор 01.01, питання 32); робить штаб міграції.
    ruSlug: null,
  },
  // Житомир: Медібор. Склад чекапів на medibor.com є, цін немає – програм у базі немає, лише «Мій план».
  // Окремої сторінки клініки на Tilda немає – запасна адреса хаб міста.
  zhytomyr: {
    slug: 'zhytomyr',
    name: 'Житомир',
    loc: 'Житомирі',
    inCity: 'у Житомирі',
    clinicSlug: 'medibor-zhytomyr',
    noClinicPrograms: true,
    clinics: [{ slug: 'medibor-zhytomyr', tildaPath: '/ukr/zhytomyr', shortName: 'Медібор' }],
    otherServices: {},
    contentDir: 'city-template',
    ruSlug: null,
  },
  // Умань: Оксфорд Медікал Умань. Власних чекапів і цін на аналізи клініка на сайті не публікує – лише «Мій план».
  uman: {
    slug: 'uman',
    name: 'Умань',
    loc: 'Умані',
    inCity: 'в Умані',
    clinicSlug: 'oxfordmed-uman',
    noClinicPrograms: true,
    clinics: [{ slug: 'oxfordmed-uman', tildaPath: '/ukr/uman', shortName: 'Оксфорд Медікал' }],
    otherServices: {},
    contentDir: 'city-template',
    ruSlug: null,
  },
  // Київ (19.12.2026): 1 етап – DENIS, R+, Mediland, Медіан Поділ і Троєщина, Клініка Дубровського (Ігор 19.12).
  // Адреси – як на Tilda (kiev, не kyiv). Вікові – усі клініки списком (Ігор «1Б»). Стандартні програми Tilda не переносимо («2А»).
  // RU-версія – паралельно (Ігор 19.12 «3»), за прецедентом /turkey.
  kiev: {
    slug: 'kiev',
    name: 'Київ',
    loc: 'Києві',
    inCity: 'у Києві',
    clinicSlug: 'denis',
    ageClinicSlugs: ['denis', 'r-plus', 'mediland', 'median-podil', 'median-troieshchyna', 'kl-dubrovskogo', 'healthy-happy', 'fayna-klinika'],
    ageAllClinicOffers: true,
    ageCardsUnlimited: true,
    clinics: [
      { slug: 'denis', tildaPath: '/ukr/top-clinic-denis', shortName: 'DENIS' },
      { slug: 'r-plus', tildaPath: '/ukr/rplus', shortName: 'R+' },
      { slug: 'mediland', tildaPath: '/ukr/mediland', shortName: 'Mediland' },
      { slug: 'median-podil', tildaPath: '/ukr/median', shortName: 'Медіан Поділ', shortNameRu: 'Медиан Подол' },
      { slug: 'median-troieshchyna', tildaPath: '/ukr/median', shortName: 'Медіан Троєщина', shortNameRu: 'Медиан Троещина' },
      { slug: 'kl-dubrovskogo', tildaPath: '/ukr/clinics/kiev', shortName: 'Клініка Дубровського', shortNameRu: 'Клиника Дубровского' },
      { slug: 'healthy-happy', tildaPath: '/ukr/healthyandhappy', shortName: 'Healthy & Happy' },
      { slug: 'fayna-klinika', tildaPath: '/ukr/fajna-clinic', shortName: 'Файна клініка', shortNameRu: 'Файна клиника' },
    ],
    clinicBanks: {
      denis: 'right',
      'r-plus': 'right',
      mediland: 'right',
      'median-podil': 'right',
      'kl-dubrovskogo': 'right',
      'median-troieshchyna': 'left',
      // Healthy & Happy: Саксаганського 39А і Берестейський 65 – обидві філії правий берег (20.12).
      'healthy-happy': 'right',
      // Файна: Крістерів і Олеся (Виноградар) – правий; Воскресенка і Харківська (Ревуцького) – лівий (20.12).
      'fayna-klinika': 'both',
    },
    otherServices: {},
    contentDir: 'city-template',
    ruSlug: 'kiev',
    ru: { name: 'Киев', loc: 'Киеве', inCity: 'в Киеве' },
  },
};

export function getCheckupCity(slug: string): CheckupCity | null {
  return CHECKUP_CITIES[slug] ?? null;
}

/** Клініки вікових сторінок міста в порядку показу: ageClinicSlugs або одна clinicSlug. */
export function ageClinicSlugsFor(city: CheckupCity): string[] {
  return city.ageClinicSlugs && city.ageClinicSlugs.length > 0 ? city.ageClinicSlugs : [city.clinicSlug];
}
