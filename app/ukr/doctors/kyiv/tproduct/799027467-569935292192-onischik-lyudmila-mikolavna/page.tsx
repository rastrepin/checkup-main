import KmcrpmDoctorPage from '@/components/kmcrpm/KmcrpmDoctorPage';
import { kmcrpmDoctorMetadata, readKmcrpmDoctor } from '@/lib/kmcrpm/content';

// Онищик Людмила Миколаївна, КМЦРПМ. Адреса – та сама, що була на Tilda (картку знаходять у Google за прізвищем).
const doc = readKmcrpmDoctor('onischik-lyudmila-mikolavna');

export const metadata = kmcrpmDoctorMetadata(doc);

export default function Page() {
  return <KmcrpmDoctorPage doc={doc} />;
}
