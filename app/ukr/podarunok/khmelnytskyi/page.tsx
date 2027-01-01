import InfoPage, { infoMetadata } from '@/components/info/InfoPage';

// Перенесено з Tilda дослівно (21.12.2026): content/info/podarunok-khmelnytskyi.md
export const metadata = infoMetadata('podarunok-khmelnytskyi');

export default function Page() {
  return <InfoPage slug="podarunok-khmelnytskyi" tone="dark" crumbs={[{ name: 'Чекап у Хмельницькому', href: '/ukr/khmelnytskyi' }]} />;
}
