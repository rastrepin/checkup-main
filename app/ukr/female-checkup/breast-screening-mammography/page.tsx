import InfoPage, { infoMetadata } from '@/components/info/InfoPage';

// Перенесено з Tilda дослівно (21.12.2026): content/info/female-breast-screening-mammography.md
export const metadata = infoMetadata('female-breast-screening-mammography');

export default function Page() {
  return <InfoPage slug="female-breast-screening-mammography" tone="dark" crumbs={[{ name: 'Check-Up Центр', href: '/ukr' }]} />;
}
