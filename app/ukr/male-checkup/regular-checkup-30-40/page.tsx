import InfoPage, { infoMetadata } from '@/components/info/InfoPage';

// Перенесено з Tilda дослівно (Ігор 01.01.2027, 279-1 А): content/info/male-regular-30-40.md
export const metadata = infoMetadata('male-regular-30-40', {
  uk: '/ukr/male-checkup/regular-checkup-30-40',
  ru: '/ru/male-checkup/regular-checkup-30-40',
});

export default function Page() {
  return <InfoPage slug="male-regular-30-40" tone="dark" crumbs={[{ name: 'Check-Up Центр', href: '/ukr' }]} />;
}
