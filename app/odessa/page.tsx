// Хаб Одеси, RU-версія /odessa (Ігор 01.01.2027: ru поруч з /ukr/odesa, прецедент /turkey).
// Шаблон – app/ukr/city-page.tsx з lang='ru'; тексти – content/city-template/city.ru.md.
import CityHubPage, { cityHubMetadata } from '../ukr/city-page';

export const revalidate = 3600;

const CITY = 'odesa';

export function generateMetadata() {
  return cityHubMetadata(CITY, 'ru');
}

export default function Page() {
  return <CityHubPage citySlug={CITY} lang="ru" />;
}
