import type { Metadata } from 'next';
import DoctorConsultantPage from '@/components/doctor/DoctorConsultantPage';
import { readDoctor } from '@/lib/doctors/content';
import { SITE_URL } from '@/lib/seo/approved-routes';

// Сторінка лікаря Mediland (Київ): Бугайцов Сергій Георгійович. Крок 1 – картка Tilda без змін фактів (Ігор 21.12, «23б»), зразок – лікарі MED OK.
// Дані – content/doctors/buhaitsov-serhii.md. Заявки – канал клініки mediland (каналу немає → контрольний чат), не doctors-consult.

const SLUG = 'buhaitsov-serhii';
const PHOTO = { src: `/assets/doctors/pages/${SLUG}.webp`, width: 400, height: 400 };
const UPDATED_LABEL = '21.12.2026';
// Напрями для Physician.knowsAbout – з «Пріоритетних напрямків» картки.
const KNOWS_ABOUT = ["діагностика захворювань молочних залоз (біопсії, УЗД, мамографія)", "лікування раку молочної залози (комбіноване, комплексне, хірургічне)", "терапія доброякісних пухлин молочних залоз (секторальні резекції)", "ведення пацієнтів з маститом, гінекомастією, мастопатією, мастодинією", "призначення хіміо-, гормоно- та таргетної терапії при раку молочної залози", "розробка програм комплексної реабілітації після лікування раку молочної залози"];
const MEDICAL_SPECIALTY = 'Oncologic';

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
  return <DoctorConsultantPage doc={doc} photo={PHOTO} updatedLabel={UPDATED_LABEL} knowsAbout={KNOWS_ABOUT} medicalSpecialty={MEDICAL_SPECIALTY} leadsClinicSlug="mediland" />;
}
