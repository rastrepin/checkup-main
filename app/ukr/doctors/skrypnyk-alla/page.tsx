import type { Metadata } from 'next';
import DoctorConsultantPage from '@/components/doctor/DoctorConsultantPage';
import { readDoctor } from '@/lib/doctors/content';
import { SITE_URL } from '@/lib/seo/approved-routes';

// Сторінка лікаря ЦМСД (Полтава): Скрипник Алла Олексіївна. Крок 1 – картка Tilda без змін фактів (Ігор 23.12, «типова»), зразок – лікарі MED OK.
// Дані – content/doctors/skrypnyk-alla.md. Заявки – канал клініки cmsd-poltava, не doctors-consult.

const SLUG = 'skrypnyk-alla';
const PHOTO = { src: `/assets/doctors/pages/${SLUG}.webp`, width: 335, height: 344 };
const UPDATED_LABEL = '23.12.2026';
// Напрями для Physician.knowsAbout – з «Пріоритетних напрямків» картки.
const KNOWS_ABOUT = ["захворювання шлунково-кишкового тракту", "хвороби печінки та жовчного міхура", "функціональні розлади травлення", "запальні захворювання кишечника", "гастроезофагеальна рефлюксна хвороба"];
const MEDICAL_SPECIALTY = 'Gastroenterologic';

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
  return <DoctorConsultantPage doc={doc} photo={PHOTO} updatedLabel={UPDATED_LABEL} knowsAbout={KNOWS_ABOUT} medicalSpecialty={MEDICAL_SPECIALTY} leadsClinicSlug="cmsd-poltava" />;
}
