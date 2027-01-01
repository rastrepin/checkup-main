import type { Metadata } from 'next';
import DoctorConsultantPage from '@/components/doctor/DoctorConsultantPage';
import { readDoctor } from '@/lib/doctors/content';
import { SITE_URL } from '@/lib/seo/approved-routes';

// Сторінка лікаря Lviv Medical Center (Львів): Галько Вікторія Степанівна. Крок 1 – картка Tilda без змін фактів (зразок – лікарі R+, Дубровського).
// Дані – content/doctors/halko-viktoriia.md. Заявки – канал клініки lviv-medical-center (каналу немає → контрольний чат).

const SLUG = 'halko-viktoriia';
const PHOTO = { src: `/assets/doctors/pages/${SLUG}.webp`, width: 400, height: 400 };
const UPDATED_LABEL = '23.12.2026';
// Напрями для Physician.knowsAbout – з «Пріоритетних напрямків» картки.
const KNOWS_ABOUT = ["діагностика та консервативне лікування патологій ока (катаракти, глаукоми, запальних захворювань)", "підбір окулярів та контактних лінз", "хірургічне лікування (факоемульсифікація катаракти, лазерна корекція зору)", "сучасні методи діагностики патологій ока (ОКТ, периметрія, біомікроскопія)", "консультування з приводу профілактики порушень зору"];
const MEDICAL_SPECIALTY = 'Optometric';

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
  return <DoctorConsultantPage doc={doc} photo={PHOTO} updatedLabel={UPDATED_LABEL} knowsAbout={KNOWS_ABOUT} medicalSpecialty={MEDICAL_SPECIALTY} leadsClinicSlug="lviv-medical-center" />;
}
