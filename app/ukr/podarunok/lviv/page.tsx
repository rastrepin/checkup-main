import InfoPage, { infoMetadata } from '@/components/info/InfoPage';

// Перенесено з Tilda дослівно (21.12.2026): content/info/podarunok-lviv.md
export const metadata = infoMetadata('podarunok-lviv');

export default function Page() {
  return <InfoPage slug="podarunok-lviv" tone="dark" crumbs={[{ name: 'Чекап у Львові', href: '/ukr/lviv' }]} />;
}
