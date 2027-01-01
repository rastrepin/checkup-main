import type { Metadata } from 'next';
import DoctorConsultantPage from '@/components/doctor/DoctorConsultantPage';
import { readDoctor } from '@/lib/doctors/content';
import { SITE_URL } from '@/lib/seo/approved-routes';

// Сторінка лікаря Клініка Доброго Доктора (Київ): Тимофєєва Наталія Олегівна. Крок 1 – картка Tilda без змін фактів (правило Ігоря 23.12: типова клініка), зразок – лікарі MED OK.
// Дані – content/doctors/tymofieieva-nataliia.md. Заявки – канал клініки kdd (каналу немає → контрольний чат), не doctors-consult.

const SLUG = 'tymofieieva-nataliia';
const PHOTO = { src: `/assets/doctors/pages/${SLUG}.webp`, width: 280, height: 280 };
const UPDATED_LABEL = '23.12.2026';
// Напрями для Physician.knowsAbout – з «Пріоритетних напрямків» картки.
const KNOWS_ABOUT = ["діагностика та лікування безпліддя, ЗПСШ, порушень менструального циклу, менопаузи", "планування і ведення вагітності, прегравідарна підготовка", "діагностика та лікування (в т.ч. хірургічне) ерозії шийки матки, біопсія", "введення та видалення ВМС, поліпектомія, розтин абсцесів/кіст", "пластика малих статевих губ, видалення кондилом/папілом"];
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
  return <DoctorConsultantPage doc={doc} photo={PHOTO} updatedLabel={UPDATED_LABEL} knowsAbout={KNOWS_ABOUT} medicalSpecialty={MEDICAL_SPECIALTY} leadsClinicSlug="kdd" />;
}
