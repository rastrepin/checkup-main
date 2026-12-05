// /ukr/turkey/livhospital (uk) – українська версія /turkey/livhospital, хвиля C (TURKEY-MIGRATION.md §1). Розмітка – app/turkey/_clinic-page.tsx.
import TurkeyClinicPage, { turkeyClinicMetadata } from '@/app/turkey/_clinic-page';

export const revalidate = 3600;

export const metadata = turkeyClinicMetadata('livhospital', 'uk');

export default function Page() {
  return <TurkeyClinicPage clinicKey="livhospital" lang="uk" />;
}
