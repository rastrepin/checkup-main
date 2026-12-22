import KmcrpmDoctorPage from '@/components/kmcrpm/KmcrpmDoctorPage';
import { kmcrpmDoctorMetadata, readKmcrpmDoctor } from '@/lib/kmcrpm/content';

// Стретович Вікторія Вікторівна, КМЦРПМ. Адреса – та сама, що була на Tilda (картку знаходять у Google за прізвищем).
const doc = readKmcrpmDoctor('stretovich-vktorya-vktorvna');

export const metadata = kmcrpmDoctorMetadata(doc);

export default function Page() {
  return <KmcrpmDoctorPage doc={doc} />;
}
