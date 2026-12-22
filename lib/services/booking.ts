import type { BookingFlowLabels } from '@/components/city/BookingFlow';

/** Підписи форми запису для послуги: назва послуги йде в коментар заявки («Послуга: …»). */
export function serviceBookingLabels(service: string, clinic: string, cityName: string): Partial<BookingFlowLabels> {
  return {
    noProgramHint: `${service}. ${clinic}, ${cityName}.`,
    successTextNoProgram: "Менеджер зв'яжеться з вами найближчим часом і запише на зручний час.",
    consentAfter: 'для запису до лікаря',
    leadAdditional: 'Послуга: {list}',
  };
}
