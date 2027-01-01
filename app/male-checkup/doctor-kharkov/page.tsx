import type { Metadata } from 'next';
import ClinicPage, { clinicMetadata, type ClinicPageConfig } from '@/components/clinic/ClinicPage';

// Медичний центр Доктор.Харків: чекапи для чоловіків.
// Лайт українською за старою адресою Tilda (Ігор 01.01.2027, 34Б): без лікарів. Тексти – content/clinics/doctor-kharkov-choloviky.md,
// програми – content/clinics/doctor-kharkov-choloviky.data.json. Ціни Tilda старі й не підтверджені – hidePrices; клініки в базі немає (id null).

export const revalidate = 3600;

const CFG: ClinicPageConfig = {
  slug: 'doctor-kharkov',
  path: '/male-checkup/doctor-kharkov',
  city: 'kharkiv',
  file: 'doctor-kharkov-choloviky',
  id: null,
  name: 'Доктор.Харків',
  hidePrices: true,
  sections: ['programs', 'steps', 'branches'],
  geo: { street: 'вул. Данилевського, 26' },
  links: [
    { href: '/female-checkup/doctor-kharkov', label: 'Check-up для жінок у Доктор.Харків' },
    { href: '/doctor-kharkov', label: 'Клініка Доктор.Харків: спортивні чекапи' },
    { href: '/ukr/kharkiv', label: 'Усі чекапи в Харкові' },
  ],
};

export const metadata: Metadata = clinicMetadata(CFG);

export default function Page() {
  return <ClinicPage cfg={CFG} />;
}
