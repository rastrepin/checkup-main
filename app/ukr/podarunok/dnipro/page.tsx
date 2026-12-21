import InfoPage, { infoMetadata } from '@/components/info/InfoPage';

// Перенесено з Tilda дослівно (21.12.2026): content/info/podarunok-dnipro.md
export const metadata = infoMetadata('podarunok-dnipro');

export default function Page() {
  return <InfoPage slug="podarunok-dnipro" tone="dark" crumbs={[{ name: 'Чекап в Дніпрі', href: '/ukr/dnipro' }]} />;
}
