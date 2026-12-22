import type { Metadata } from 'next';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { SITE_URL } from '@/lib/seo/approved-routes';
import { readKmcrpmDoctor } from './content';

// Сторінка закладу КМЦРПМ і перелік лікарів, перенесені з Tilda на тих самих адресах.
// Тексти – content/clinics/kmcrpm.md і kmcrpm-likari.md: фронтметеріал, розділи «## ключ: Заголовок»,
// групи «### Назва», списки «- пункт», абзаци.

export interface PageGroup { title: string; paragraphs: string[]; list: string[] }
export interface PageSection extends PageGroup {
  groups: PageGroup[];
  /** Абзаци після списку розділу. */
  after: string[];
}
export interface KmcrpmPage { front: Record<string, string>; sections: Record<string, PageSection> }

export function readKmcrpmPage(file: 'kmcrpm' | 'kmcrpm-likari'): KmcrpmPage {
  const lines = readFileSync(join(process.cwd(), 'content', 'clinics', `${file}.md`), 'utf8').replace(/\r\n/g, '\n').split('\n');
  const end = lines.indexOf('---', 1);
  const front: Record<string, string> = {};
  for (const line of lines.slice(1, end)) {
    const i = line.indexOf(':');
    if (i > 0) front[line.slice(0, i).trim()] = line.slice(i + 1).trim();
  }
  const sections: Record<string, PageSection> = {};
  let section: PageSection | undefined;
  let group: PageGroup | undefined;
  for (const raw of lines.slice(end + 1)) {
    const line = raw.trim();
    if (!line) continue;
    if (line.startsWith('## ')) {
      const i = line.indexOf(':');
      section = { title: line.slice(i + 1).trim(), paragraphs: [], list: [], after: [], groups: [] };
      sections[line.slice(3, i).trim()] = section;
      group = undefined;
    } else if (section) {
      if (line.startsWith('### ')) {
        group = { title: line.slice(4).trim(), paragraphs: [], list: [] };
        section.groups.push(group);
      } else if (line.startsWith('- ')) (group ?? section).list.push(line.slice(2).trim());
      else if (group) group.paragraphs.push(line);
      else (section.list.length ? section.after : section.paragraphs).push(line);
    }
  }
  return { front, sections };
}

export function kmcrpmPageMetadata({ front }: KmcrpmPage): Metadata {
  const url = `${SITE_URL}${front.path}`;
  return {
    title: { absolute: front.title },
    description: front.description,
    robots: { index: true, follow: true },
    alternates: { canonical: url },
    openGraph: {
      title: front.title,
      description: front.description,
      url,
      locale: 'uk_UA',
      type: 'website',
      images: [{ url: `${SITE_URL}${BUILDING_PHOTO.src}`, width: BUILDING_PHOTO.width, height: BUILDING_PHOTO.height, alt: BUILDING_PHOTO.alt }],
    },
  };
}

export const BUILDING_PHOTO = {
  src: '/assets/clinics/kmcrpm/kmcrpm-budivlia.webp',
  width: 675,
  height: 450,
  alt: 'Будівля КНП "КМЦРПМ" («4-й пологовий») на Оболоні, Київ',
};

/** «12 | кандидатів медичних наук» → ['12', 'кандидатів медичних наук'] */
export function splitPair(row: string): [string, string] {
  const i = row.indexOf('|');
  return [row.slice(0, i).trim(), row.slice(i + 1).trim()];
}

export interface DoctorCard {
  /** Адреса сторінки на цьому домені або повна адреса власного сайту лікаря. */
  path: string;
  name: string;
  specialty: string;
  department?: string;
  experience?: string;
  photo: { src: string; alt: string; width: number; height: number };
  /** Підпис переходу; немає – «Сторінка лікаря». */
  linkLabel?: string;
}

const fromFile = (slug: string): DoctorCard => {
  const { path, h1, specialty, department, experience, photo } = readKmcrpmDoctor(slug);
  return { path, name: h1, specialty, department, experience, photo };
};

// У Бондарука власний сайт (стара картка Tilda – 301 туди, lib/seo/redirects-subdomain.json), тому картка – тут, без .md.
const BONDARUK: DoctorCard = {
  path: 'https://bondaruk.com.ua/',
  linkLabel: 'Сайт лікаря',
  name: 'Бондарук Володимир Петрович',
  specialty: 'Акушер-гінеколог вищої категорії',
  department: 'Відділення ендоскопічної гінекології',
  experience: 'Стаж з 2001 року',
  photo: { src: '/assets/clinics/kmcrpm/bondaruk-volodymyr.webp', alt: 'Бондарук Володимир Петрович', width: 400, height: 400 },
};

/** Групи переліку: кожен лікар – один раз. id – якорі, на які веде блок «Наші лікарі» сторінки закладу. */
export function kmcrpmDoctorGroups(): { id: string; title: string; doctors: DoctorCard[] }[] {
  const group = (id: string, title: string, slugs: string[]) => ({ id, title, doctors: slugs.map(fromFile) });
  const inpatient = group('statsionar', 'Акушери-гінекологи стаціонару', ['vorobei-lyudmila-gnatvna', 'balan-anna-vktorvna', 'tkachuk-roma-romanvna']);
  return [
    group('zhinocha-konsultatsiia', 'Гінекологи жіночої консультації', [
      'koritska-tetyana-anatolvna',
      'stretovich-vktorya-vktorvna',
      'danilova-yulya-mikolavna',
      'korzh-vktorya-petrvna',
      'bulgakova-vra-mikolavna',
      'sharma-natalya-adamvna',
      'onischik-lyudmila-mikolavna',
      'vrik-natalya-oleksandrvna',
      'novohatska-lyudmila-mikolavna',
    ]),
    group('uzd', 'УЗД-фахівці', ['karlova-olena-oleksandrvna', 'radchenko-anna-vgenvna']),
    group('reproduktolohy', 'Репродуктологи', ['gak-rina-oleksvna', 'trigub-oksana-mikolavna']),
    { ...inpatient, doctors: [...inpatient.doctors, BONDARUK] },
    group('inshi', 'Інші спеціалісти', ['lschuk-oksana-mihailvna', 'denisenko-yaroslav-volodimirovich']),
  ];
}
