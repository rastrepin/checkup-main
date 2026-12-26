import type { Metadata } from 'next';
import ClinicPage, { clinicMetadata, type ClinicPageConfig } from '@/components/clinic/ClinicPage';

// Сторінка клініки: Lancet clinic & lab, Печерськ, Київ – «лайт» (правило Ігоря 23.12: коротка, лише найважливіше, без лікарів).
// Тексти – content/clinics/lancet.md. Чекапи і ціни – content/clinics/lancet.data.json (сайт клініки, 23.12.2026).

export const revalidate = 3600;

const CFG: ClinicPageConfig = {
  slug: 'lancet-clinic',
  file: 'lancet',
  id: 'a9d89673-fabb-4e2e-bd1a-0545cd7f0bf8',
  name: 'Клініка Lancet',
  hero: { src: '/assets/clinics/lancet/retseptsiia.jpg', w: 600, h: 400, alt: 'Клініка Lancet, рецепція, вул. Арсенальна, 9/11, Київ' },
  sections: ['about', 'programs', 'steps', 'branches'],
  openingHours: ['Mo-Sa 08:00-20:00'],
  links: [
    { href: '/ukr/female-checkup/kiev', label: 'Check-up для жінки в Києві' },
    { href: '/ukr/male-checkup/kiev', label: 'Check-up для чоловіка в Києві' },
  ],
};

export const metadata: Metadata = clinicMetadata(CFG);

export default function Page() {
  return <ClinicPage cfg={CFG} />;
}
