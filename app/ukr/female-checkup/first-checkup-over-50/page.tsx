import InfoPage, { infoMetadata } from '@/components/info/InfoPage';

// Текст Tilda дослівно; міста з готовою сторінкою «від 50» ведуть на неї (Ігор 22.12.2026, 2Б): content/info/female-first-over-50.md
export const metadata = infoMetadata('female-first-over-50');

export default function Page() {
  return <InfoPage slug="female-first-over-50" tone="dark" crumbs={[{ name: 'Check-Up Центр', href: '/ukr' }]} />;
}
