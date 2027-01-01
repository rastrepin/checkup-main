import type { Metadata } from 'next';
import ClinicPage, { clinicMetadata, type ClinicPageConfig } from '@/components/clinic/ClinicPage';

// Медичний центр Rishon, Харків.
// Лайт українською за старою адресою Tilda (Ігор 01.01.2027, 34Б): без лікарів. Тексти – content/clinics/rishon.md,
// програми – content/clinics/rishon.data.json. Ціни в файлі старі, з Tilda (на сайті клініки їх немає) – hidePrices. Клініки в базі немає (id null).

export const revalidate = 3600;

const CFG: ClinicPageConfig = {
  slug: 'klinika-rishon',
  path: '/klinika-rishon',
  city: 'kharkiv',
  file: 'rishon',
  id: null,
  name: 'Медичний центр Rishon',
  hero: { src: '/assets/clinics/rishon/fasad.webp', w: 720, h: 393, alt: 'Клініка Rishon на вул. Піщаній, 11, Харків' },
  hidePrices: true,
  sections: ['about', 'programs', 'steps', 'directions', 'branches'],
  geo: { street: 'вул. Піщана, 11' },
  openingHours: ['Mo-Fr 08:00-18:00', 'Sa 08:30-16:00'],
  links: [
    { href: '/ukr/kharkiv', label: 'Усі чекапи в Харкові' },
  ],
};

export const metadata: Metadata = clinicMetadata(CFG);

export default function Page() {
  return <ClinicPage cfg={CFG} />;
}
