import type { Metadata } from 'next';
import ClinicPage, { clinicMetadata, type ClinicPageConfig } from '@/components/clinic/ClinicPage';

// Сторінка клініки: «Академія вашого здоров’я», Київ – «лайт» (правило Ігоря 23.12: коротка, лише найважливіше, без лікарів).
// Тексти – content/clinics/avz.md. Програм клініки немає – запис без програми.

export const revalidate = 3600;

const CFG: ClinicPageConfig = {
  slug: 'avz-clinic',
  file: 'avz',
  id: '022d4417-c81c-4712-a1f3-08f0f7912a3d',
  name: 'Академія вашого здоров’я',
  hero: { src: '/assets/clinics/avz/spaska.jpg', w: 600, h: 400, alt: 'Медичний центр «Академія вашого здоров’я», Київ' },
  sections: ['branches', 'steps'],
  links: [
    { href: '/ukr/female-checkup/kiev', label: 'Check-up для жінки в Києві' },
    { href: '/ukr/male-checkup/kiev', label: 'Check-up для чоловіка в Києві' },
  ],
};

export const metadata: Metadata = clinicMetadata(CFG);

export default function Page() {
  return <ClinicPage cfg={CFG} />;
}
