// Хаб Києва, RU-версія /kiev (Ігор 19.12: ru паралельно з /ukr/kiev, прецедент /turkey).
// Шаблон – app/ukr/city-page.tsx з lang='ru'; тексти – content/city-template/city.ru.md.
import CityHubPage, { cityHubMetadata } from '../ukr/city-page';

export const revalidate = 3600;

const CITY = 'kiev';

export function generateMetadata() {
  return cityHubMetadata(CITY, 'ru');
}

export default function Page() {
  return <CityHubPage citySlug={CITY} lang="ru" />;
}
