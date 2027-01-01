import type { Metadata } from 'next';
import DoctorConsultantPage from '@/components/doctor/DoctorConsultantPage';
import { readDoctor } from '@/lib/doctors/content';
import { SITE_URL } from '@/lib/seo/approved-routes';

// Сторінка лікаря CenterUP (Львів): Гнатишин Наталія Михайлівна. Крок 1 – картка Tilda без змін фактів (зразок – лікарі R+, Дубровського).
// Дані – content/doctors/hnatyshyn-nataliia.md. Заявки – канал клініки center-up (каналу немає → контрольний чат).

const SLUG = 'hnatyshyn-nataliia';
const PHOTO = { src: `/assets/doctors/pages/${SLUG}.webp`, width: 400, height: 400 };
const UPDATED_LABEL = '23.12.2026';
// Напрями для Physician.knowsAbout – з «Пріоритетних напрямків» картки.
const KNOWS_ABOUT = ["спостереження дітей від народження до року", "консультування з питань грудного вигодовування", "діагностика та лікування педіатричних захворювань", "складання індивідуальних планів вакцинації"];
const MEDICAL_SPECIALTY = 'Pediatric';

const doc = readDoctor(SLUG);
const URL = `${SITE_URL}/ukr/doctors/${SLUG}`;

export const metadata: Metadata = {
  title: { absolute: doc.front.title },
  description: doc.front.description,
  robots: { index: true, follow: true },
  alternates: { canonical: URL },
  openGraph: {
    title: doc.front.title,
    description: doc.front.description,
    url: URL,
    type: 'profile',
    images: [{ url: `${SITE_URL}${PHOTO.src}`, width: PHOTO.width, height: PHOTO.height, alt: doc.front.h1 }],
  },
  twitter: { card: 'summary', title: doc.front.title, description: doc.front.description },
};

export default function Page() {
  return <DoctorConsultantPage doc={doc} photo={PHOTO} updatedLabel={UPDATED_LABEL} knowsAbout={KNOWS_ABOUT} medicalSpecialty={MEDICAL_SPECIALTY} leadsClinicSlug="center-up" />;
}
