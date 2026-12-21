import TildaHubPage, { tildaHubMetadata } from '@/components/tilda-hub/TildaHubPage';

// Перенос з Tilda, крок 1: тексти дослівно – content/tilda-hubs/materynstvo--planuvannya-vahitnosti--dnipro.json.
const KEY = 'materynstvo--planuvannya-vahitnosti--dnipro';

export const revalidate = 3600;
export const metadata = tildaHubMetadata(KEY);

export default function Page() {
  return <TildaHubPage hubKey={KEY} />;
}
