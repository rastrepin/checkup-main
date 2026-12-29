// Хаб Черкас, RU-версія /cherkassy (Ігор 23.12: ru поруч з /ukr/cherkasy, прецедент /turkey).
// Шаблон – app/ukr/city-page.tsx з lang='ru'; тексти – content/city-template/city.ru.md.
import CityHubPage, { cityHubMetadata } from '../ukr/city-page';

export const revalidate = 3600;

const CITY = 'cherkasy';

export function generateMetadata() {
  return cityHubMetadata(CITY, 'ru');
}

export default function Page() {
  return <CityHubPage citySlug={CITY} lang="ru" />;
}
