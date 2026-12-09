// Фото лікаря: похідні з одного вихідника (scripts/doctor-photos.mjs → lib/doctors/photos.json).
// Норма «Фото лікаря» v1.0 §3, SEO-AUDIT п. 9: hero 3:4 зі srcset, schema 1:1 / 4:3 / 16:9, og 16:9.
// Немає запису в photos.json (сторінка ще без вихідника) – сторінка бере своє фото як було.
import manifest from './photos.json';
import type { DoctorContent } from './content';

export interface PhotoFile {
  src: string;
  width: number;
  height: number;
}

export interface DoctorPhotoSet {
  master: string;
  version: string;
  hero: PhotoFile[];
  square: PhotoFile;
  landscape: PhotoFile;
  wide: PhotoFile;
}

/** Фото hero, як його приймає DoctorConsultantPage / DoctorHero. */
export interface HeroPhoto extends PhotoFile {
  srcSet?: string;
}

const SETS = manifest as Record<string, DoctorPhotoSet>;

export function doctorPhotoSet(slug: string): DoctorPhotoSet | null {
  return SETS[slug] ?? null;
}

/** Hero 3:4: src і width/height – найбільша ширина, srcset – усі ширини. Без запису – fallback. */
export function doctorHeroPhoto(slug: string, fallback: PhotoFile): HeroPhoto {
  const set = doctorPhotoSet(slug);
  if (!set?.hero.length) return fallback;
  const largest = set.hero[set.hero.length - 1];
  return { ...largest, srcSet: set.hero.map((f) => `${f.src} ${f.width}w`).join(', ') };
}

/** sizes під макет ui-kit §5.8: mobile – фото до 200px (висота ≤ 267px), з lg – колонка до 380px. */
export const DOCTOR_HERO_SIZES = '(min-width: 1024px) 380px, 200px';

/** «ПІБ – спеціальність» (alt, caption, og:image:alt). Спеціальність – перший напрям з eyebrow або subtitle. */
export function doctorPhotoCaption(doc: DoctorContent): string {
  const specialty = (doc.front.eyebrow ?? doc.front.subtitle)?.split(/[·,]/)[0]?.trim().toLowerCase();
  return specialty ? `${doc.front.h1} – ${specialty}` : doc.front.h1;
}

/** og:image: 16:9 (або найбільший наявний кадр, коли похідних ще немає). */
export function doctorOgImage(slug: string, fallback: PhotoFile, siteUrl: string, alt: string) {
  const f = doctorPhotoSet(slug)?.wide ?? fallback;
  return { url: `${siteUrl}${f.src}`, width: f.width, height: f.height, alt };
}

/** Physician.image: ImageObject 1:1, 4:3, 16:9. Перший (1:1) має @id для ProfilePage.primaryImageOfPage. */
export function doctorImageObjects(slug: string, pageUrl: string, siteUrl: string, caption: string) {
  const set = doctorPhotoSet(slug);
  if (!set) return null;
  const obj = (f: PhotoFile, id?: string) => ({
    '@type': 'ImageObject',
    ...(id ? { '@id': id } : {}),
    contentUrl: `${siteUrl}${f.src}`,
    url: `${siteUrl}${f.src}`,
    width: f.width,
    height: f.height,
    caption,
    creditText: 'check-up.in.ua',
    copyrightNotice: 'check-up.in.ua',
  });
  const primaryId = `${pageUrl}#primaryimage`;
  return { primaryId, images: [obj(set.square, primaryId), obj(set.landscape), obj(set.wide)] };
}

/** Sitemap image:image – hero 3:4 найбільшої ширини. */
export function doctorSitemapImage(slug: string): string | null {
  const hero = doctorPhotoSet(slug)?.hero;
  return hero?.length ? hero[hero.length - 1].src : null;
}
