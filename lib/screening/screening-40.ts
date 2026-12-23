// Дані сторінки «Скринінг здоров'я 40+» (/ukr/screening-40). Тексти – content/screening/screening-40.md.
// Участь закладів, адреси і доступність – реєстр МОЗ: https://screening.moz.gov.ua/api/v1/institutions/download?format=csv
// (файл від REGISTRY_DATE). Оновлення: завантажити файл, звірити адреси, змінити перелік і дату.
// Клініка потрапляє в перелік, лише якщо вона партнер платформи і її адреса є в реєстрі.

/** waiting – прийом заявок на кошти ще не відкрито; open – відкрито; closed – завершено на цей рік. */
export type ScreeningState = 'waiting' | 'open' | 'closed';

export const SCREENING_STATUS: { state: ScreeningState; checkedAt: string } = { state: 'waiting', checkedAt: '22.12.2026' };

export const SCREENING_STATUS_TEXT: Record<ScreeningState, { title: string; text: string; formNote: string; leadNote: string }> = {
  waiting: {
    title: 'Прийом заявок на 2027 рік ще не відкрито',
    text: "Дату старту оголосить Національна служба здоров'я України. Залиште заявку клініці зараз – вона зателефонує, коли програма запрацює.",
    formNote: 'Прийом заявок на кошти 2027 року ще не відкрито. Клініка зателефонує вам, коли програма запрацює.',
    leadNote: 'Чекає старту програми 2027 року',
  },
  open: {
    title: 'Прийом заявок відкрито',
    text: 'Подайте заявку на кошти в Дії або ЦНАП, а потім запишіться в клініку.',
    formNote: 'Клініка зателефонує, щоб узгодити день. Заявку на кошти ви подаєте самі – у Дії або ЦНАП.',
    leadNote: 'Програма відкрита',
  },
  closed: {
    title: 'Прийом заявок цього року завершено',
    text: 'Подати заявку знову можна буде наступного року.',
    formNote: 'Прийом заявок цього року завершено. Клініка зателефонує вам, коли програма запрацює знову.',
    leadNote: 'Чекає старту програми наступного року',
  },
};

/** Сума допомоги на скринінг: сайт програми МОЗ, 21.12.2026. */
export const SCREENING_SUM = '2 000 грн';

export const REGISTRY_DATE = '21.12.2026';
export const REGISTRY_URL = 'https://screening.moz.gov.ua/';

export interface ScreeningBranch {
  /** Адреса за реєстром МОЗ. */
  address: string;
  /** Населений пункт, якщо він інший, ніж місто групи. */
  locality?: string;
  /** clinics.slug / clinics.id / clinic_branches.id для заявки. Немає в базі – null: заявка йде в контрольний чат. */
  clinicSlug: string | null;
  clinicId: string | null;
  branchId?: string;
  /** Ознаки з реєстру. */
  ramp?: boolean;
  lift?: boolean;
  groundFloor?: boolean;
  homeVisit?: boolean;
}

export interface ScreeningClinic {
  key: string;
  name: string;
  branches: ScreeningBranch[];
}

export interface ScreeningCity {
  /** clinics.city */
  slug: string;
  name: string;
  /** «у Києві» – для підпису посилання на сторінку міста. */
  inCity: string;
  /** Сторінка міста; посилання виводиться, лише коли адреса є в approved-routes. */
  hub: string;
  clinics: ScreeningClinic[];
}

const RAMP = { ramp: true, groundFloor: true } as const;

export const SCREENING_CITIES: ScreeningCity[] = [
  {
    slug: 'kyiv', name: 'Київ', inCity: 'у Києві', hub: '/ukr/kiev',
    clinics: [
      {
        key: 'healthy-happy', name: 'Healthy & Happy',
        branches: [
          { address: 'вул. Саксаганського, 39А', clinicSlug: 'healthy-happy', clinicId: 'c1a4ea47-019d-44be-8e38-6b8af4d28532', branchId: '47e067db-fd3f-5c6f-bd5d-2bfbdfeb47d8', ramp: true },
          { address: 'просп. Берестейський, 65', clinicSlug: 'healthy-happy', clinicId: 'c1a4ea47-019d-44be-8e38-6b8af4d28532', branchId: '7c331ff8-34c4-54c6-b032-595f92eab6f1', ...RAMP, homeVisit: true },
        ],
      },
      {
        key: 'median', name: 'Медіан',
        branches: [
          { address: 'вул. Ярославська, 55', clinicSlug: 'median-podil', clinicId: 'c59f1c53-5ab1-4f70-b649-78573cd494c1', branchId: 'c5de3bd7-7f56-56d1-9d10-1e539020e60d', lift: true },
          { address: 'просп. Червоної Калини, 69', clinicSlug: 'median-troieshchyna', clinicId: '0d5bb2f8-ba85-4028-9a32-3134498e7d84', branchId: '949b9bc0-f8ad-50fe-91e8-ee1cef5772e0', ramp: true },
          { address: 'вул. Центральна, 2А', locality: 'с. Гора, Київська область', clinicSlug: null, clinicId: null, groundFloor: true },
        ],
      },
      {
        key: 'lancet', name: 'Ланцет ХХІ сторіччя',
        branches: [{ address: 'вул. Арсенальна, 9/11', clinicSlug: null, clinicId: null, ...RAMP }],
      },
      {
        key: 'likar-i-ya', name: 'Лікар і я',
        branches: [{ address: 'вул. Гната Хоткевича, 8', clinicSlug: 'likar-i-ya', clinicId: '4c7ff3e8-574a-42a3-9ca2-341b9c2b83eb' }],
      },
    ],
  },
  {
    slug: 'kharkiv', name: 'Харків', inCity: 'у Харкові', hub: '/ukr/kharkiv',
    clinics: [
      {
        key: 'onclinic-kharkiv', name: 'ОН Клінік',
        branches: [
          { address: 'вул. Ярослава Мудрого, 30а', clinicSlug: 'onclinic-kharkiv', clinicId: '4d7134c2-1ec4-4ee3-a19a-6021b085fa88', branchId: '23a6ff31-dc8b-48a1-b03a-801e6e79865e', ...RAMP },
          { address: 'просп. Героїв Харкова, 257', clinicSlug: 'onclinic-kharkiv', clinicId: '4d7134c2-1ec4-4ee3-a19a-6021b085fa88', branchId: '92f7ed51-1f46-451d-9cb4-40713104ce09', ...RAMP },
        ],
      },
    ],
  },
  {
    slug: 'bila-tserkva', name: 'Біла Церква', inCity: 'у Білій Церкві', hub: '/ukr/bila-tserkva',
    clinics: [
      {
        key: 'onclinic-bila-tserkva', name: 'ОН Клінік',
        branches: [
          { address: 'вул. Ярослава Мудрого, 5/13', clinicSlug: 'onclinic-bila-tserkva', clinicId: '804e88d3-b7c9-4aab-8a75-9b351a434b27', ...RAMP },
          { address: 'бульв. Олександрійський, 25/2', clinicSlug: 'onclinic-bila-tserkva', clinicId: '804e88d3-b7c9-4aab-8a75-9b351a434b27', ...RAMP },
        ],
      },
    ],
  },
  {
    slug: 'vinnytsia', name: 'Вінниця', inCity: 'у Вінниці', hub: '/ukr/vinnytsia',
    clinics: [
      {
        key: 'medok', name: 'MED OK',
        branches: [{ address: 'вул. Соборна, 18', clinicSlug: 'medok', clinicId: 'fed714d5-9886-5b01-aad5-d14a839b46d2', branchId: '8d6498c4-4460-549f-aac7-5aa1f1381521', lift: true, groundFloor: true }],
      },
    ],
  },
  {
    slug: 'kropyvnytskyi', name: 'Кропивницький', inCity: 'у Кропивницькому', hub: '/ukr/kropyvnytskyi',
    clinics: [
      {
        key: 'onclinic-kropyvnytskyi', name: 'ОН Клінік',
        branches: [{ address: 'бульв. Студентський, 6/5', clinicSlug: 'onclinic-kropyvnytskyi', clinicId: '46e7eb05-e980-4f93-ac3d-d808bcefe2b0', ...RAMP }],
      },
    ],
  },
  {
    slug: 'mykolaiv', name: 'Миколаїв', inCity: 'у Миколаєві', hub: '/ukr/mykolaiv',
    clinics: [
      {
        key: 'onclinic-mykolaiv', name: 'ОН Клінік',
        branches: [{ address: 'вул. Велика Морська, 74/3', clinicSlug: 'onclinic-mykolaiv', clinicId: '00f77fed-dd69-46fa-bbfa-a9c834d38b25', branchId: '8acad520-62d7-4112-a86c-26230e8dac7b', ...RAMP }],
      },
    ],
  },
  {
    slug: 'odesa', name: 'Одеса', inCity: 'в Одесі', hub: '/ukr/odesa',
    clinics: [
      {
        key: 'onclinic-odesa', name: 'ОН Клінік',
        // Адреси – за реєстром. У clinic_branches ті самі філії записані як «Мала Арнаутська, 56» і «Корольова, 33Б» – на звірку.
        branches: [
          { address: 'вул. Рішельєвська, 68', clinicSlug: 'onclinic-odesa', clinicId: '74efebd9-9cf2-4fe9-8ae4-dad0349a45cb', ...RAMP },
          { address: 'вул. Академіка Корольова, 33А', clinicSlug: 'onclinic-odesa', clinicId: '74efebd9-9cf2-4fe9-8ae4-dad0349a45cb', ...RAMP },
        ],
      },
    ],
  },
  {
    slug: 'poltava', name: 'Полтава', inCity: 'у Полтаві', hub: '/ukr/poltava',
    clinics: [
      {
        key: 'onclinic-poltava', name: 'ОН Клінік',
        branches: [{ address: 'просп. Віталія Грицаєнка, 18-А', clinicSlug: 'onclinic-poltava', clinicId: '1760e090-fc61-4a41-b4bc-499c21414182', branchId: '528fd776-ab1e-4f99-8f63-5b7ee109f99a', ...RAMP }],
      },
      {
        key: 'cmsd-poltava', name: 'Приватна клініка «ЦМСД»',
        branches: [{ address: 'вул. Симона Петлюри, 3', clinicSlug: 'cmsd-poltava', clinicId: 'f1a85e4a-aabf-4891-ac1a-21a9af699b4d', branchId: '142e9297-f42a-459c-bf38-0db38470a13b', groundFloor: true }],
      },
      {
        key: '100zhyttya-poltava', name: 'Медичний центр «100% життя»',
        branches: [{ address: 'вул. Миколи Дмитрієва, 6-Д', clinicSlug: '100zhyttya-poltava', clinicId: '601697a7-38a5-4022-8c38-4150e7070c79', branchId: '9ec8eaef-6ffd-4166-a130-873bae864580', lift: true }],
      },
    ],
  },
  {
    slug: 'rivne', name: 'Рівне', inCity: 'у Рівному', hub: '/ukr/rivne',
    clinics: [
      {
        key: 'rokl', name: 'РОКЛ ім. Юрія Семенюка',
        branches: [{ address: 'вул. Київська, 78-г', clinicSlug: 'rokl', clinicId: '33ea09e3-14b3-433a-b95d-5cc1ecfef10e', ...RAMP, lift: true }],
      },
      {
        key: '100zhyttya-rivne', name: 'Медичний центр «100% життя»',
        branches: [{ address: 'вул. Соборна, 15', clinicSlug: '100zhyttya-rivne', clinicId: 'fb01daa4-9ac4-4751-8315-b15f84e533ff', branchId: '5b2d0eb0-37d0-47a2-be88-7ee12ed1f916', groundFloor: true }],
      },
    ],
  },
  {
    slug: 'sumy', name: 'Суми', inCity: 'у Сумах', hub: '/ukr/sumy',
    clinics: [
      {
        key: 'onclinic-sumy', name: 'ОН Клінік',
        branches: [{ address: 'вул. Харківська, 23', clinicSlug: 'onclinic-sumy', clinicId: '9d1c0a4d-6527-4b32-8204-9538dce3ba18', lift: true, groundFloor: true }],
      },
    ],
  },
  {
    slug: 'uzhgorod', name: 'Ужгород', inCity: 'в Ужгороді', hub: '/ukr/uzhgorod',
    clinics: [
      {
        key: 'credoclinic', name: 'Кредоклінік',
        branches: [{ address: 'вул. Капушанська, 6А', clinicSlug: 'credoclinic', clinicId: '36fb2086-8cff-48de-a5a3-6fddcc060389', branchId: '81a25f17-3a12-4df5-a92d-ce6d94fc8bbc', ...RAMP, lift: true, homeVisit: true }],
      },
      {
        key: 'onclinic-uzhgorod', name: 'ОН Клінік',
        branches: [{ address: 'вул. Д. Богуславського, 4', clinicSlug: 'onclinic-uzhgorod', clinicId: '844ac5a4-b958-428b-8118-9b59fe88ccdf', branchId: '6bbdd11a-562e-4950-b08d-fa6cd535ea96', ...RAMP }],
      },
    ],
  },
  {
    slug: 'cherkasy', name: 'Черкаси', inCity: 'у Черкасах', hub: '/ukr/cherkasy',
    clinics: [
      {
        key: 'onclinic-cherkasy', name: 'ОН Клінік',
        branches: [{ address: 'вул. Чехова, 43', clinicSlug: 'onclinic-cherkasy', clinicId: '53b999c9-85aa-4d7e-9580-40705c55b7aa', branchId: 'ec52e71c-bbc3-4308-8577-246fcdc5643d', ...RAMP }],
      },
    ],
  },
];

/** Ознаки доступності адреси за реєстром. */
export function branchFeatures(b: ScreeningBranch): string[] {
  return [b.homeVisit && 'Є виїзд додому', b.ramp && 'Пандус', b.lift && 'Ліфт', b.groundFloor && 'Прийом на першому поверсі'].filter((x): x is string => Boolean(x));
}

export const SCREENING_SOURCES: { text: string; url?: string }[] = [
  { text: "Скринінг здоров'я 40+, сайт програми МОЗ: умови, відповіді на запитання, реєстр закладів (21.12.2026).", url: REGISTRY_URL },
  { text: 'Кабінет Міністрів України, повідомлення від 20.11.2026: строки подання заявок і використання коштів у 2026 році, нова заявка у 2027 році.', url: 'https://www.kmu.gov.ua/news/skryninh-zdorovia-40-podaite-zaiavku-na-koshty-do-15-hrudnia-a-proidit-ta-oplatit-obstezhennia-do-19-hrudnia-vkliuchno' },
  { text: "МОЗ України, повідомлення про старт програми «Скринінг здоров'я 40+».", url: 'https://moz.gov.ua/uk/news/ne-propustit-vazhlive-startuvala-nacionalna-programa-skrining-zdorov-ya-40-sho-varto-znati' },
  { text: "Кабінет Міністрів України, повідомлення про затвердження порядку програми (постанова № 1652 від 10.12.2025).", url: 'https://www.kmu.gov.ua/news/skryninh-zdorovia-40-zatverdzheno-poriadok-provedennia-rishennia-uriadu' },
  { text: 'Медплатформа: склад скринінгу, анкети, правила використання рахунку, дії після результатів.', url: 'https://medplatforma.com.ua/article/18912-skryning-zdorovia-patsiientiv-starshe-40-rokiv' },
  { text: "Застосунок Дія, розділ «Скринінг здоров'я», екран «Питання та відповіді» (24.10.2026)." },
];
