import type { Metadata } from 'next';
import DoctorConsultantPage from '@/components/doctor/DoctorConsultantPage';
import { readDoctor } from '@/lib/doctors/content';
import { SITE_URL } from '@/lib/seo/approved-routes';

// Сторінка лікаря LITA (Київ): Владикіна Наталія Володимірівна. Розширений профіль (Ігор 24.12) – повна сторінка Tilda у структурі сторінки Волянського.
// Дані – content/doctors/vladykina-nataliia.md. Заявки – канал клініки lita (каналу немає → контрольний чат), не doctors-consult.

const SLUG = 'vladykina-nataliia';
const PHOTO = { src: `/assets/doctors/pages/${SLUG}.webp`, width: 400, height: 400 };
const UPDATED_LABEL = '24.12.2026';
// Напрями для Physician.knowsAbout – з видимих плиток послуг.
const KNOWS_ABOUT = ['лікування безпліддя', 'ЕКО', 'невиношування вагітності', 'медична генетика', 'пренатальна діагностика', 'андрологія та сексологія'];
const MEDICAL_SPECIALTY = 'Obstetric';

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
  return <DoctorConsultantPage doc={doc} photo={PHOTO} updatedLabel={UPDATED_LABEL} knowsAbout={KNOWS_ABOUT} medicalSpecialty={MEDICAL_SPECIALTY} leadsClinicSlug="lita" />;
}
