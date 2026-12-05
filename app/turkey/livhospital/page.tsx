// /turkey/livhospital (ru) – TURKEY-MIGRATION.md v0.6, розділ 3. Розмітка – app/turkey/_clinic-page.tsx (спільна з /ukr/turkey/livhospital).
import TurkeyClinicPage, { turkeyClinicMetadata } from '../_clinic-page';

export const revalidate = 3600;

export const metadata = turkeyClinicMetadata('livhospital', 'ru');

export default function Page() {
  return <TurkeyClinicPage clinicKey="livhospital" lang="ru" />;
}
