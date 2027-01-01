import InfoPage, { infoMetadata } from '@/components/info/InfoPage';

// Перенесено з Tilda дослівно (21.12.2026): content/info/female-breast-screening-ultrasound.md
export const metadata = infoMetadata('female-breast-screening-ultrasound');

export default function Page() {
  return <InfoPage slug="female-breast-screening-ultrasound" tone="dark" crumbs={[{ name: 'Check-Up Центр', href: '/ukr' }]} />;
}
