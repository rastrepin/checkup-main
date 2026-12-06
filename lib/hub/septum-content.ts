// Хаб діагнозу «Викривлення носової перегородки» (агрегатор, тип 1).
// Тексти – дослівно з aggregator/hub-vykryvlennia-nosovoi-perehorodky.md v0.2 (KB оркестратора, 06.12.2026).
// Файл без серверних залежностей: його імпортують і сторінка, і маршрут заявок.

import type { HubOfferSource } from '@/lib/hub/offers';
import type { DoctorCardContent } from '@/lib/hub/prolaps-content';

export const HUB_PATH = '/ukr/vykryvlennia-nosovoi-perehorodky';
export const HUB_URL = `https://check-up.in.ua${HUB_PATH}`;
export const OFFERS_ANCHOR = 'obraty-kliniku';
export const HUB_SOURCE_CTA = 'aggregator_hub_septum';

export const METHODS = [{ key: 'septoplasty', short: 'Септопластика' }];

/**
 * Пропозиції (MD 6.1): послуга клініки → метод. Лікарі, адреса, сайт – з реєстру.
 * linkLabel = H1 сторінки методу партнера (checkup-platform dev, 06.12).
 * Symbiotyka: дві послуги (level-1, level-2) з одним page_slug – одне посилання в картці.
 */
export const OFFER_SOURCES: HubOfferSource[] = [
  { method: 'septoplasty', clinicSlug: 'symbiotyka', serviceSlug: 'septoplastyka-level-1', linkLabel: 'Септопластика у Львові' },
  { method: 'septoplasty', clinicSlug: 'symbiotyka', serviceSlug: 'septoplastyka-level-2', linkLabel: 'Септопластика у Львові' },
  { method: 'septoplasty', clinicSlug: 'onclinic-dnipro', serviceSlug: 'septoplastyka', linkLabel: 'Септопластика в Дніпрі' },
  { method: 'septoplasty', clinicSlug: 'onclinic-mykolaiv', serviceSlug: 'septoplastyka', linkLabel: 'Септопластика у Миколаєві' },
];

export const HUB_CLINIC_SLUGS = [...new Set(OFFER_SOURCES.map((s) => s.clinicSlug))];

export const CITY_ORDER = ['lviv', 'dnipro', 'mykolaiv'];
export const CITY_LABELS: Record<string, string> = { lviv: 'Львів', dnipro: 'Дніпро', mykolaiv: 'Миколаїв' };

export const DOCTOR_CONTENT: Record<string, DoctorCardContent> = {};
/** MD 6.1: вік пацієнтів – у картці (services.min_age). */
export const BOOKING_NOTES: Record<string, string> = {
  'onclinic-dnipro':
    'Септопластику тут роблять пацієнтам від 16 років. Перший крок: консультація ЛОР-хірурга. Після заявки адміністратор клініки зателефонує і підтвердить час прийому.',
};
export const BOOKING_NOTE_DEFAULT =
  'Перший крок: консультація ЛОР-хірурга. Після заявки адміністратор клініки зателефонує і підтвердить час прийому.';

/** MD 6.3: екран успіху форми = блок «Коли звернутися терміново». */
export const EMERGENCY_NOTE =
  'Якщо після удару ніс сильно набряк або кровотеча з носа не зупиняється довше ніж 10–15 хвилин, зверніться до лікаря терміново, не чекаючи дзвінка.';

/** GEO-блоки (MD 6.2): статичний текст, по одному на місто. Дані – реєстр 06.12. */
export const GEO_BLOCKS: { city: string; title: string; text: string }[] = [
  {
    city: 'lviv',
    title: 'Септопластика у Львові',
    text: 'У Львові септопластику виконують Наталія Юріївна Лозинська і Олег Григорович Яремчук у медичному центрі «Симбіотика», вулиця Володимира Великого, 2.',
  },
  {
    city: 'dnipro',
    title: 'Септопластика в Дніпрі',
    text: "У Дніпрі септопластику виконують Людмила Едуардівна Захарченко і Дар'я Володимирівна Філіппова в ОН Клінік Дніпро, проспект Дмитра Яворницького, 107а. Операцію роблять пацієнтам від 16 років.",
  },
  {
    city: 'mykolaiv',
    title: 'Септопластика в Миколаєві',
    text: 'У Миколаєві септопластику виконує Олександр Миколайович Дирда в ОН Клінік Миколаїв Аркасівська, вулиця Аркасівська, 8.',
  },
];
