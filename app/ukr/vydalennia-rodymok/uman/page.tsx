import MolesCityPage, { molesMetadata } from '../city-page';

// «Видалення родимок + місто»: шаблон ../city-page.tsx, тексти content/moles/uman.md і common.md.

export const revalidate = 3600;

export const metadata = molesMetadata('uman');

export default function Page() {
  return <MolesCityPage city="uman" />;
}
