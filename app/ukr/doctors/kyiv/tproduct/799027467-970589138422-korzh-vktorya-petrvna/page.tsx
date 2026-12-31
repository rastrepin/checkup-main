import KmcrpmDoctorPage from '@/components/kmcrpm/KmcrpmDoctorPage';
import { kmcrpmDoctorMetadata, readKmcrpmDoctor } from '@/lib/kmcrpm/content';

// Корж Вікторія Петрівна, КМЦРПМ. Адреса – та сама, що була на Tilda (картку знаходять у Google за прізвищем).
const doc = readKmcrpmDoctor('korzh-vktorya-petrvna');

export const metadata = kmcrpmDoctorMetadata(doc);

export default function Page() {
  return <KmcrpmDoctorPage doc={doc} />;
}
