import InfoPage, { infoMetadata } from '@/components/info/InfoPage';

// Перенесено з Tilda дослівно (21.12.2026): content/info/help.ru.md
export const metadata = infoMetadata('help.ru', { uk: '/ukr/help', ru: '/ru/help' });

export default function Page() {
  return <InfoPage slug="help.ru" tone="light" crumbs={[{ name: 'Check-Up Центр', href: '/ukr' }]} />;
}
