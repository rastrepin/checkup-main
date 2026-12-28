import type { Metadata } from 'next';
import ClinicPage, { clinicMetadata, type ClinicPageConfig } from '@/components/clinic/ClinicPage';

// Сторінка клініки: ADONIS, Київ – «лайт» (правило Ігоря 23.12: коротка, лише найважливіше, без лікарів).
// Тексти – content/clinics/adonis.md. Клініки немає в базі (id null) – запис без програми, заявка з clinic_slug adonis.

export const revalidate = 3600;

const CFG: ClinicPageConfig = {
  slug: 'adonis',
  file: 'adonis',
  id: null,
  name: 'ADONIS',
  hero: { src: '/assets/clinics/adonis/okipnoi.jpg', w: 1000, h: 667, alt: 'Медичний центр ADONIS, вул. Раїси Окіпної, 8-Б, Київ' },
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
