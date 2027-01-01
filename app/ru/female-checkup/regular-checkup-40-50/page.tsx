import InfoPage, { infoMetadata } from '@/components/info/InfoPage';

// Перенесено з Tilda дослівно (Ігор 01.01.2027, 279-1 А): content/info/female-regular-40-50.ru.md
export const metadata = infoMetadata('female-regular-40-50.ru', {
  uk: '/ukr/female-checkup/regular-checkup-40-50',
  ru: '/ru/female-checkup/regular-checkup-40-50',
});

export default function Page() {
  return <InfoPage slug="female-regular-40-50.ru" tone="dark" crumbs={[{ name: 'Check-Up Центр', href: '/ukr' }]} />;
}
