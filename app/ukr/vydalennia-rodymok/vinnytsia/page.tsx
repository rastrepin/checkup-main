import MolesCityPage, { molesMetadata } from '../city-page';

// «Видалення родимок + місто»: шаблон ../city-page.tsx, тексти content/moles/vinnytsia.md і common.md.

export const revalidate = 3600;

export const metadata = molesMetadata('vinnytsia');

export default function Page() {
  return <MolesCityPage city="vinnytsia" />;
}
