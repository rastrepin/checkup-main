import type { Metadata } from 'next';
import DoctorConsultantPage from '@/components/doctor/DoctorConsultantPage';
import { readDoctor } from '@/lib/doctors/content';
import { SITE_URL } from '@/lib/seo/approved-routes';

// Сторінка лікаря Перший сімейний (Львів): Борисовська Мар'яна Степанівна. Крок 1 – картка Tilda без змін фактів (зразок – лікарі R+, Дубровського).
// Дані – content/doctors/borysovska-mariana.md. Заявки – канал клініки pershyi-simeinyi (каналу немає → контрольний чат).

const SLUG = 'borysovska-mariana';
const PHOTO = { src: `/assets/doctors/pages/${SLUG}.webp`, width: 400, height: 400 };
const UPDATED_LABEL = '23.12.2026';
// Напрями для Physician.knowsAbout – з «Пріоритетних напрямків» картки.
const KNOWS_ABOUT = ["гінекологічна патологія: ендометрій, міома, ендометріоз, аномалії статевих органів, пролапс тазових органів", "УЗД гінекологічне, щитоподібної залози, органів черевної порожнини", "УЗД вагітних", "лікування станів, пов'язаних з менопаузою"];
const MEDICAL_SPECIALTY = 'Radiography';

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
  return <DoctorConsultantPage doc={doc} photo={PHOTO} updatedLabel={UPDATED_LABEL} knowsAbout={KNOWS_ABOUT} medicalSpecialty={MEDICAL_SPECIALTY} leadsClinicSlug="pershyi-simeinyi" />;
}
