// Реєстратура КМЦРПМ (Ігор 22.12.2026): окремий номер на консультації, окремий на УЗД, години 8:00–15:00.
// Єдине місце з номерами: зміна тут змінює всі сторінки лікарів КМЦРПМ.

export type RegistryService = 'consultation' | 'uzd';

export const REGISTRY_HOURS = { from: 8, to: 15, label: '8:00–15:00' };

export const REGISTRY_PHONES: Record<RegistryService, { label: string; display: string; tel: string }> = {
  consultation: { label: 'Консультація', display: '096 096 50 02', tel: '+380960965002' },
  uzd: { label: 'УЗД', display: '095 770 41 11', tel: '+380957704111' },
};

/** Чи зачинена реєстратура за годинами Києва. Дні тижня не враховує: графік вихідних закладом не підтверджено. */
export function isRegistryClosed(now: Date): boolean {
  const hour = Number(new Intl.DateTimeFormat('en-GB', { timeZone: 'Europe/Kyiv', hour: '2-digit', hourCycle: 'h23' }).format(now));
  return hour < REGISTRY_HOURS.from || hour >= REGISTRY_HOURS.to;
}
