import InfoPage, { infoMetadata } from '@/components/info/InfoPage';

// Перенесено з Tilda дослівно (21.12.2026): content/info/female-basic-gynecology.md
export const metadata = infoMetadata('female-basic-gynecology');

export default function Page() {
  return <InfoPage slug="female-basic-gynecology" tone="dark" crumbs={[{ name: 'Check-Up Центр', href: '/ukr' }]} />;
}
