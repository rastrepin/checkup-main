import type { Metadata } from 'next';
import DoctorConsultantPage from '@/components/doctor/DoctorConsultantPage';
import { readDoctor } from '@/lib/doctors/content';
import { SITE_URL } from '@/lib/seo/approved-routes';

// Сторінка лікаря-консультанта: Пінський Леонід Леонідович (етап 1, крок 1 – швидке прев'ю з картки Tilda).
// Специфікація – checkup-platform docs/ux/specs/2026-12-doctor-consultant.md v0.1; дані – content/doctors/pinskyi-leonid.md.
// Буквальна папка, не [slug]: scripts/check-routes.mjs вимагає буквальну папку для кожної адреси з approved-routes.json.
// Нова сторінка лікаря – нова папка з таким самим файлом (інший SLUG, PHOTO, UPDATED_LABEL).
// Перемикання = злиття в main: адреса в approved-routes.json, 301 з карток Tilda (redirects-wave1.json) діє лише тоді.

const SLUG = 'pinskyi-leonid';
// Фото – public/assets/doctors/pages/ (службовий префікс у lib/seo/approved-routes.ts, інакше файл віддавала б Tilda).
const PHOTO = { src: `/assets/doctors/pages/${SLUG}.webp`, width: 400, height: 400 };
// Дата затвердження тексту Ігорем – оновити разом із текстом (специфікація §9, «Оновлено: …»).
const UPDATED_LABEL = '09.12.2026';
// Напрями для розмітки Physician.knowsAbout – з видимих eyebrow і «Досвіду» (SEO-аудит 06.12, п. 4).
const KNOWS_ABOUT = ['гепатологія', 'вірусні гепатити', 'інфекційні хвороби', 'імунологія', 'постковідний синдром', 'автоімунні захворювання печінки'];
// schema.org MedicalSpecialty – значення з переліку.
const MEDICAL_SPECIALTY = 'Hepatologic';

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
  return <DoctorConsultantPage doc={doc} photo={PHOTO} updatedLabel={UPDATED_LABEL} knowsAbout={KNOWS_ABOUT} medicalSpecialty={MEDICAL_SPECIALTY} />;
}
