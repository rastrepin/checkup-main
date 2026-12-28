import ServiceHubPage, { serviceHubMetadata } from '@/components/service/ServiceHubPage';

// Формат «хаб послуги + міста» – lib/services/content.ts; тексти – content/services/perevirka-rodymok/.

export const revalidate = 3600;

export const metadata = serviceHubMetadata('perevirka-rodymok');

export default function Page() {
  return <ServiceHubPage service="perevirka-rodymok" />;
}
