// Сторінка статі Миколаєва, RU-версія /male-checkup/nikolaev (Ігор 01.01.2027: ru поруч з /ukr/male-checkup/mykolaiv, прецедент /turkey).
// Шаблон – components/city/GenderHubPage.tsx з lang='ru'; тексти – content/city-template/male-checkup.ru.md.
import GenderHubPage, { genderHubMetadataFor } from '@/components/city/GenderHubPage';

export const revalidate = 3600;

const CITY = 'mykolaiv';

export function generateMetadata() {
  return genderHubMetadataFor('male', CITY, 'ru');
}

export default function Page() {
  return <GenderHubPage gender="male" citySlug={CITY} lang="ru" />;
}
