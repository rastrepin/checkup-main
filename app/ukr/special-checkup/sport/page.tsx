import InfoPage, { infoMetadata } from '@/components/info/InfoPage';

// Перенесено з Tilda дослівно (21.12.2026): content/info/special-sport.md
export const metadata = infoMetadata('special-sport', { uk: '/ukr/special-checkup/sport', ru: '/ru/special-checkup/sport' });

export default function Page() {
  return <InfoPage slug="special-sport" tone="dark" crumbs={[{ name: 'Check-Up Центр', href: '/ukr' }]} />;
}
