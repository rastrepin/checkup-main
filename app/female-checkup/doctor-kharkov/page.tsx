import type { Metadata } from 'next';
import ClinicPage, { clinicMetadata, type ClinicPageConfig } from '@/components/clinic/ClinicPage';

// Медичний центр Доктор.Харків: чекапи для жінок.
// Лайт українською за старою адресою Tilda (Ігор 01.01.2027, 34Б): без лікарів. Тексти – content/clinics/doctor-kharkov-zhinky.md,
// програми – content/clinics/doctor-kharkov-zhinky.data.json. Клініки в базі немає (id null).

export const revalidate = 3600;

const CFG: ClinicPageConfig = {
  slug: 'doctor-kharkov',
  path: '/female-checkup/doctor-kharkov',
  city: 'kharkiv',
  file: 'doctor-kharkov-zhinky',
  id: null,
  name: 'Доктор.Харків',
  sections: ['programs', 'about', 'steps', 'branches'],
  geo: { street: 'вул. Данилевського, 26' },
  openingHours: ['Mo-Fr 08:30-18:00', 'Sa 08:30-15:00', 'Su 10:00-15:00'],
  links: [
    { href: '/male-checkup/doctor-kharkov', label: 'Check-up для чоловіків у Доктор.Харків' },
    { href: '/doctor-kharkov', label: 'Клініка Доктор.Харків: УЗД-чекапи і чекап при надмірній вазі' },
    { href: '/ukr/kharkiv', label: 'Усі чекапи в Харкові' },
  ],
};

export const metadata: Metadata = clinicMetadata(CFG);

export default function Page() {
  return <ClinicPage cfg={CFG} />;
}
