import type { Metadata } from 'next';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { SITE_URL } from '@/lib/seo/approved-routes';
import type { RegistryService } from './registry';

// Лікарі КМЦРПМ, перенесені з Tilda на тих самих адресах (рішення Ігоря 22.12.2026: обережно, картки добре ранжуються).
// Title, description, H1 і тексти – дослівно з карток Tilda. Файли: content/kmcrpm/{slug}.md.
// Формат: --- фронтметеріал (key: value) ---, далі розділи «## Назва», підзаголовки «### Назва», списки «- пункт», абзаци.

const DIR = join(process.cwd(), 'content', 'kmcrpm');

export type KmcrpmBlock = { type: 'h3'; text: string } | { type: 'p'; text: string } | { type: 'ul'; items: string[] };

export interface KmcrpmSection {
  title: string;
  blocks: KmcrpmBlock[];
}

export interface KmcrpmDoctor {
  slug: string;
  /** Адреса сторінки – точно та, що була на Tilda. */
  path: string;
  title: string;
  description: string;
  h1: string;
  specialty: string;
  department?: string;
  experience?: string;
  lead?: string;
  photo: { src: string; alt: string; width: number; height: number };
  /** Які номери реєстратури показує вікно «Записатися». Порожньо (booking: none) – запису немає, лікар відділення (Ігор 22.12.2026). */
  booking: RegistryService[];
  bookingNote?: string;
  price?: { label: string; value: string };
  sections: KmcrpmSection[];
}

const REQUIRED = ['slug', 'path', 'title', 'description', 'h1', 'specialty', 'photo_alt', 'photo_size', 'booking'];

function parseSections(lines: string[]): KmcrpmSection[] {
  const sections: KmcrpmSection[] = [];
  for (const raw of lines) {
    const line = raw.trim();
    if (!line) continue;
    if (line.startsWith('## ')) {
      sections.push({ title: line.slice(3).trim(), blocks: [] });
      continue;
    }
    const blocks = sections[sections.length - 1]?.blocks;
    if (!blocks) continue;
    const last = blocks[blocks.length - 1];
    if (line.startsWith('### ')) blocks.push({ type: 'h3', text: line.slice(4).trim() });
    else if (line.startsWith('- ')) {
      if (last?.type === 'ul') last.items.push(line.slice(2).trim());
      else blocks.push({ type: 'ul', items: [line.slice(2).trim()] });
    } else blocks.push({ type: 'p', text: line });
  }
  return sections;
}

export function readKmcrpmDoctor(slug: string): KmcrpmDoctor {
  const lines = readFileSync(join(DIR, `${slug}.md`), 'utf8').replace(/\r\n/g, '\n').split('\n');
  const end = lines.indexOf('---', 1);
  if (lines[0] !== '---' || end < 0) throw new Error(`[kmcrpm] ${slug}.md: немає фронтметеріалу`);
  const front: Record<string, string> = {};
  for (const line of lines.slice(1, end)) {
    const m = line.match(/^([a-z][a-z0-9_]*):\s*(.*)$/);
    if (m) front[m[1]] = m[2].trim();
  }
  for (const k of REQUIRED) if (!front[k]) throw new Error(`[kmcrpm] ${slug}.md: немає «${k}»`);
  if (front.slug !== slug) throw new Error(`[kmcrpm] ${slug}.md: slug у файлі – «${front.slug}»`);

  const booking = front.booking === 'none' ? [] : front.booking.split(',').map((s) => s.trim());
  for (const b of booking) if (b !== 'consultation' && b !== 'uzd') throw new Error(`[kmcrpm] ${slug}.md: невідомий booking «${b}»`);
  const [width, height] = front.photo_size.split('x').map(Number);
  const [priceLabel, priceValue] = (front.price ?? '').split('|').map((s) => s.trim());

  return {
    slug,
    path: front.path,
    title: front.title,
    description: front.description,
    h1: front.h1,
    specialty: front.specialty,
    department: front.department,
    experience: front.experience,
    lead: front.lead,
    photo: { src: `/assets/doctors/kmcrpm/${slug}.webp`, alt: front.photo_alt, width, height },
    booking: booking as RegistryService[],
    bookingNote: front.booking_note,
    ...(priceValue ? { price: { label: priceLabel, value: priceValue } } : {}),
    sections: parseSections(lines.slice(end + 1)),
  };
}

export function kmcrpmDoctorMetadata(doc: KmcrpmDoctor): Metadata {
  const url = `${SITE_URL}${doc.path}`;
  return {
    title: { absolute: doc.title },
    description: doc.description,
    robots: { index: true, follow: true },
    alternates: { canonical: url },
    openGraph: {
      title: doc.title,
      description: doc.description,
      url,
      type: 'profile',
      images: [{ url: `${SITE_URL}${doc.photo.src}`, width: doc.photo.width, height: doc.photo.height, alt: doc.photo.alt }],
    },
    twitter: { card: 'summary', title: doc.title, description: doc.description },
  };
}
