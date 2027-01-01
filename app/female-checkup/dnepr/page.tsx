// Сторінка статі Дніпра, RU-версія /female-checkup/dnepr (Ігор 01.01.2027: ru поруч з /ukr/female-checkup/dnipro, прецедент /turkey).
// Шаблон – components/city/GenderHubPage.tsx з lang='ru'; тексти – content/city-template/female-checkup.ru.md.
import GenderHubPage, { genderHubMetadataFor } from '@/components/city/GenderHubPage';

export const revalidate = 3600;

const CITY = 'dnipro';

export function generateMetadata() {
  return genderHubMetadataFor('female', CITY, 'ru');
}

export default function Page() {
  return <GenderHubPage gender="female" citySlug={CITY} lang="ru" />;
}
