// Сторінка статі Києва, RU-версія /male-checkup/kiev (Ігор 19.12: ru паралельно з /ukr/male-checkup/kiev, прецедент /turkey).
// Шаблон – components/city/GenderHubPage.tsx з lang='ru'; тексти – content/city-template/male-checkup.ru.md.
import GenderHubPage, { genderHubMetadataFor } from '@/components/city/GenderHubPage';

export const revalidate = 3600;

const CITY = 'kiev';

export function generateMetadata() {
  return genderHubMetadataFor('male', CITY, 'ru');
}

export default function Page() {
  return <GenderHubPage gender="male" citySlug={CITY} lang="ru" />;
}
