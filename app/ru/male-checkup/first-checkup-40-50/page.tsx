import InfoPage, { infoMetadata } from '@/components/info/InfoPage';

// Перенесено з Tilda дослівно (Ігор 01.01.2027, 279-1 А): content/info/male-first-40-50.ru.md
export const metadata = infoMetadata('male-first-40-50.ru', {
  uk: '/ukr/male-checkup/first-checkup-40-50',
  ru: '/ru/male-checkup/first-checkup-40-50',
});

export default function Page() {
  return <InfoPage slug="male-first-40-50.ru" tone="dark" crumbs={[{ name: 'Check-Up Центр', href: '/ukr' }]} />;
}
