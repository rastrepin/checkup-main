import ServiceHubPage, { serviceHubMetadata } from '@/components/service/ServiceHubPage';

// Формат «хаб послуги + міста» – lib/services/content.ts; тексти – content/services/perevirka-zoru/.

export const revalidate = 3600;

export const metadata = serviceHubMetadata('perevirka-zoru');

export default function Page() {
  return <ServiceHubPage service="perevirka-zoru" />;
}
