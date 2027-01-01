// Хаб Миколаєва, RU-версія /nikolaev (Ігор 01.01.2027: ru поруч з /ukr/mykolaiv, прецедент /turkey).
// Шаблон – app/ukr/city-page.tsx з lang='ru'; тексти – content/city-template/city.ru.md.
import CityHubPage, { cityHubMetadata } from '../ukr/city-page';

export const revalidate = 3600;

const CITY = 'mykolaiv';

export function generateMetadata() {
  return cityHubMetadata(CITY, 'ru');
}

export default function Page() {
  return <CityHubPage citySlug={CITY} lang="ru" />;
}
