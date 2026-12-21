import InfoPage, { infoMetadata } from '@/components/info/InfoPage';

// Перенесено з Tilda дослівно (21.12.2026): content/info/special-basic-cardio.md
export const metadata = infoMetadata('special-basic-cardio');

export default function Page() {
  return <InfoPage slug="special-basic-cardio" tone="dark" crumbs={[{ name: 'Check-Up Центр', href: '/ukr' }]} />;
}
