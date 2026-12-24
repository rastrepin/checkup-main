import type { Metadata } from 'next';
import ClinicTypicalPage from '@/components/clinic/ClinicTypicalPage';
import { readClinic, readClinicData } from '@/lib/clinics/content';
import { loadCheckupBranches } from '@/lib/clinics/checkup-branches';
import { SITE_URL } from '@/lib/seo/approved-routes';
import { INDEX_ROBOTS } from '@/lib/seo/robots';

// Сторінка клініки на основному домені: МЦ «Статус», Вінниця (правило Ігоря 23.12.2026: «лайт» – без лікарів).
// Тексти – content/clinics/status.md, дані – content/clinics/status.data.json; збірка – ClinicTypicalPage.
// Програм у базі немає. Заявки – канал клініки status-vinnytsia (пошта, рішення Ігоря 24.12).
// Перемикання = адреса в approved-routes.json; до того – чернетка (?drafts=1 на прев'ю).

export const revalidate = 3600;

const SLUG = 'status';
const URL = `${SITE_URL}/ukr/${SLUG}`;
const CLINIC_ID = 'e9c92a2d-c6f3-48f0-b21a-a03504cf1ff6';
const PHOTO = { src: '/assets/clinics/status/klinika.jpg', w: 740, h: 568, alt: 'Медичний центр Статус, ТЦ Plaza Park, вул. Келецька, 121, Вінниця' };

const content = readClinic(SLUG);
const data = readClinicData(SLUG);

export const metadata: Metadata = {
  title: { absolute: content.front.title },
  description: content.front.description,
  robots: INDEX_ROBOTS,
  alternates: { canonical: URL },
  openGraph: {
    title: content.front.title,
    description: content.front.description,
    url: URL,
    locale: 'uk_UA',
    type: 'website',
    images: [{ url: `${SITE_URL}${PHOTO.src}`, width: PHOTO.w, height: PHOTO.h }],
  },
};

export default async function Page() {
  const bookingBranches = await loadCheckupBranches(CLINIC_ID);

  return (
    <ClinicTypicalPage
      content={content}
      data={data}
      name="Медичний центр «Статус»"
      city={{ slug: 'vinnytsia', name: 'Вінниця', hubLabel: 'Check-up у Вінниці', hubHref: '/ukr/vinnytsia', hasNav: true }}
      eyebrow="Клініка у Вінниці"
      heroPhoto={PHOTO}
      locations={[
        { name: 'Медичний центр «Статус»', street: 'вул. Келецька, 121', hours: ['Mo-Fr 08:30-20:00', 'Sa 09:00-15:00'] },
      ]}
      bookingBranches={bookingBranches}
      clinicId={CLINIC_ID}
      clinicSlug={content.front.clinic_slug}
    />
  );
}
