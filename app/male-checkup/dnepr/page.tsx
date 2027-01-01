// Сторінка статі Дніпра, RU-версія /male-checkup/dnepr (Ігор 01.01.2027: ru поруч з /ukr/male-checkup/dnipro, прецедент /turkey).
// Шаблон – components/city/GenderHubPage.tsx з lang='ru'; тексти – content/city-template/male-checkup.ru.md.
import GenderHubPage, { genderHubMetadataFor } from '@/components/city/GenderHubPage';

export const revalidate = 3600;

const CITY = 'dnipro';

export function generateMetadata() {
  return genderHubMetadataFor('male', CITY, 'ru');
}

export default function Page() {
  return <GenderHubPage gender="male" citySlug={CITY} lang="ru" />;
}
