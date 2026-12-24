// Клініки, що отримують заявки лише на пошту (рішення Ігоря 24.12.2026, 1А 2А 3Б): партнер не відповідає в чаті,
// тож швидкої реакції не обіцяємо. Форма називає клініку в згоді, а після заявки показує телефони клініки.
// До відправки форми телефонів немає (2А). Клініки, якої тут немає, форма не змінює.
//
// Ключ – clinics.slug. Адреси пошти тут немає навмисно: одержувач – лише clinics.notify_email у базі
// (LEADS-TRANSPORT-STANDARD). Порядок вмикання: спершу notify_email у базі, потім рядок тут – інакше форма
// скаже «передано клініці», а лист не піде.
// Телефони – з офіційного сайту клініки або з підпису в її листах. Чистий модуль: його читає і клієнт.

import { CONSENT } from '@/lib/i18n/consent';

export interface EmailLeadClinic {
  /** Назва в тексті згоди і подяки: «клініці «…»». */
  name: string;
  /** Номери, як їх бачить людина; для посилання tel: лишаються цифри. */
  phones: string[];
}

export const EMAIL_LEAD_CLINICS: Record<string, EmailLeadClinic> = {
  'status-vinnytsia': { name: 'Статус', phones: ['093 806 03 03', '068 849 21 52', '096 400 03 03', '066 003 29 00'] },
  bomed: { name: 'БоМед', phones: ['098 010 31 03', '096 110 31 03'] },
  mediland: { name: 'Mediland', phones: ['044 355 55 31', '050 496 52 01', '050 184 04 98'] },
  lancet: { name: 'Lancet', phones: ['067 593 03 03', '095 593 03 03'] },
  'impuls-medikal': { name: 'Імпульс Медікал', phones: ['068 495 05 05', '099 495 05 05', '073 495 05 05'] },
  'median-podil': { name: 'Медіан', phones: ['044 207 80 00', '044 207 80 01'] },
  kdd: { name: 'Клініка Доброго Доктора', phones: ['044 331 00 00'] },
  'vv-osokorky': { name: 'Ваш Лікар', phones: ['044 333 37 03', '097 500 19 33', '050 500 19 33', '073 500 19 33'] },
  'pershyi-simeinyi': { name: 'Перший сімейний', phones: ['096 001 01 60', '073 001 01 70'] },
};

export function emailLeadClinic(clinicSlug: string | null | undefined): EmailLeadClinic | null {
  return (clinicSlug && Object.hasOwn(EMAIL_LEAD_CLINICS, clinicSlug) && EMAIL_LEAD_CLINICS[clinicSlug]) || null;
}

/** Затверджений текст згоди, у якому замість «обраній клініці» – назва клініки. */
export function emailLeadConsent(clinic: EmailLeadClinic): string {
  return CONSENT.uk.before.replace('обраній клініці', `клініці «${clinic.name}»`);
}

export function telHref(phone: string): string {
  return `tel:+38${phone.replace(/\D/g, '')}`;
}
