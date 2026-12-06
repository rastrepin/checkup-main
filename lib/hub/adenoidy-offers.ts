import { fetchHubOffers } from '@/lib/hub/offers';
import type { HubOffer } from '@/lib/hub/prolaps-content';
import {
  AGE_NOTES,
  BOOKING_NOTES,
  BOOKING_NOTE_DEFAULT,
  CITY_LABELS,
  CITY_ORDER,
  DOCTOR_CONTENT,
  HUB_CLINIC_SLUGS,
  METHODS,
  OFFER_SOURCES,
} from '@/lib/hub/adenoidy-content';

// Пропозиції хабу «Аденоїди» з реєстру. Логіка – спільна (lib/hub/offers.ts).
// Картка без віку пацієнтів не публікується (AGE_NOTES): основний попит дитячий.
export async function fetchAdenoidyOffers(): Promise<HubOffer[]> {
  const offers = await fetchHubOffers({
    logTag: 'hub-adenoidy',
    clinicSlugs: HUB_CLINIC_SLUGS,
    sources: OFFER_SOURCES,
    methods: METHODS,
    cityLabels: CITY_LABELS,
    cityOrder: CITY_ORDER,
    doctorContent: DOCTOR_CONTENT,
    bookingNotes: BOOKING_NOTES,
    bookingNoteDefault: BOOKING_NOTE_DEFAULT,
  });
  return offers.filter((o) => {
    if (!AGE_NOTES[o.clinicSlug]) console.warn(`[hub-adenoidy] картка ${o.doctorSlug} (${o.clinicSlug}) без віку пацієнтів – не публікується`);
    return Boolean(AGE_NOTES[o.clinicSlug]);
  });
}
