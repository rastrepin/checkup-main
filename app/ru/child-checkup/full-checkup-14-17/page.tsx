import InfoPage, { infoMetadata } from '@/components/info/InfoPage';

// Перенесено з Tilda дослівно (21.12.2026): content/info/child-full-checkup-14-17.ru.md
export const metadata = infoMetadata('child-full-checkup-14-17.ru', { uk: '/ukr/child-checkup/full-checkup-14-17', ru: '/ru/child-checkup/full-checkup-14-17' });

export default function Page() {
  return <InfoPage slug="child-full-checkup-14-17.ru" tone="dark" crumbs={[{ name: 'Check-Up Центр', href: '/ukr' }]} />;
}
