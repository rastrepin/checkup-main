import InfoPage, { infoMetadata } from '@/components/info/InfoPage';

// Перенесено з Tilda дослівно (21.12.2026): content/info/podarunok-vinnytsia.md
export const metadata = infoMetadata('podarunok-vinnytsia');

export default function Page() {
  return <InfoPage slug="podarunok-vinnytsia" tone="dark" crumbs={[{ name: 'Чекап у Вінниці', href: '/ukr/vinnytsia' }]} />;
}
