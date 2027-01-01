import InfoPage, { infoMetadata } from '@/components/info/InfoPage';

// Перенесено з Tilda дослівно (Ігор 01.01.2027, 279-1 А): content/info/male-regular-under-30.ru.md
export const metadata = infoMetadata('male-regular-under-30.ru', {
  uk: '/ukr/male-checkup/regular-checkup-under-30',
  ru: '/ru/male-checkup/regular-checkup-under-30',
});

export default function Page() {
  return <InfoPage slug="male-regular-under-30.ru" tone="dark" crumbs={[{ name: 'Check-Up Центр', href: '/ukr' }]} />;
}
