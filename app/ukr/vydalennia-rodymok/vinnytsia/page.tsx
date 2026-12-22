import ServiceCityPage, { serviceCityMetadata } from '@/components/service/ServiceCityPage';

// Формат «хаб послуги + міста» – lib/services/content.ts; тексти – content/services/vydalennia-rodymok/.

export const revalidate = 3600;

export const metadata = serviceCityMetadata('vydalennia-rodymok', 'vinnytsia');

export default function Page() {
  return <ServiceCityPage service="vydalennia-rodymok" city="vinnytsia" />;
}
