import InfoPage, { infoMetadata } from '@/components/info/InfoPage';

// Перенесено з Tilda дослівно (Ігор 01.01.2027, 279-1 А): content/info/female-regular-under-30.ru.md
export const metadata = infoMetadata('female-regular-under-30.ru', {
  uk: '/ukr/female-checkup/regular-checkup-under-30',
  ru: '/ru/female-checkup/regular-checkup-under-30',
});

export default function Page() {
  return <InfoPage slug="female-regular-under-30.ru" tone="dark" crumbs={[{ name: 'Check-Up Центр', href: '/ukr' }]} />;
}
