import type { Metadata } from 'next';
import DoctorConsultantPage from '@/components/doctor/DoctorConsultantPage';
import { readDoctor } from '@/lib/doctors/content';
import { SITE_URL } from '@/lib/seo/approved-routes';
import { doctorHeroPhoto, doctorOgImage, doctorPhotoCaption } from '@/lib/doctors/photos';
import { INDEX_ROBOTS } from '@/lib/seo/robots';

// Російська версія сторінки лікаря: Волянський Андрій Юрійович (рішення Ігоря 12.12.2026).
// Тексти – content/doctors/volianskyi-andrii.ru.md (переклад української v3.0); підписи – lib/doctors/ui.ts (ru).
// Замінює стару картку Tilda в /ru/online/doctors (301 – redirects-wave1.json).
// Специфікація – checkup-platform docs/ux/specs/2026-12-doctor-consultant.md v0.1; дані – content/doctors/volianskyi-andrii.md.
// Буквальна папка, не [slug]: scripts/check-routes.mjs вимагає буквальну папку для кожної адреси з approved-routes.json.
// Нова сторінка лікаря – нова папка з таким самим файлом (інший SLUG, PHOTO, UPDATED_LABEL).
// Перемикання = злиття в main: адреса в approved-routes.json, 301 з карток Tilda (redirects-wave1.json) діє лише тоді.

const SLUG = 'volianskyi-andrii';
// Фото – public/assets/doctors/pages/ (службовий префікс у lib/seo/approved-routes.ts, інакше файл віддавала б Tilda).
// Похідні з вихідника assets-src/doctors/<slug>-master.* (npm run photos:doctors → lib/doctors/photos.json);
// без запису там – старий файл.
const PHOTO = doctorHeroPhoto(SLUG, { src: `/assets/doctors/pages/${SLUG}.webp`, width: 526, height: 716 });
// Дата затвердження тексту Ігорем – оновити разом із текстом (специфікація §9, «Оновлено: …»).
const UPDATED_LABEL = '12.12.2026';
// Напрями для розмітки Physician.knowsAbout – з видимого eyebrow (SEO-аудит 06.12, п. 4).
const KNOWS_ABOUT = ['иммунология', 'аллергология', 'детская иммунология'];

// Окремий канал заявок (clinics.slug): група адміністраторів лікаря бачить лише його пацієнтів,
// а не заявки інших лікарів спільного каналу 'doctors-consult' (Ігор 29.12.2026).
const LEADS_CLINIC_SLUG = 'doctor-volianskyi';

const doc = readDoctor(SLUG, 'ru');
const URL = `${SITE_URL}/ukr/doctors/${SLUG}`;
// Російська версія – /ru/doctors/{slug} (рішення Ігоря 12.12.2026); hreflang uk / ru на обох версіях.
const URL_RU = `${SITE_URL}/ru/doctors/${SLUG}`;

export const metadata: Metadata = {
  title: { absolute: doc.front.title },
  description: doc.front.description,
  robots: INDEX_ROBOTS,
  alternates: { canonical: URL_RU, languages: { uk: URL, ru: URL_RU } },
  openGraph: {
    title: doc.front.title,
    description: doc.front.description,
    url: URL_RU,
    type: 'profile',
    locale: 'ru_UA',
    images: [doctorOgImage(SLUG, PHOTO, SITE_URL, doctorPhotoCaption(doc))],
  },
  twitter: { card: 'summary_large_image', title: doc.front.title, description: doc.front.description },
};

export default function Page() {
  return <DoctorConsultantPage doc={doc} photo={PHOTO} updatedLabel={UPDATED_LABEL} knowsAbout={KNOWS_ABOUT} leadsClinicSlug={LEADS_CLINIC_SLUG} lang="ru" />;
}
