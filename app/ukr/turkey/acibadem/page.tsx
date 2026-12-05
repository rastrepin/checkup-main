// /ukr/turkey/acibadem (uk) – українська версія /turkey/acibadem, хвиля C (TURKEY-MIGRATION.md §1). Розмітка – app/turkey/_clinic-page.tsx.
import TurkeyClinicPage, { turkeyClinicMetadata } from '@/app/turkey/_clinic-page';

export const revalidate = 3600;

export const metadata = turkeyClinicMetadata('acibadem', 'uk');

export default function Page() {
  return <TurkeyClinicPage clinicKey="acibadem" lang="uk" />;
}
