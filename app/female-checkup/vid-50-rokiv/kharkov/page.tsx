// Вікова сторінка (жінки, vid-50-rokiv) Харкова, RU-версія (Ігор 22.12 «1а»). Шаблон – app/ukr/female-checkup/vid-50-rokiv/city-page.tsx з lang='ru';
// переклад – content/i18n/age-pages.ru.json (lib/i18n/age-ru.ts).
import CityPage, { cityPageMetadata } from '@/app/ukr/female-checkup/vid-50-rokiv/city-page';

export const revalidate = 3600;

const CITY = 'kharkiv';

export function generateMetadata() {
  return cityPageMetadata(CITY, 'ru');
}

export default function Page() {
  return <CityPage citySlug={CITY} lang="ru" />;
}
