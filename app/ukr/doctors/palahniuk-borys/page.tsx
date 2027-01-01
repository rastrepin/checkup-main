import type { Metadata } from 'next';
import DoctorConsultantPage from '@/components/doctor/DoctorConsultantPage';
import { readDoctor } from '@/lib/doctors/content';
import { SITE_URL } from '@/lib/seo/approved-routes';

// Сторінка лікаря БоМед (Хмельницький): Палагнюк Борис Леонідович. Крок 1 – картка Tilda без змін фактів (Ігор 23.12, «типова»), зразок – лікарі MED OK.
// Дані – content/doctors/palahniuk-borys.md. Заявки – канал клініки bomed, не doctors-consult.

const SLUG = 'palahniuk-borys';
const PHOTO = { src: `/assets/doctors/pages/${SLUG}.webp`, width: 400, height: 400 };
const UPDATED_LABEL = '23.12.2026';
// Напрями для Physician.knowsAbout – з «Пріоритетних напрямків» картки.
const KNOWS_ABOUT = ["діагностика та лікування COVID-19, супровід реабілітації після COVID-19", "лікування захворювань органів дихання", "діагностика та лікування порушень роботи шлунково-кишкового тракту", "спостереження та лікування дітей", "консультації щодо здорового способу життя та скринінги на хронічні хвороби"];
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
  return <DoctorConsultantPage doc={doc} photo={PHOTO} updatedLabel={UPDATED_LABEL} knowsAbout={KNOWS_ABOUT} medicalSpecialty={MEDICAL_SPECIALTY} leadsClinicSlug="bomed" />;
}
