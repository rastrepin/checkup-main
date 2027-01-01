import TildaHubPage, { tildaHubMetadata } from '@/components/tilda-hub/TildaHubPage';

// Перенос з Tilda, крок 1: тексти дослівно – content/tilda-hubs/kolonoskopiya--kharkiv.json.
const KEY = 'kolonoskopiya--kharkiv';

export const revalidate = 3600;
export const metadata = tildaHubMetadata(KEY);

export default function Page() {
  return <TildaHubPage hubKey={KEY} />;
}
