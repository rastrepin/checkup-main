import InfoPage, { infoMetadata } from '@/components/info/InfoPage';

// Перенесено з Tilda дослівно (Ігор 01.01.2027, 279-1 А): content/info/female-regular-over-50.ru.md
export const metadata = infoMetadata('female-regular-over-50.ru');

export default function Page() {
  return <InfoPage slug="female-regular-over-50.ru" tone="dark" crumbs={[{ name: 'Check-Up Центр', href: '/ukr' }]} />;
}
