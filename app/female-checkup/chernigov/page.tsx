// Сторінка статі Чернігова, RU-версія /female-checkup/chernigov (Ігор 23.12: ru поруч з /ukr/female-checkup/chernigiv, прецедент /turkey).
// Шаблон – components/city/GenderHubPage.tsx з lang='ru'; тексти – content/city-template/female-checkup.ru.md.
import GenderHubPage, { genderHubMetadataFor } from '@/components/city/GenderHubPage';

export const revalidate = 3600;

const CITY = 'chernigiv';

export function generateMetadata() {
  return genderHubMetadataFor('female', CITY, 'ru');
}

export default function Page() {
  return <GenderHubPage gender="female" citySlug={CITY} lang="ru" />;
}
