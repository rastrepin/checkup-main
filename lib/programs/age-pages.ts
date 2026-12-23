// Реєстр "живих" сторінок Типу 5a (вікові кроки чекапу за статтю, місто Харків).
// Джерело правди для CrossAgeNav на обох статях — редагувати тут, а не в компоненті,
// коли виходить наступна сторінка (завдання Cowork 29.08.2026, розділ 3).
// SPRINT-KHARKIV-v0: додано 30-40 (слаг do-40-rokiv за рішенням спринту).
// SPRINT-KHARKIV-v0, сесія 3: додано чоловічі вікові сторінки (кожна – у коміті своєї сторінки).
//
// ВАЖЛИВО: старі /ukr/{stat}-checkup/{крок}-rokiv/kharkiv роути в App Router уже існують
// як порожні заглушки (H1 + breadcrumb, без контенту Типу 5a) — вони НЕ вважаються
// "живими" сторінками цього реєстру, поки їх не переберуть за новим MD-стандартом.

export type AgeStepGender = 'female' | 'male';

export interface AgeStepPage {
  gender: AgeStepGender;
  ageStepLabel: string; // текст посилання, напр. "40-50 років"
  href: string;
}

export const AGE_STEP_PAGES: AgeStepPage[] = [
  { gender: 'female', ageStepLabel: 'До 30 років', href: '/ukr/female-checkup/do-30-rokiv/kharkiv' },
  { gender: 'female', ageStepLabel: '30-40 років', href: '/ukr/female-checkup/do-40-rokiv/kharkiv' },
  { gender: 'female', ageStepLabel: '40-50 років', href: '/ukr/female-checkup/40-50-rokiv/kharkiv' },
  { gender: 'female', ageStepLabel: 'Після 50', href: '/ukr/female-checkup/vid-50-rokiv/kharkiv' },
  { gender: 'male', ageStepLabel: 'До 30 років', href: '/ukr/male-checkup/do-30-rokiv/kharkiv' },
  { gender: 'male', ageStepLabel: '30-40 років', href: '/ukr/male-checkup/do-40-rokiv/kharkiv' },
  { gender: 'male', ageStepLabel: '40-50 років', href: '/ukr/male-checkup/40-50-rokiv/kharkiv' },
  { gender: 'male', ageStepLabel: 'Після 50', href: '/ukr/male-checkup/vid-50-rokiv/kharkiv' },
];

const LABELS_RU: Record<string, string> = { 'До 30 років': 'До 30 лет', '30-40 років': '30-40 лет', '40-50 років': '40-50 лет', 'Після 50': 'После 50' };

/** Вікові сторінки російською (/{female,male}-checkup/{вік}/{ruSlug}) – для міст з ruAgePages. */
export function ageStepPagesRu(ruSlug: string): AgeStepPage[] {
  return AGE_STEP_PAGES.map((p) => ({
    ...p,
    ageStepLabel: LABELS_RU[p.ageStepLabel] ?? p.ageStepLabel,
    href: p.href.replace(/^\/ukr/, '').replace(/\/kharkiv$/, `/${ruSlug}`),
  }));
}

/** Ті самі вікові кроки для іншого міста: слаг міста замість kharkiv у кінці адреси (конвеєр міграції, 30.10.2026). */
export function ageStepPagesFor(citySlug: string): AgeStepPage[] {
  return AGE_STEP_PAGES.map((p) => ({ ...p, href: p.href.replace(/\/kharkiv$/, `/${citySlug}`) }));
}
