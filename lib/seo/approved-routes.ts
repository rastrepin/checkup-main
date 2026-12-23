import approved from './approved-routes.json';

// Погоджені сторінки Next.js – єдине місце, де вирішується, що бачить
// відвідувач check-up.in.ua з Next.js. Правило Ігоря 07.09.2026:
// усі URL, яких немає в цьому переліку, відкриває Tilda. Сторінка в app/
// без запису тут – чернетка: на домені її не існує, на прев'ю доступна
// лише з cookie next_drafts (див. middleware.ts, ?drafts=1).
//
// Редагувати lib/seo/approved-routes.json (масив шляхів, точний збіг, без
// trailing slash). Prebuild валить білд, якщо для шляху немає page.tsx.
// З переліку будуються /sitemap-next.xml і фільтр /sitemap-tilda.xml.

export const APPROVED_ROUTES: readonly string[] = approved as string[];

// Погоджені сторінки, яких поки немає в /sitemap-next.xml: сторінка вже на домені,
// але закрита noindex до перевірки на проді. Знімати запис разом із noindex.
export const SITEMAP_EXCLUDED_ROUTES: readonly string[] = [
  // Політика закрита в robots.txt (tilda-robots-disallow.ts), як і була на Tilda.
  '/ukr/policy',
];

// Службові адреси, які завжди обслуговує Next.js незалежно від переліку.
export const SYSTEM_ROUTES: readonly string[] = [
  '/robots.txt',
  '/sitemap.xml',
  '/sitemap-next.xml',
  '/sitemap-tilda.xml',
  '/brand/logo-checkup.svg',
  '/brand/logo-checkup-site-dark.svg',
  '/brand/logo-checkup-site-light.svg',
  // Fixel Display (@font-face у globals.css): без цих рядків файли віддавала Tilda (404).
  '/fonts/FixelDisplay-Regular.woff2',
  '/fonts/FixelDisplay-SemiBold.woff2',
  '/fonts/FixelDisplay-Bold.woff2',
];

export const SITE_URL = 'https://check-up.in.ua';

export function normalizePath(pathname: string): string {
  const p = pathname.replace(/\/+$/, '');
  return p === '' ? '/' : p;
}

const approvedSet = new Set(APPROVED_ROUTES.map(normalizePath));
const systemSet = new Set(SYSTEM_ROUTES);

export function isApprovedRoute(pathname: string): boolean {
  return approvedSet.has(normalizePath(pathname));
}

/** Префікси службових файлів Next.js: кадри фото лікарів для карток (scripts/doctor-card-photo.py, ui-kit §6.11), фото hero сторінок лікарів /ukr/doctors/* і лікарів КМЦРПМ, фото сторінки /ukr/about і фото сторінок клінік (/assets/clinics/). */
export const SYSTEM_PREFIXES: readonly string[] = ['/assets/doctors/cards/', '/assets/doctors/pages/', '/assets/doctors/kmcrpm/', '/assets/about/', '/assets/clinics/'];

export function isSystemRoute(pathname: string): boolean {
  return systemSet.has(normalizePath(pathname)) || SYSTEM_PREFIXES.some((p) => pathname.startsWith(p));
}
