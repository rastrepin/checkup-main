import InfoPage, { infoMetadata } from '@/components/info/InfoPage';

// Перенесено з Tilda дослівно (21.12.2026): content/info/podarunok-kharkiv.md
export const metadata = infoMetadata('podarunok-kharkiv');

export default function Page() {
  return <InfoPage slug="podarunok-kharkiv" tone="dark" crumbs={[{ name: 'Чекап в Харкові', href: '/ukr/kharkiv' }]} />;
}
