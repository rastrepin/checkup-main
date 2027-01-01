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

/**
 * Обов'язкова дата народження – вимога клініки (РОКЛ, Ігор 01.01.2027: без дати лікарня не знаходить
 * пацієнта у звірках). Та сама логіка, що в checkup-platform. Інші клініки поля не бачать.
 */
const BIRTHDATE_REQUIRED_CLINICS = new Set<string>(['rokl']);

export function requiresBirthdate(clinicSlug: string | null | undefined): boolean {
  return !!clinicSlug && BIRTHDATE_REQUIRED_CLINICS.has(clinicSlug);
}

/** Дата з поля type=date (YYYY-MM-DD): рік 1900..поточний, не в майбутньому. */
export function isBirthdateValid(value: string): boolean {
  const m = value.match(/^(\d{4})-(\d{2})-(\d{2})$/);
  if (!m) return false;
  const year = Number(m[1]);
  if (year < 1900) return false;
  // Справжня дата календаря: 2000-02-30 чи 1990-13-45 база не прийме.
  const d = new Date(Date.UTC(year, Number(m[2]) - 1, Number(m[3])));
  if (d.getUTCFullYear() !== year || d.getUTCMonth() !== Number(m[2]) - 1 || d.getUTCDate() !== Number(m[3])) return false;
  return value <= new Date().toISOString().slice(0, 10);
}
