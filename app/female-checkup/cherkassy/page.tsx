// Сторінка статі Черкас, RU-версія /female-checkup/cherkassy (Ігор 23.12: ru поруч з /ukr/female-checkup/cherkasy, прецедент /turkey).
// Шаблон – components/city/GenderHubPage.tsx з lang='ru'; тексти – content/city-template/female-checkup.ru.md.
import GenderHubPage, { genderHubMetadataFor } from '@/components/city/GenderHubPage';

export const revalidate = 3600;

const CITY = 'cherkasy';

export function generateMetadata() {
  return genderHubMetadataFor('female', CITY, 'ru');
}

export default function Page() {
  return <GenderHubPage gender="female" citySlug={CITY} lang="ru" />;
}
