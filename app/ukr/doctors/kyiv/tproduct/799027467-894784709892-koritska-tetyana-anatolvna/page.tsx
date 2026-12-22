import KmcrpmDoctorPage from '@/components/kmcrpm/KmcrpmDoctorPage';
import { kmcrpmDoctorMetadata, readKmcrpmDoctor } from '@/lib/kmcrpm/content';

// Корицька Тетяна Анатоліївна, КМЦРПМ. Адреса – та сама, що була на Tilda (картку знаходять у Google за прізвищем).
const doc = readKmcrpmDoctor('koritska-tetyana-anatolvna');

export const metadata = kmcrpmDoctorMetadata(doc);

export default function Page() {
  return <KmcrpmDoctorPage doc={doc} />;
}
