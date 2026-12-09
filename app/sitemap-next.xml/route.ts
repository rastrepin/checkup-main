import { APPROVED_ROUTES, SITEMAP_EXCLUDED_ROUTES, SITE_URL } from '@/lib/seo/approved-routes';
import { XML_HEADERS, escapeXml } from '@/lib/seo/xml';
import { doctorSitemapImage } from '@/lib/doctors/photos';

// /sitemap-next.xml – лише погоджені сторінки Next.js (approved-routes.json),
// крім тимчасово закритих noindex (SITEMAP_EXCLUDED_ROUTES).
// Сторінки лікарів – з image:image (hero 3:4 найбільшої ширини, SEO-AUDIT п. 9).
// Порожній перелік – валідний порожній urlset.

export const dynamic = 'force-static';

export function GET() {
  const lastmod = new Date().toISOString();
  const urls = APPROVED_ROUTES.filter((path) => !SITEMAP_EXCLUDED_ROUTES.includes(path)).map((path) => {
    const doctor = path.match(/^\/ukr\/doctors\/([a-z0-9-]+)$/);
    const image = doctor ? doctorSitemapImage(doctor[1]) : null;
    return (
      '  <url>\n' +
      `    <loc>${escapeXml(SITE_URL + path)}</loc>\n` +
      `    <lastmod>${lastmod}</lastmod>\n` +
      (image ? `    <image:image><image:loc>${escapeXml(SITE_URL + image)}</image:loc></image:image>\n` : '') +
      '  </url>'
    );
  });

  const body =
    '<?xml version="1.0" encoding="UTF-8"?>\n' +
    '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:image="http://www.google.com/schemas/sitemap-image/1.1">\n' +
    (urls.length ? urls.join('\n') + '\n' : '') +
    '</urlset>\n';

  return new Response(body, { headers: XML_HEADERS });
}
