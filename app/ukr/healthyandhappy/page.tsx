import type { Metadata } from 'next';
import ClinicPage, { clinicMetadata, type ClinicPageConfig } from '@/components/clinic/ClinicPage';

// Сторінка клініки: Healthy & Happy, Київ (типова, з лікарями). Тексти – content/clinics/healthy-happy.md,
// лікарі – content/clinics/healthy-happy.data.json, програми – з бази (ті самі, що в каталогах Києва).

export const revalidate = 3600;

const CFG: ClinicPageConfig = {
  slug: 'healthyandhappy',
  file: 'healthy-happy',
  id: 'c1a4ea47-019d-44be-8e38-6b8af4d28532',
  name: 'Healthy & Happy',
  hero: { src: '/assets/clinics/healthy-happy/khol.jpg', w: 600, h: 400, alt: 'Медичний центр Healthy & Happy, хол, Київ' },
  sections: ['about', 'programs', 'doctors', 'steps', 'branches'],
  dbPrograms: true,
};

export const metadata: Metadata = clinicMetadata(CFG);

export default function Page() {
  return <ClinicPage cfg={CFG} />;
}
