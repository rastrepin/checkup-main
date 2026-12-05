// Хаб /ukr/turkey (uk) – українська версія /turkey, хвиля C (TURKEY-MIGRATION.md §1). Розмітка – app/turkey/_hub-page.tsx.
import TurkeyHubPage, { turkeyHubMetadata } from '@/app/turkey/_hub-page';

export const revalidate = 3600;

export const metadata = turkeyHubMetadata('uk');

export default function Page() {
  return <TurkeyHubPage lang="uk" />;
}
