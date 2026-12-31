// Сторінка статі Черкас, RU-версія /male-checkup/cherkassy (Ігор 23.12: ru поруч з /ukr/male-checkup/cherkasy, прецедент /turkey).
// Шаблон – components/city/GenderHubPage.tsx з lang='ru'; тексти – content/city-template/male-checkup.ru.md.
import GenderHubPage, { genderHubMetadataFor } from '@/components/city/GenderHubPage';

export const revalidate = 3600;

const CITY = 'cherkasy';

export function generateMetadata() {
  return genderHubMetadataFor('male', CITY, 'ru');
}

export default function Page() {
  return <GenderHubPage gender="male" citySlug={CITY} lang="ru" />;
}
