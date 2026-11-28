// Медичні рецензенти FAQ хабу міста і сторінок статі (хвиля 1). Однакові для всіх міст хвилі.
// Джерело: CITY-HUB-TEXTS v1.9 §6 (хаб міста), §9.1 (жіночий хаб), §9.2 (чоловічий хаб); SEO-MIGRATION v2.4, блокер 6.
// Дати перегляду: хаб міста – 01.11.2026 (нові відповіді FAQ 1–7, v1.7); жіночий і чоловічий хаби – 31.10.2026;
// письмові згоди 01.11.2026.
// Рядок під FAQ: «Медичні відповіді {verb}: {name}, {specialty}, {org}, {ДД.ММ.РРРР}»; ім'я – посилання на профіль.
// reviewedBy у JSON-LD – лише цей лікар (Physician), лише коли є дата перегляду (reviewedAt).
// Автор сторінки (author) – Ігор Растрепін, окремо (CITY-HUB-TEXTS §5).

export interface HubReviewer {
  name: string;
  /** Дієслово рядка: «переглянула» / «переглянув» – як у CITY-HUB-TEXTS. */
  verb: string;
  specialty: string;
  org: string;
  /** Дата перегляду, ISO. Порожня – рядка і reviewedBy немає. */
  reviewedAt: string;
  /** Профіль лікаря; null – ім'я без посилання, у JSON-LD без url. */
  url: string | null;
  /** schema.org MedicalSpecialty для reviewedBy. */
  schemaSpecialty: string;
}

const BALAN: HubReviewer = {
  name: 'Балан Анна Вікторівна',
  verb: 'переглянула',
  specialty: 'лікар акушер-гінеколог',
  org: 'КНП «КМЦРПМ»',
  reviewedAt: '2026-10-31',
  url: 'https://check-up.in.ua/ukr/kmcrpm/likari/tproduct/909252505-304397117982-balan-anna-vktorvna',
  schemaSpecialty: 'Gynecologic',
};

const BONDARENKO: HubReviewer = {
  name: 'Бондаренко Денис Олегович',
  verb: 'переглянув',
  specialty: 'лікар-уролог, хірург',
  org: 'ОН Клінік Дніпро',
  reviewedAt: '2026-10-31',
  url: 'https://onclinic.check-up.in.ua/dnipro/doctors/bondarenko-denis',
  schemaSpecialty: 'Urologic',
};

// Балан А. В. рецензує FAQ хабу міста і жіночого хабу; дата перегляду в них різна (CITY-HUB-TEXTS v1.9 §6, §9.1).
const BALAN_CITY: HubReviewer = { ...BALAN, reviewedAt: '2026-11-01' };

export const HUB_REVIEWERS: Record<'city' | 'female' | 'male', HubReviewer> = {
  city: BALAN_CITY,
  female: BALAN,
  male: BONDARENKO,
};

/** Рецензенти вікових сторінок – спільні для всіх міст (рішення Ігоря 28.11): жіночі – Балан, чоловічі – Бондаренко, як на хабах статі.
 *  Дата перегляду вікових сторінок – окреме поле reviewedAt, НЕ дата хабу (31.10, 01.11): 28.11.2026 для обох (згода Балан і Бондаренка,
 *  рішення Ігоря). Порожня дата – рядка «переглянула/переглянув» і reviewedBy немає (як на хабах). */
export const AGE_PAGE_REVIEWERS: Record<'female' | 'male', HubReviewer> = {
  female: { ...BALAN, reviewedAt: '2026-11-28' },
  male: { ...BONDARENKO, reviewedAt: '2026-11-28' },
};

/** Рядок вікової сторінки: «{name}, {посада}, {клініка}.» і, лише коли є дата перегляду, « Переглянула ДД.ММ.РРРР.». */
export function ageReviewerText(r: HubReviewer): string {
  const base = `${r.name}, ${r.specialty}, ${r.org}.`;
  if (!r.reviewedAt) return base;
  return `${base} ${r.verb.charAt(0).toUpperCase()}${r.verb.slice(1)} ${dateLabel(r.reviewedAt)}.`;
}

/** reviewedBy і lastReviewed для JSON-LD вікової сторінки – лише коли є дата перегляду. */
export function ageReviewerLd(r: HubReviewer): Record<string, unknown> {
  if (!r.reviewedAt) return {};
  return {
    reviewedBy: {
      '@type': 'Physician',
      name: r.name,
      medicalSpecialty: r.schemaSpecialty,
      ...(r.url ? { url: r.url } : {}),
      worksFor: { '@type': 'MedicalClinic', name: r.org },
    },
    lastReviewed: r.reviewedAt,
  };
}

export const HUB_AUTHOR = { name: 'Ігор Растрепін' } as const;

export const ORGANIZATION_ID = 'https://check-up.in.ua/#organization';

/** 2026-10-31 → 31.10.2026 */
export function dateLabel(iso: string): string {
  const [y, m, d] = iso.split('-');
  return `${d}.${m}.${y}`;
}
