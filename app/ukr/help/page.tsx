import InfoPage, { infoMetadata } from '@/components/info/InfoPage';

// Перенесено з Tilda дослівно (21.12.2026): content/info/help.md
export const metadata = infoMetadata('help', { uk: '/ukr/help', ru: '/ru/help' });

export default function Page() {
  return <InfoPage slug="help" tone="light" crumbs={[{ name: 'Check-Up Центр', href: '/ukr' }]} />;
}
