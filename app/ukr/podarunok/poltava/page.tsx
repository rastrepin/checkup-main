import InfoPage, { infoMetadata } from '@/components/info/InfoPage';

// Перенесено з Tilda дослівно (21.12.2026): content/info/podarunok-poltava.md
export const metadata = infoMetadata('podarunok-poltava');

export default function Page() {
  return <InfoPage slug="podarunok-poltava" tone="dark" crumbs={[{ name: 'Чекап в Полтаві', href: '/ukr/poltava' }]} />;
}
