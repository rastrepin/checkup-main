// /turkey/acibadem (ru) – TURKEY-MIGRATION.md v0.6, розділ 3. Розмітка – app/turkey/_clinic-page.tsx (спільна з /ukr/turkey/acibadem).
import TurkeyClinicPage, { turkeyClinicMetadata } from '../_clinic-page';

export const revalidate = 3600;

export const metadata = turkeyClinicMetadata('acibadem', 'ru');

export default function Page() {
  return <TurkeyClinicPage clinicKey="acibadem" lang="ru" />;
}
