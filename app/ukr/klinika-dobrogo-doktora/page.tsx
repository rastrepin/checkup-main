import type { Metadata } from 'next';
import ClinicPage, { clinicMetadata, type ClinicPageConfig } from '@/components/clinic/ClinicPage';

// Сторінка клініки: Клініка Доброго Доктора, Київ, Позняки (типова, з лікарями). Тексти – content/clinics/kdd.md,
// програми і лікарі – content/clinics/kdd.data.json (знімок Tilda; програм клініки в базі немає).

export const revalidate = 3600;

const CFG: ClinicPageConfig = {
  slug: 'klinika-dobrogo-doktora',
  file: 'kdd',
  id: '9f1a3044-535e-45a4-a788-8a71e9ff2b3b',
  name: 'Клініка Доброго Доктора',
  hero: { src: '/assets/clinics/kdd/fasad.jpg', w: 600, h: 400, alt: 'Клініка Доброго Доктора на Позняках, Київ' },
  sections: ['programs', 'doctors', 'steps', 'directions', 'branches'],
  geo: { street: 'вул. Урлівська, 40', lat: 50.41160269, lng: 30.61499397 },
  openingHours: ['Mo-Fr 08:00-18:00', 'Sa 09:00-17:00'],
};

export const metadata: Metadata = clinicMetadata(CFG);

export default function Page() {
  return <ClinicPage cfg={CFG} />;
}
