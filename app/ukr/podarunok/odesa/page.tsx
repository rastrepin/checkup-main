import InfoPage, { infoMetadata } from '@/components/info/InfoPage';

// Перенесено з Tilda дослівно (21.12.2026): content/info/podarunok-odesa.md
export const metadata = infoMetadata('podarunok-odesa');

export default function Page() {
  return <InfoPage slug="podarunok-odesa" tone="dark" crumbs={[{ name: 'Чекап в Одесі', href: '/ukr/odesa' }]} />;
}
