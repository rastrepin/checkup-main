import InfoPage, { infoMetadata } from '@/components/info/InfoPage';

// Перенесено з Tilda дослівно (Ігор 01.01.2027, 279-1 А): content/info/female-first-30-40.md
export const metadata = infoMetadata('female-first-30-40', {
  uk: '/ukr/female-checkup/first-checkup-30-40',
  ru: '/ru/female-checkup/first-checkup-30-40',
});

export default function Page() {
  return <InfoPage slug="female-first-30-40" tone="dark" crumbs={[{ name: 'Check-Up Центр', href: '/ukr' }]} />;
}
