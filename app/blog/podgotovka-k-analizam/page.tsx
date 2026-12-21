import InfoPage, { infoMetadata } from '@/components/info/InfoPage';

// Перенесено з Tilda дослівно (21.12.2026): content/info/blog-podgotovka-k-analizam.md
export const metadata = infoMetadata('blog-podgotovka-k-analizam');

export default function Page() {
  return <InfoPage slug="blog-podgotovka-k-analizam" tone="light" crumbs={[{ name: 'Check-Up Центр', href: '/ukr' }]} />;
}
