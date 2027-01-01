import type { Metadata } from 'next';
import ClinicPage, { clinicMetadata, type ClinicPageConfig } from '@/components/clinic/ClinicPage';

// Медичний центр Доктор.Харків: чекапи для жінок.
// Лайт українською за старою адресою Tilda (Ігор 01.01.2027, 34Б): без лікарів. Тексти – content/clinics/doctor-kharkov-zhinky.md,
// програми – content/clinics/doctor-kharkov-zhinky.data.json. Ціни Tilda старі й не підтверджені – hidePrices; клініки в базі немає (id null).

export const revalidate = 3600;

const CFG: ClinicPageConfig = {
  slug: 'doctor-kharkov',
  path: '/female-checkup/doctor-kharkov',
  city: 'kharkiv',
  file: 'doctor-kharkov-zhinky',
  id: null,
  name: 'Доктор.Харків',
  hidePrices: true,
  sections: ['programs', 'about', 'steps', 'branches'],
  geo: { street: 'вул. Данилевського, 26' },
  links: [
    { href: '/male-checkup/doctor-kharkov', label: 'Check-up для чоловіків у Доктор.Харків' },
    { href: '/doctor-kharkov', label: 'Клініка Доктор.Харків: спортивні чекапи' },
    { href: '/ukr/kharkiv', label: 'Усі чекапи в Харкові' },
  ],
};

export const metadata: Metadata = clinicMetadata(CFG);

export default function Page() {
  return <ClinicPage cfg={CFG} />;
}
