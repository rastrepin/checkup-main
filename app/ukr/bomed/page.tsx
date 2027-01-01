import type { Metadata } from 'next';
import ClinicTypicalPage from '@/components/clinic/ClinicTypicalPage';
import { readClinic, readClinicData } from '@/lib/clinics/content';
import { loadCheckupBranches } from '@/lib/clinics/checkup-branches';
import { loadDbPrograms } from '@/lib/clinics/db-programs';
import { SITE_URL } from '@/lib/seo/approved-routes';
import { INDEX_ROBOTS } from '@/lib/seo/robots';

// Сторінка клініки на основному домені: БоМед, Хмельницький (правило Ігоря 23.12.2026: типова, як R+).
// Тексти – content/clinics/bomed.md, дані – content/clinics/bomed.data.json; збірка – ClinicTypicalPage.
// Програми – з бази (checkup_programs, 01.01.2027), як на сторінках Першого сімейного і CenterUP.
// Перемикання = адреса в approved-routes.json; до того – чернетка (?drafts=1 на прев'ю).

export const revalidate = 3600;

const SLUG = 'bomed';
const URL = `${SITE_URL}/ukr/${SLUG}`;
const CLINIC_ID = '80fcb56f-17ff-4fe6-962f-408ce1ec1de6';
const PHOTO = { src: '/assets/clinics/bomed/klinika.jpg', w: 574, h: 383, alt: 'Медичний центр БоМед, вул. Зарічанська, 11Е, Хмельницький' };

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
  const [bookingBranches, programs] = await Promise.all([loadCheckupBranches(CLINIC_ID), loadDbPrograms(CLINIC_ID, 'БоМед')]);

  return (
    <ClinicTypicalPage
      content={content}
      data={data}
      name="БоМед"
      city={{ slug: 'khmelnytskyi', name: 'Хмельницький', hubLabel: 'Check-up у Хмельницькому', hubHref: '/ukr/khmelnytskyi', hasNav: true }}
      heroPhoto={PHOTO}
      locations={[
        { name: 'Медичний центр БоМед', street: 'вул. Зарічанська, 11Е', hours: ['Mo-Fr 09:00-19:00', 'Sa 09:00-14:00'] },
      ]}
      programs={programs.map((p) => ({ program: p.booking, item: p.item }))}
      bookingBranches={bookingBranches}
      clinicId={CLINIC_ID}
      clinicSlug={content.front.clinic_slug}
    />
  );
}
