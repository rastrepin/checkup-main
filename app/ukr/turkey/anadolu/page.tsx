// /ukr/turkey/anadolu (uk) – українська версія /turkey/anadolu, хвиля C (TURKEY-MIGRATION.md §1). Розмітка – app/turkey/_clinic-page.tsx.
import TurkeyClinicPage, { turkeyClinicMetadata } from '@/app/turkey/_clinic-page';

export const revalidate = 3600;

export const metadata = turkeyClinicMetadata('anadolu', 'uk');

export default function Page() {
  return <TurkeyClinicPage clinicKey="anadolu" lang="uk" />;
}
