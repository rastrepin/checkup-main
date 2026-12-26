import type { Metadata } from 'next';
import ClinicPage, { clinicMetadata, type ClinicPageConfig } from '@/components/clinic/ClinicPage';

// Сторінка клініки: мережа VIVA, Київ – «лайт» (правило Ігоря 23.12: коротка, лише найважливіше, без лікарів).
// Тексти – content/clinics/viva.md. Програм немає – запис без програми.

export const revalidate = 3600;

const CFG: ClinicPageConfig = {
  slug: 'viva-clinic',
  file: 'viva',
  id: '25bd9e33-1cc7-413e-9d3a-dd6b54498c72',
  name: 'Мережа клінік VIVA',
  hero: { src: '/assets/clinics/viva/borshchahivka.jpg', w: 600, h: 400, alt: 'Клініка VIVA, вул. Якуба Коласа, 2-д, Київ' },
  sections: ['branches'],
  links: [
    { href: '/ukr/female-checkup/kiev', label: 'Check-up для жінки в Києві' },
    { href: '/ukr/male-checkup/kiev', label: 'Check-up для чоловіка в Києві' },
  ],
};

export const metadata: Metadata = clinicMetadata(CFG);

export default function Page() {
  return <ClinicPage cfg={CFG} />;
}
