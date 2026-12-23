import type { Metadata } from 'next';
import ClinicTypicalPage from '@/components/clinic/ClinicTypicalPage';
import { readClinic, readClinicData } from '@/lib/clinics/content';
import { loadCheckupBranches } from '@/lib/clinics/checkup-branches';
import { SITE_URL } from '@/lib/seo/approved-routes';
import { INDEX_ROBOTS } from '@/lib/seo/robots';

// Сторінка клініки на основному домені: ПрофіМед, Хмельницький (правило Ігоря 23.12.2026: типова, як R+).
// Тексти – content/clinics/profimed.md, дані – content/clinics/profimed.data.json; збірка – ClinicTypicalPage.
// Програм у базі немає; філії в базі ще не заведені. Хаб Хмельницького на Tilda – до його запуску лише чернетка.
// Перемикання = адреса в approved-routes.json; до того – чернетка (?drafts=1 на прев'ю).

export const revalidate = 3600;

const SLUG = 'profimed';
const URL = `${SITE_URL}/ukr/${SLUG}`;
const CLINIC_ID = '8af6efb9-be5d-57b0-a3d0-0bd6e9b791d7';
const PHOTO = { src: '/assets/clinics/profimed/poliklinika.jpg', w: 600, h: 400, alt: 'Приватна поліклініка ПрофіМед, вул. Володимирська, 66, Хмельницький' };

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
      name="ПрофіМед"
      city={{ slug: 'khmelnytskyi', name: 'Хмельницький', hubLabel: 'Check-up у Хмельницькому', hubHref: '/ukr/khmelnytskyi', hasNav: false }}
      eyebrow="Клініка у Хмельницькому"
      heroPhoto={PHOTO}
      locations={[
        { name: 'Приватна поліклініка «ПрофіМед»', street: 'вул. Володимирська, 66', hours: ['Mo-Fr 08:00-20:00', 'Sa 09:00-15:00', 'Su 09:00-12:00'] },
        { name: 'Сімейна клініка «ПрофіМед»', street: 'вул. Січових Стрільців, 2/3', hours: ['Mo-Fr 08:30-19:00', 'Sa 09:00-13:00'] },
      ]}
      bookingBranches={bookingBranches}
      clinicId={CLINIC_ID}
      clinicSlug={content.front.clinic_slug}
    />
  );
}
