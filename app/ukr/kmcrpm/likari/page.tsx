import Header from '@/components/frame/Header';
import Hero from '@/components/frame/Hero';
import Section from '@/components/frame/Section';
import SiteFooter from '@/components/frame/SiteFooter';
import { ClinicQuote, ClinicSectionHeading } from '@/components/clinic/ClinicText';
import { DoctorBookCta } from '@/components/doctor/DoctorBookingFlow';
import KmcrpmDoctorCards from '@/components/kmcrpm/KmcrpmDoctorCards';
import { KmcrpmBookingBanner, KmcrpmBookingLayer } from '@/components/kmcrpm/KmcrpmBooking';
import { kmcrpmDoctorGroups, kmcrpmPageMetadata, readKmcrpmPage } from '@/lib/kmcrpm/pages';
import { SITE_URL } from '@/lib/seo/approved-routes';

// Перелік лікарів КМЦРПМ на адресі сторінки Tilda. Тексти – content/clinics/kmcrpm-likari.md, картки – content/kmcrpm.

const page = readKmcrpmPage('kmcrpm-likari');
const groups = kmcrpmDoctorGroups();
const url = `${SITE_URL}${page.front.path}`;

export const metadata = kmcrpmPageMetadata(page);

const jsonLd = {
  '@context': 'https://schema.org',
  '@graph': [
    {
      '@type': 'CollectionPage',
      '@id': `${url}#webpage`,
      url,
      name: page.front.title,
      description: page.front.description,
      inLanguage: 'uk',
      mainEntity: {
        '@type': 'ItemList',
        itemListElement: groups
          .flatMap((g) => g.doctors)
          .map((d, i) => ({ '@type': 'ListItem', position: i + 1, name: d.name, url: new URL(d.path, SITE_URL).href })),
      },
    },
    {
      '@type': 'BreadcrumbList',
      itemListElement: [
        { '@type': 'ListItem', position: 1, name: 'Check-up в Києві', item: `${SITE_URL}/ukr/kiev` },
        { '@type': 'ListItem', position: 2, name: 'КНП "КМЦРПМ"', item: `${SITE_URL}/ukr/kmcrpm` },
        { '@type': 'ListItem', position: 3, name: 'Лікарі КНП "КМЦРПМ"', item: url },
      ],
    },
  ],
};

export default function Page() {
  const { quote } = page.sections;
  return (
    <>
      <Header city="kiev" tone="light" />
      <main lang="uk" className="text-ink">
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
        <Hero
          tone="light"
          h1Size="clamp(28px, 4vw, 48px)"
          breadcrumbs={
            <nav aria-label="Breadcrumb">
              <a href="/ukr/kiev">Check-up в Києві</a>
              <span className="mx-1.5" aria-hidden="true">›</span>
              <a href="/ukr/kmcrpm">КНП &quot;КМЦРПМ&quot;</a>
              <span className="mx-1.5" aria-hidden="true">›</span>
              <span aria-current="page">Лікарі КНП &quot;КМЦРПМ&quot;</span>
            </nav>
          }
          h1={page.front.h1}
          cta={<DoctorBookCta sourceCta="doctor_hero" label="Записатися" className="w-full lg:w-auto" />}
          reassurance="Реєстратура КМЦРПМ працює з 8:00 до 15:00"
        />
        {groups.map((g, i) => (
          <Section key={g.id} id={g.id} tone={i % 2 === 0 ? 'white' : 'muted'}>
            <ClinicSectionHeading>{g.title}</ClinicSectionHeading>
            <KmcrpmDoctorCards doctors={g.doctors} />
          </Section>
        ))}
        <Section tone="muted" width="read">
          <ClinicQuote text={quote.paragraphs[0]} author={quote.title} />
        </Section>
        <KmcrpmBookingBanner tone="white" />
      </main>
      <SiteFooter city="kiev" stickyPad />
      <KmcrpmBookingLayer />
    </>
  );
}
