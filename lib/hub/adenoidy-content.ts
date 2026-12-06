// Хаб діагнозу «Аденоїди» (агрегатор, тип 1).
// Тексти – дослівно з aggregator/hub-adenoidy.md v0.2 (KB оркестратора, 06.12.2026).
// Файл без серверних залежностей: його імпортують і сторінка, і маршрут заявок.

import type { HubOfferSource } from '@/lib/hub/offers';
import type { DoctorCardContent } from '@/lib/hub/prolaps-content';

export const HUB_PATH = '/ukr/adenoidy';
export const HUB_URL = `https://check-up.in.ua${HUB_PATH}`;
export const OFFERS_ANCHOR = 'obraty-kliniku';
export const HUB_SOURCE_CTA = 'aggregator_hub_adenoidy';

export const METHODS = [{ key: 'adenoidectomy', short: 'Видалення аденоїдів' }];

/**
 * Пропозиції (MD 6.1): послуга клініки → метод. linkLabel = H1 сторінки методу партнера (checkup-platform dev, 06.12).
 */
export const OFFER_SOURCES: HubOfferSource[] = [
  { method: 'adenoidectomy', clinicSlug: 'symbiotyka', serviceSlug: 'adenoidektomiya', linkLabel: 'Аденоїдектомія у Львові' },
  { method: 'adenoidectomy', clinicSlug: 'onclinic-dnipro', serviceSlug: 'adenotomiia', linkLabel: 'Аденотомія в Дніпрі' },
  { method: 'adenoidectomy', clinicSlug: 'onclinic-mykolaiv', serviceSlug: 'adenotomiia-shaverna', linkLabel: 'Аденотомія у Миколаєві' },
];

export const HUB_CLINIC_SLUGS = [...new Set(OFFER_SOURCES.map((s) => s.clinicSlug))];

export const CITY_ORDER = ['lviv', 'dnipro', 'mykolaiv'];
export const CITY_LABELS: Record<string, string> = { lviv: 'Львів', dnipro: 'Дніпро', mykolaiv: 'Миколаїв' };

export const DOCTOR_CONTENT: Record<string, DoctorCardContent> = {};

/**
 * Вік пацієнтів – обов'язковий у картці (аудит карт, блокер 1; MD 6.1). Клініка без рядка тут
 * у хабі не показується (картка і GEO-блок). ОН Клінік Миколаїв: вік на сайті клініки не вказано,
 * тому рядок «уточнюйте при записі» (рішення Ігоря 06.12, 1А).
 */
export const AGE_NOTES: Record<string, string> = {
  symbiotyka: 'Аденоїди тут видаляють дітям і дорослим.',
  'onclinic-dnipro': 'Аденоїди тут видаляють лише дорослим, від 18 років.',
  'onclinic-mykolaiv': 'Вік пацієнтів уточнюйте при записі.',
};
const NEXT_STEP = 'Перший крок: консультація ЛОР-хірурга. Після заявки адміністратор клініки зателефонує і підтвердить час прийому.';
export const BOOKING_NOTES: Record<string, string> = Object.fromEntries(
  Object.entries(AGE_NOTES).map(([clinic, age]) => [clinic, `${age} ${NEXT_STEP}`]),
);
export const BOOKING_NOTE_DEFAULT = NEXT_STEP;

/** MD 6.3: екран успіху форми = блок «Коли звернутися терміново». */
export const EMERGENCY_NOTE =
  "Якщо дитині важко дихати або синіють губи, викличте швидку допомогу. Якщо болить вухо і висока температура або за вухом з'явився набряк, зверніться до лікаря того ж дня, не чекаючи дзвінка.";

/** GEO-блоки (MD 6.2): статичний текст, по одному на місто. Дані – реєстр 06.12. */
export const GEO_BLOCKS: { city: string; clinicSlug: string; title: string; text: string }[] = [
  {
    city: 'lviv',
    clinicSlug: 'symbiotyka',
    title: 'Видалення аденоїдів у Львові',
    text: 'У Львові аденоїди видаляють Наталія Юріївна Лозинська і Олег Григорович Яремчук у медичному центрі «Симбіотика», вулиця Володимира Великого, 2. Операцію виконують дітям і дорослим.',
  },
  {
    city: 'dnipro',
    clinicSlug: 'onclinic-dnipro',
    title: 'Видалення аденоїдів у Дніпрі',
    text: 'У Дніпрі аденотомію виконує Людмила Едуардівна Захарченко в ОН Клінік Дніпро, проспект Дмитра Яворницького, 107а. Операцію роблять дорослим, від 18 років.',
  },
  {
    city: 'mykolaiv',
    clinicSlug: 'onclinic-mykolaiv',
    title: 'Видалення аденоїдів у Миколаєві',
    text: 'У Миколаєві аденоїди видаляє Олександр Миколайович Дирда в ОН Клінік Миколаїв Аркасівська, вулиця Аркасівська, 8. Тут виконують шейверну аденотомію: аденоїди видаляють тонким інструментом під контролем ендоскопа. Вік пацієнтів уточнюйте при записі.',
  },
];

/** GEO-блоки лише клінік з відомим віком пацієнтів. */
export const GEO_BLOCKS_VISIBLE = GEO_BLOCKS.filter((g) => AGE_NOTES[g.clinicSlug]);
