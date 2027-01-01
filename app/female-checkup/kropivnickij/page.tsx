// Сторінка статі Кропивницького, RU-версія /female-checkup/kropivnickij (Ігор 23.12: ru поруч з /ukr/female-checkup/kropyvnytskyi, прецедент /turkey).
// Шаблон – components/city/GenderHubPage.tsx з lang='ru'; тексти – content/city-template/female-checkup.ru.md.
import GenderHubPage, { genderHubMetadataFor } from '@/components/city/GenderHubPage';

export const revalidate = 3600;

const CITY = 'kropyvnytskyi';

export function generateMetadata() {
  return genderHubMetadataFor('female', CITY, 'ru');
}

export default function Page() {
  return <GenderHubPage gender="female" citySlug={CITY} lang="ru" />;
}
