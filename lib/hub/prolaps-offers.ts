import { fetchHubOffers } from '@/lib/hub/offers';
import {
  BOOKING_NOTES,
  BOOKING_NOTE_DEFAULT,
  CITY_LABELS,
  CITY_ORDER,
  DOCTOR_CONTENT,
  HUB_CLINIC_SLUGS,
  METHODS,
  OFFER_SOURCES,
  type HubOffer,
} from '@/lib/hub/prolaps-content';

// Пропозиції хабу пролапсу з реєстру. Логіка – спільна для хабів (lib/hub/offers.ts).
export function fetchProlapsOffers(): Promise<HubOffer[]> {
  return fetchHubOffers({
    logTag: 'hub-prolaps',
    clinicSlugs: HUB_CLINIC_SLUGS,
    sources: OFFER_SOURCES,
    methods: METHODS,
    cityLabels: CITY_LABELS,
    cityOrder: CITY_ORDER,
    doctorContent: DOCTOR_CONTENT,
    bookingNotes: BOOKING_NOTES,
    bookingNoteDefault: BOOKING_NOTE_DEFAULT,
  });
}
