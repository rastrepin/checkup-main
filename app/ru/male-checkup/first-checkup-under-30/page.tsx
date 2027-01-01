import InfoPage, { infoMetadata } from '@/components/info/InfoPage';

// Перенесено з Tilda дослівно (Ігор 01.01.2027, 279-1 А): content/info/male-first-under-30.ru.md
export const metadata = infoMetadata('male-first-under-30.ru', {
  uk: '/ukr/male-checkup/first-checkup-under-30',
  ru: '/ru/male-checkup/first-checkup-under-30',
});

export default function Page() {
  return <InfoPage slug="male-first-under-30.ru" tone="dark" crumbs={[{ name: 'Check-Up Центр', href: '/ukr' }]} />;
}
