import type { Metadata } from 'next';
import ClinicPage, { clinicMetadata, type ClinicPageConfig } from '@/components/clinic/ClinicPage';

// Медичний центр Доктор.Харків: сторінка клініки, УЗД-чекапи і чекап при надмірній вазі.
// Лайт українською за старою адресою Tilda (Ігор 01.01.2027, 34Б): без лікарів. Тексти – content/clinics/doctor-kharkov.md,
// програми – content/clinics/doctor-kharkov.data.json. Клініки в базі немає (id null).

export const revalidate = 3600;

const CFG: ClinicPageConfig = {
  slug: 'doctor-kharkov',
  path: '/doctor-kharkov',
  city: 'kharkiv',
  file: 'doctor-kharkov',
  id: null,
  name: 'Доктор.Харків',
  sections: ['programs', 'branches'],
  geo: { street: 'вул. Данилевського, 26' },
  openingHours: ['Mo-Fr 08:30-18:00', 'Sa 08:30-15:00', 'Su 10:00-15:00'],
  links: [
    { href: '/female-checkup/doctor-kharkov', label: 'Check-up для жінок у Доктор.Харків' },
    { href: '/male-checkup/doctor-kharkov', label: 'Check-up для чоловіків у Доктор.Харків' },
    { href: '/ukr/kharkiv', label: 'Усі чекапи в Харкові' },
  ],
};

export const metadata: Metadata = clinicMetadata(CFG);

export default function Page() {
  return <ClinicPage cfg={CFG} />;
}
