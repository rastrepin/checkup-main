import ServiceHubPage, { serviceHubMetadata } from '@/components/service/ServiceHubPage';

// Формат «хаб послуги + міста» – lib/services/content.ts; тексти – content/services/kolonoskopiya/.

export const revalidate = 3600;

export const metadata = serviceHubMetadata('kolonoskopiya');

export default function Page() {
  return <ServiceHubPage service="kolonoskopiya" />;
}
