import InfoPage, { infoMetadata } from '@/components/info/InfoPage';

// Перенесено з Tilda дослівно (21.12.2026): content/info/special-complex-cardio.md
export const metadata = infoMetadata('special-complex-cardio');

export default function Page() {
  return <InfoPage slug="special-complex-cardio" tone="dark" crumbs={[{ name: 'Check-Up Центр', href: '/ukr' }]} />;
}
