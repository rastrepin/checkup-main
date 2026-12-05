// Хаб /turkey (ru) – TURKEY-MIGRATION.md v0.6, розділ 3. Розмітка і логіка – app/turkey/_hub-page.tsx (спільна з /ukr/turkey).
import TurkeyHubPage, { turkeyHubMetadata } from './_hub-page';

export const revalidate = 3600;

export const metadata = turkeyHubMetadata('ru');

export default function Page() {
  return <TurkeyHubPage lang="ru" />;
}
