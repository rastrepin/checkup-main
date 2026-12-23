import type { Metadata } from 'next';
import DoctorConsultantPage from '@/components/doctor/DoctorConsultantPage';
import { readDoctor } from '@/lib/doctors/content';
import { SITE_URL } from '@/lib/seo/approved-routes';

// Сторінка лікаря Impulse Medical (Київ): Якимчук Сергій Петрович. Крок 1 – картка Tilda без змін фактів (правило Ігоря 23.12: типова клініка), зразок – лікарі MED OK.
// Дані – content/doctors/yakymchuk-serhii.md. Заявки – канал клініки impuls-medikal (каналу немає → контрольний чат), не doctors-consult.

const SLUG = 'yakymchuk-serhii';
const PHOTO = { src: `/assets/doctors/pages/${SLUG}.webp`, width: 400, height: 416 };
const UPDATED_LABEL = '23.12.2026';
// Напрями для Physician.knowsAbout – з «Пріоритетних напрямків» картки.
const KNOWS_ABOUT = ["хірургічне лікування м'яких тканин", "лікування проктологічних захворювань", "малоінвазивна хірургія", "УЗД-діагностика"];
const MEDICAL_SPECIALTY = 'Surgical';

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
  return <DoctorConsultantPage doc={doc} photo={PHOTO} updatedLabel={UPDATED_LABEL} knowsAbout={KNOWS_ABOUT} medicalSpecialty={MEDICAL_SPECIALTY} leadsClinicSlug="impuls-medikal" />;
}
