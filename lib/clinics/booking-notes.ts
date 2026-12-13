// Умови оплати клініки біля кнопки запису (рішення Ігоря 13.12.2026, текст Ігоря дослівно).
// Ключ – clinics.slug. Показують форма запису (BookingFlow, над кнопкою «Залишити заявку»)
// і рамка програми в каталозі сторінки статі (під кнопкою «Записатися»). Чистий модуль: його читає і клієнт.

export const CLINIC_PAYMENT_NOTES: Record<string, string> = {
  rokl: 'Ваш запис, бронювання часу лікарів для Чекапу проводиться після оплати. Оплатити можна через Приват24. Деталі про оплату вам пояснить адміністратор, який передзвонить вам після отримання заявки з сайту.',
};

export function clinicPaymentNote(clinicSlug: string | null | undefined): string | null {
  return (clinicSlug && CLINIC_PAYMENT_NOTES[clinicSlug]) || null;
}
