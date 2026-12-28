import ServiceHubPage, { serviceHubMetadata } from '@/components/service/ServiceHubPage';

// Формат «хаб послуги + міста» – lib/services/content.ts; тексти – content/services/vydalennia-rodymok/.

export const revalidate = 3600;

export const metadata = serviceHubMetadata('vydalennia-rodymok');

export default function Page() {
  return <ServiceHubPage service="vydalennia-rodymok" />;
}
