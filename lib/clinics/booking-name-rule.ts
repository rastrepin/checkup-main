/**
 * Правило поля імені у формах заявки – конфіг на рівні клініки.
 * Та сама логіка, що в checkup-platform (lib/clinics/booking-name-rule.ts).
 *
 * РОКЛ (22.12, Ігор): лікарня шукає пацієнта лише за повним ПІБ – прізвище, ім'я
 * та по батькові обов'язкові. Інші клініки – як раніше (≥ 2 знаки).
 */
const FULL_NAME_CLINICS = new Set<string>(['rokl']);

export const FULL_NAME_LABEL = "Прізвище, ім'я та по батькові";
export const FULL_NAME_PLACEHOLDER = 'Петренко Олена Іванівна';
export const FULL_NAME_HINT = 'Повністю, як у документах: за ПІБ лікарня знаходить ваш запис.';

export function requiresFullName(clinicSlug: string | null | undefined): boolean {
  return !!clinicSlug && FULL_NAME_CLINICS.has(clinicSlug);
}

/** Повне ПІБ: щонайменше 3 слова, у кожному ≥ 2 літери (дефіс і апостроф дозволені). */
export function isFullName(value: string): boolean {
  const parts = value.trim().split(/\s+/).filter(Boolean);
  if (parts.length < 3) return false;
  return parts.every((p) => p.replace(/[^\p{L}]/gu, '').length >= 2);
}

export function isNameValid(value: string, clinicSlug: string | null | undefined): boolean {
  return requiresFullName(clinicSlug) ? isFullName(value) : value.trim().length >= 2;
}
