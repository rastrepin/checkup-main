import InfoPage, { infoMetadata } from '@/components/info/InfoPage';

// Перенесено з Tilda дослівно (21.12.2026): content/info/podarunok-uzhgorod.md
export const metadata = infoMetadata('podarunok-uzhgorod');

export default function Page() {
  return <InfoPage slug="podarunok-uzhgorod" tone="dark" crumbs={[{ name: 'Чекап в Ужгороді', href: '/ukr/uzhgorod' }]} />;
}
