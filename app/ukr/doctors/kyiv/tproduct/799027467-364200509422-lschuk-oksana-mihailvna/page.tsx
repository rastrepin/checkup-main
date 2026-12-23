import KmcrpmDoctorPage from '@/components/kmcrpm/KmcrpmDoctorPage';
import { kmcrpmDoctorMetadata, readKmcrpmDoctor } from '@/lib/kmcrpm/content';

// Ліщук Оксана Михайлівна, КМЦРПМ. Адреса – та сама, що була на Tilda (картку знаходять у Google за прізвищем).
const doc = readKmcrpmDoctor('lschuk-oksana-mihailvna');

export const metadata = kmcrpmDoctorMetadata(doc);

export default function Page() {
  return <KmcrpmDoctorPage doc={doc} />;
}
