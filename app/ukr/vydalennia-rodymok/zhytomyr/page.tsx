import MolesCityPage, { molesMetadata } from '../city-page';

// «Видалення родимок + місто»: шаблон ../city-page.tsx, тексти content/moles/zhytomyr.md і common.md.

export const revalidate = 3600;

export const metadata = molesMetadata('zhytomyr');

export default function Page() {
  return <MolesCityPage city="zhytomyr" />;
}
