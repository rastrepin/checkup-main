import type { Metadata } from 'next';
import ClinicPage, { clinicMetadata, type ClinicPageConfig } from '@/components/clinic/ClinicPage';

// Сторінка клініки: LITA, репродуктивна медицина, Київ, Осокорки (типова, з лікарями). Тексти – content/clinics/lita.md,
// програми і лікарі – content/clinics/lita.data.json (знімок Tilda; програм клініки в базі немає).

export const revalidate = 3600;

const CFG: ClinicPageConfig = {
  slug: 'reproduktyvna-klinika-lita',
  file: 'lita',
  id: 'd9d3c1c4-565f-48ea-bcf7-17daff4c4c39',
  name: 'LITA',
  hero: { src: '/assets/clinics/lita/fasad.jpg', w: 600, h: 400, alt: 'Клініка репродуктивної медицини LITA, Дніпровська набережна, 28, Київ' },
  sections: ['programs', 'doctors', 'steps', 'directions', 'infertility', 'branches'],
  geo: { street: 'Дніпровська набережна, 28', lat: 50.39291204, lng: 30.61624924 },
  openingHours: ['Mo-Fr 08:00-17:00', 'Sa 09:00-14:00'],
};

export const metadata: Metadata = clinicMetadata(CFG);

export default function Page() {
  return <ClinicPage cfg={CFG} />;
}
