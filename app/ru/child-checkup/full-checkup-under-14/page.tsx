import InfoPage, { infoMetadata } from '@/components/info/InfoPage';

// Перенесено з Tilda дослівно (21.12.2026): content/info/child-full-checkup-under-14.ru.md
export const metadata = infoMetadata('child-full-checkup-under-14.ru', { uk: '/ukr/child-checkup/full-checkup-under-14', ru: '/ru/child-checkup/full-checkup-under-14' });

export default function Page() {
  return <InfoPage slug="child-full-checkup-under-14.ru" tone="dark" crumbs={[{ name: 'Check-Up Центр', href: '/ukr' }]} />;
}
