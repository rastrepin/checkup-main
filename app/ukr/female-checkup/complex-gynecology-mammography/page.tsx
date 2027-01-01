import InfoPage, { infoMetadata } from '@/components/info/InfoPage';

// Перенесено з Tilda дослівно (21.12.2026): content/info/female-complex-gynecology-mammography.md
export const metadata = infoMetadata('female-complex-gynecology-mammography');

export default function Page() {
  return <InfoPage slug="female-complex-gynecology-mammography" tone="dark" crumbs={[{ name: 'Check-Up Центр', href: '/ukr' }]} />;
}
