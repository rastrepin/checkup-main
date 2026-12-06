// Хаб діагнозу «Міома матки» (агрегатор, тип 1).
// Тексти – дослівно з aggregator/hub-mioma-matky.md v0.2 (KB оркестратора, 05.12.2026).
// Файл без серверних залежностей: його імпортують і сторінка, і маршрут заявок.

import type { HubOfferSource } from '@/lib/hub/offers';
import { BOOKING_NOTES as PROLAPS_BOOKING_NOTES, DOCTOR_CONTENT as PROLAPS_DOCTOR_CONTENT } from '@/lib/hub/prolaps-content';

export const HUB_PATH = '/ukr/mioma-matky';
export const HUB_URL = `https://check-up.in.ua${HUB_PATH}`;
export const OFFERS_ANCHOR = 'obrati-likaria';
export const HUB_SOURCE_CTA = 'aggregator_hub_mioma';

export const METHODS = [
  { key: 'lap_myomectomy', short: 'Лапароскопічна міомектомія' },
  { key: 'hys_myomectomy', short: 'Гістероскопічна міомектомія' },
  { key: 'lap_hysterectomy', short: 'Лапароскопічна гістеректомія' },
];

/**
 * Пропозиції (MD 7.1–7.2): послуга клініки → метод. Лікарі, адреса, сайт – з реєстру.
 * РОКЛ (laparoskopichna-miomektomia, ПМГ) – не в релізі: немає кадрів фото, Telegram-чату і дати ПМГ.
 */
export const OFFER_SOURCES: HubOfferSource[] = [
  { method: 'lap_myomectomy', clinicSlug: 'bondaruk', serviceSlug: 'laparoskopichna-miomektomiia', linkLabel: 'Лапароскопічна міомектомія: пояснює лікар Володимир Бондарук' },
  { method: 'hys_myomectomy', clinicSlug: 'bondaruk', serviceSlug: 'histeroskopichna-miomektomiia', linkLabel: 'Гістероскопічна міомектомія (гістерорезекція): пояснює лікар Володимир Бондарук' },
  { method: 'lap_myomectomy', clinicSlug: 'onclinic-kharkiv', serviceSlug: 'mioma-laparoskopichna-miomektomiia', linkLabel: 'Лапароскопічна міомектомія' },
  { method: 'lap_hysterectomy', clinicSlug: 'onclinic-kharkiv', serviceSlug: 'mioma-laparoskopichna-gisterektomiia', linkLabel: 'Лапароскопічна гістеректомія' },
  { method: 'lap_myomectomy', clinicSlug: 'onclinic-mykolaiv', serviceSlug: 'mioma-laparoskopichna-miomektomiia', linkLabel: 'Лапароскопічна міомектомія' },
  { method: 'lap_hysterectomy', clinicSlug: 'onclinic-mykolaiv', serviceSlug: 'mioma-laparoskopichna-gisterektomiia-bez-prydatkiv', linkLabel: 'Лапароскопічна гістеректомія' },
  { method: 'lap_hysterectomy', clinicSlug: 'onclinic-mykolaiv', serviceSlug: 'mioma-laparoskopichna-gisterektomiia-z-prydatkamy', linkLabel: 'Лапароскопічна гістеректомія' },
];

export const HUB_CLINIC_SLUGS = [...new Set(OFFER_SOURCES.map((s) => s.clinicSlug))];

export const CITY_ORDER = ['kyiv', 'kharkiv', 'mykolaiv'];
export const CITY_LABELS: Record<string, string> = { kyiv: 'Київ', kharkiv: 'Харків', mykolaiv: 'Миколаїв' };

/** Рядки картки поза реєстром – ті самі, що в хабі пролапсу (лікарі ті самі). */
export const DOCTOR_CONTENT = PROLAPS_DOCTOR_CONTENT;
export const BOOKING_NOTES = PROLAPS_BOOKING_NOTES;
export const BOOKING_NOTE_DEFAULT =
  'Перший крок: консультація гінеколога. Після заявки адміністратор клініки зателефонує і підтвердить час прийому.';

/** MD 7.4: екран успіху форми = блок «Коли звернутися терміново». */
export const EMERGENCY_NOTE =
  "Якщо з'явився раптовий сильний біль унизу живота або дуже сильна кровотеча, зверніться до лікаря терміново, не чекаючи дзвінка.";

/** GEO-блоки (MD 7.3): статичний текст, по одному на місто. Дані – реєстр 05.12. */
export const GEO_BLOCKS: { city: string; title: string; text: string }[] = [
  {
    city: 'kyiv',
    title: 'Лікування міоми матки в Києві',
    text: 'У Києві міому матки оперує Володимир Петрович Бондарук у Київському міському центрі репродуктивної та перинатальної медицини, проспект Володимира Івасюка, 16. Володимир Петрович виконує лапароскопічну і гістероскопічну міомектомію.',
  },
  {
    city: 'kharkiv',
    title: 'Лікування міоми матки в Харкові',
    text: 'У Харкові міому матки оперують Ігор Володимирович Афанасьєв і Дмитро Владиславович Стрюков в ОН Клінік Харків Левада, вулиця Молочна, 48. Тут виконують лапароскопічну міомектомію і лапароскопічну гістеректомію.',
  },
  {
    city: 'mykolaiv',
    title: 'Лікування міоми матки в Миколаєві',
    text: 'У Миколаєві міому матки оперує Наталія Миколаївна Лапа в ОН Клінік Миколаїв Аркасівська, вулиця Аркасівська, 8. Тут виконують лапароскопічну міомектомію і лапароскопічну гістеректомію.',
  },
];
