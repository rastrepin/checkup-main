import InfoPage, { infoMetadata } from '@/components/info/InfoPage';
import { CHECKUP_CITIES, ageClinicSlugsFor } from '@/lib/cities/checkup-cities';
import { fetchClinicOffers } from '@/lib/programs/clinic-offer';

// Текст Tilda дослівно; міста з готовою сторінкою «від 50» ведуть на неї (Ігор 22.12.2026, 2Б): content/info/female-first-over-50.md
export const revalidate = 3600;

export const metadata = infoMetadata('female-first-over-50');

/** Мінімальна ціна програм 50+ міста – з тих самих клінік, що на сторінці «від 50» міста. Немає ціни – кнопка без неї. */
async function cityPrices(): Promise<Record<string, number>> {
  const entries = await Promise.all(
    Object.values(CHECKUP_CITIES).map(async (city): Promise<[string, number]> => {
      const all = await Promise.all(ageClinicSlugsFor(city).map((slug) => fetchClinicOffers(['female-checkup-vid-50'], slug)));
      const prices = all.flatMap((d) => d.offers.map((o) => o.program.price_discount)).filter((p): p is number => typeof p === 'number' && p > 0);
      return [`/ukr/female-checkup/vid-50-rokiv/${city.slug}`, prices.length ? Math.min(...prices) : 0];
    }),
  );
  return Object.fromEntries(entries.filter(([, price]) => price > 0));
}

export default async function Page() {
  return (
    <InfoPage slug="female-first-over-50" tone="dark" crumbs={[{ name: 'Check-Up Центр', href: '/ukr' }]} cityPrices={await cityPrices()} />
  );
}
