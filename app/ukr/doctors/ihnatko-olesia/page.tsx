import type { Metadata } from 'next';
import DoctorConsultantPage from '@/components/doctor/DoctorConsultantPage';
import { readDoctor } from '@/lib/doctors/content';
import { SITE_URL } from '@/lib/seo/approved-routes';

// Сторінка лікаря Кредоклінік (Ужгород): Ігнатко Олеся Іванівна. Крок 1 – картка Tilda без змін фактів, ціна – сайт клініки (Ігор 23.12: 3Б 4А).
// Дані – content/doctors/ihnatko-olesia.md. Заявки – канал клініки credoclinic, не doctors-consult.

const SLUG = 'ihnatko-olesia';
const PHOTO = { src: `/assets/doctors/pages/${SLUG}.webp`, width: 400, height: 400 };
const UPDATED_LABEL = '23.12.2026';
// Напрями для Physician.knowsAbout – з напрямків картки.
const KNOWS_ABOUT = ["алергічний риніт", "бронхіальна астма", "атопічний дерматит", "АСІТ-терапія", "харчові та медикаментозні алергії"];
const MEDICAL_SPECIALTY = 'Pulmonary';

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
  return <DoctorConsultantPage doc={doc} photo={PHOTO} updatedLabel={UPDATED_LABEL} knowsAbout={KNOWS_ABOUT} medicalSpecialty={MEDICAL_SPECIALTY} leadsClinicSlug="credoclinic" />;
}
