import { fetchHubOffers } from '@/lib/hub/offers';
import type { HubOffer } from '@/lib/hub/prolaps-content';
import {
  BOOKING_NOTES,
  BOOKING_NOTE_DEFAULT,
  CITY_LABELS,
  CITY_ORDER,
  DOCTOR_CONTENT,
  HUB_CLINIC_SLUGS,
  METHODS,
  OFFER_SOURCES,
} from '@/lib/hub/septum-content';

// Пропозиції хабу «Викривлення носової перегородки» з реєстру. Логіка – спільна (lib/hub/offers.ts).
export function fetchSeptumOffers(): Promise<HubOffer[]> {
  return fetchHubOffers({
    logTag: 'hub-septum',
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
