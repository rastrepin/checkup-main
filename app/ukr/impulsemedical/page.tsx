import type { Metadata } from 'next';
import ClinicPage, { clinicMetadata, type ClinicPageConfig } from '@/components/clinic/ClinicPage';

// Сторінка клініки: Impulse Medical, Київ, Позняки (типова, з лікарями). Тексти – content/clinics/impulse.md,
// лікарі – content/clinics/impulse.data.json. Програм чекапів клініка не має – запис на консультацію.

export const revalidate = 3600;

const CFG: ClinicPageConfig = {
  slug: 'impulsemedical',
  file: 'impulse',
  id: 'afc051b4-7ed7-4bb5-9089-e58505a7570d',
  name: 'Impulse Medical',
  hero: { src: '/assets/clinics/impulse/fasad.jpg', w: 600, h: 400, alt: 'Медичний центр Impulse Medical на Позняках, Київ' },
  sections: ['about', 'doctors', 'diagnostics', 'women', 'methods', 'steps', 'branches', 'gallery'],
  geo: { street: 'вул. Срібнокільська, 2-А, корпус Б', lat: 50.39961026, lng: 30.62836562 },
  openingHours: ['Mo-Fr 08:00-19:00', 'Sa 08:00-18:00'],
};

export const metadata: Metadata = clinicMetadata(CFG);

export default function Page() {
  return <ClinicPage cfg={CFG} />;
}
