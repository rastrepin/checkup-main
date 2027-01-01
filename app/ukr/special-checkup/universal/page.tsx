import InfoPage, { infoMetadata } from '@/components/info/InfoPage';

// Перенесено з Tilda дослівно (21.12.2026): content/info/special-universal.md
export const metadata = infoMetadata('special-universal');

export default function Page() {
  return <InfoPage slug="special-universal" tone="dark" crumbs={[{ name: 'Check-Up Центр', href: '/ukr' }]} />;
}
