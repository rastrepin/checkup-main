// Сторінка статі Одеси, RU-версія /female-checkup/odessa (Ігор 01.01.2027: ru поруч з /ukr/female-checkup/odesa, прецедент /turkey).
// Шаблон – components/city/GenderHubPage.tsx з lang='ru'; тексти – content/city-template/female-checkup.ru.md.
import GenderHubPage, { genderHubMetadataFor } from '@/components/city/GenderHubPage';

export const revalidate = 3600;

const CITY = 'odesa';

export function generateMetadata() {
  return genderHubMetadataFor('female', CITY, 'ru');
}

export default function Page() {
  return <GenderHubPage gender="female" citySlug={CITY} lang="ru" />;
}
