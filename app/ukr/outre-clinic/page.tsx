import type { Metadata } from 'next';
import ClinicPage, { clinicMetadata, type ClinicPageConfig } from '@/components/clinic/ClinicPage';

// Сторінка клініки: OUTRÉ Life Balance Clinic, Київ, Солом'янка (типова, з лікарями). Тексти – content/clinics/outre.md,
// лікарі – content/clinics/outre.data.json. Програм немає – запис на консультацію.

export const revalidate = 3600;

const CFG: ClinicPageConfig = {
  slug: 'outre-clinic',
  file: 'outre',
  id: 'dd8e810d-53f1-4717-b2e7-0622acfa5266',
  name: 'OUTRÉ Life Balance Clinic',
  hero: { src: '/assets/clinics/outre/vkhid.jpg', w: 600, h: 400, alt: 'OUTRÉ Life Balance Clinic, вхід, вул. Кудряшова, 18, Київ' },
  sections: ['about', 'doctors', 'steps', 'branches'],
  geo: { street: 'вул. Кудряшова, 18', lat: 50.43061373, lng: 30.48704603 },
  openingHours: ['Mo-Sa 09:00-21:00'],
};

export const metadata: Metadata = clinicMetadata(CFG);

export default function Page() {
  return <ClinicPage cfg={CFG} />;
}
