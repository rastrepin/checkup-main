import type { Metadata } from 'next';
import DoctorConsultantPage from '@/components/doctor/DoctorConsultantPage';
import { readDoctor } from '@/lib/doctors/content';
import { SITE_URL } from '@/lib/seo/approved-routes';

// Сторінка лікаря MED OK (Вінниця): Бондар Вікторія Олександрівна. Крок 1 – картка Tilda без змін фактів (Ігор 21.12, «23б»), зразок – Пінський.
// Дані – content/doctors/bondar-viktoriia.md. Заявки – канал клініки medok (каналу немає → контрольний чат), не doctors-consult.

const SLUG = 'bondar-viktoriia';
const PHOTO = { src: `/assets/doctors/pages/${SLUG}.webp`, width: 340, height: 340 };
const UPDATED_LABEL = '21.12.2026';
// Напрями для Physician.knowsAbout – з «Рекомендованих звернень» картки.
const KNOWS_ABOUT = ["порушення серцевого ритму та болі в ділянці серця", "підвищений артеріальний тиск", "профілактичне обстеження серцево-судинної системи", "задишка при фізичному навантаженні", "підготовка до планових оперативних втручань"];
const MEDICAL_SPECIALTY = 'PrimaryCare';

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
  return <DoctorConsultantPage doc={doc} photo={PHOTO} updatedLabel={UPDATED_LABEL} knowsAbout={KNOWS_ABOUT} medicalSpecialty={MEDICAL_SPECIALTY} leadsClinicSlug="medok" />;
}
