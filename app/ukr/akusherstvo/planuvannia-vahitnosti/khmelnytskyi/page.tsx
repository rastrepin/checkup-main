import TildaHubPage, { tildaHubMetadata } from '@/components/tilda-hub/TildaHubPage';

// Перенос з Tilda, крок 1: тексти дослівно – content/tilda-hubs/akusherstvo--planuvannia-vahitnosti--khmelnytskyi.json.
const KEY = 'akusherstvo--planuvannia-vahitnosti--khmelnytskyi';

export const revalidate = 3600;
export const metadata = tildaHubMetadata(KEY);

export default function Page() {
  return <TildaHubPage hubKey={KEY} />;
}
