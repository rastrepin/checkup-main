import type { Metadata } from 'next';
import Header from '@/components/frame/Header';
import Hero from '@/components/frame/Hero';
import Section from '@/components/frame/Section';
import Accordion from '@/components/frame/Accordion';
import GeoBlock from '@/components/frame/GeoBlock';
import CtaBanner from '@/components/frame/CtaBanner';
import SiteFooter from '@/components/frame/SiteFooter';
import { CheckList, InfoCard } from '@/components/frame/TextBlocks';
import { ClinicParagraphs, ClinicSectionHeading } from '@/components/clinic/ClinicText';
import ClinicBranchCard from '@/components/clinic/ClinicBranchCard';
import BookingFlow, { BookCta, type BranchLite } from '@/components/city/BookingFlow';
import StickyMobileCta from '@/components/program-page/StickyMobileCta';
import PriceRows from '@/components/service/PriceRows';
import SourcesAccordion from '@/components/service/SourcesAccordion';
import type { ClinicItem } from '@/lib/clinics/content';
import { serviceBookingLabels } from '@/lib/services/booking';
import { clinicOf, loadServiceClinics, readService, servicePath, serviceRobots, type ServiceBranch } from '@/lib/services/content';
import { HEADER_NAV } from '@/lib/nav/header';
import { isApprovedRoute, SITE_URL } from '@/lib/seo/approved-routes';

// Послуга в місті, де клініка-партнер одна і не має піддомену (SEO-INTENT-MAP §4б; рішення Ігоря 22.12.2026
// «На основному домені»). Клініка погодить піддомен – 301 туди. Формат – lib/services/content.ts.
// Тексти і ціни – content/services/<послуга>/<місто>.md, спільна частина – common.md, назви – hub.md. Філії – з бази.

export function serviceCityMetadata(service: string, city: string): Metadata {
  const { front } = readService(service, city);
  const path = servicePath(service, city);
  return {
    title: { absolute: front.title },
    description: front.description,
    robots: serviceRobots(path),
    alternates: { canonical: `${SITE_URL}${path}` },
    openGraph: { title: front.title, description: front.description, url: `${SITE_URL}${path}`, locale: 'uk_UA', type: 'website' },
  };
}

function hoursLabel(s: ServiceBranch['schedule']): string | undefined {
  const time = (v: string) => v.replace('-', '–');
  const parts = [s?.mon_fri && `Пн–Пт ${time(s.mon_fri)}`, s?.sat && `Сб ${time(s.sat)}`, s?.sun && `Нд ${time(s.sun)}`].filter(Boolean);
  return parts.length ? parts.join(' · ') : undefined;
}

export default async function ServiceCityPage({ service, city }: { service: string; city: string }) {
  const { front, sections: S } = readService(service, city);
  const C = readService(service, 'common').sections;
  const { front: hub } = readService(service, 'hub');
  const clinic = clinicOf(await loadServiceClinics([front.clinic_slug]), front.clinic_slug);
  const hubPath = servicePath(service);
  const url = `${SITE_URL}${servicePath(service, city)}`;
  // Меню міста – лише там, де хаб міста вже випущено на основному домені (чернетка хабу меню не вмикає).
  const navCity = HEADER_NAV[city] && isApprovedRoute(`/ukr/${city}`) ? city : null;

  const priceNote = S.prices.items.find((i) => i.title === 'note');
  const priceGroups = S.prices.items.filter((i) => i !== priceNote);
  const faq: ClinicItem[] = [...S.faq.items, ...C.faq.items];
  const pricesDate = `Ціни з сайту клініки від ${front.price_date}`;
  // Філію у формі обирають лише там, де відомо, що дерматолог приймає в кожній з них.
  const bookingBranches: BranchLite[] = front.branch_choice === 'yes' ? clinic.branches : [];

  const cta = (sourceCta: string) => (
    <BookCta sourceCta={sourceCta} label={hub.offers_cta} className="sm:!w-auto" selectedAdditionalServices={[hub.service]} />
  );

  const jsonLd = {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'MedicalWebPage',
        '@id': url,
        url,
        name: S.hero.title,
        description: front.description,
        inLanguage: 'uk',
        about: {
          '@type': 'MedicalProcedure',
          name: front.procedure,
          ...(front.offer_min
            ? {
                offers: {
                  '@type': 'AggregateOffer',
                  lowPrice: Number(front.offer_min),
                  highPrice: Number(front.offer_max),
                  priceCurrency: 'UAH',
                  offeredBy: { '@type': 'MedicalClinic', name: front.clinic },
                },
              }
            : {}),
        },
      },
      {
        '@type': 'BreadcrumbList',
        itemListElement: [
          { '@type': 'ListItem', position: 1, name: 'Check-up', item: `${SITE_URL}/ukr` },
          { '@type': 'ListItem', position: 2, name: hub.label, item: `${SITE_URL}${hubPath}` },
          { '@type': 'ListItem', position: 3, name: front.city_name, item: url },
        ],
      },
      {
        '@type': 'FAQPage',
        mainEntity: faq.map((q) => ({
          '@type': 'Question',
          name: q.title,
          acceptedAnswer: { '@type': 'Answer', text: q.paragraphs.join(' ') },
        })),
      },
    ],
  };

  return (
    <div>
      <Header city={navCity} tone="light" />
      <main className="text-ink">
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
        <Hero
          id="hero"
          tone="light"
          h1Size="clamp(32px, 4.6vw, 54px)"
          breadcrumbs={
            <nav aria-label="Breadcrumb">
              <a href="/ukr">Check-up</a>
              <span className="mx-1.5">/</span>
              <a href={hubPath}>{hub.label}</a>
              <span className="mx-1.5">/</span>
              <span aria-current="page">{front.city_name}</span>
            </nav>
          }
          eyebrow={`Клініка ${front.clinic}`}
          h1={S.hero.title}
          lead={S.hero.paragraphs[0]}
          summary={<PriceRows rows={S.hero.list} />}
          cta={cta('service_city_hero')}
          reassurance={pricesDate}
        />

        <Section tone="white" id="koly">
          <ClinicSectionHeading>{C.fits.title}</ClinicSectionHeading>
          <CheckList items={C.fits.list} />
        </Section>

        <Section tone="muted" width="read" id="ohliad">
          <ClinicSectionHeading>{C.why.title}</ClinicSectionHeading>
          <ClinicParagraphs items={C.why.paragraphs} />
        </Section>

        <Section tone="white" id="sposoby">
          <ClinicSectionHeading>{S.methods.title}</ClinicSectionHeading>
          <div className="mt-[var(--space-block)] grid gap-[var(--space-grid)] md:grid-cols-2">
            {S.methods.items.map((m) => (
              <InfoCard key={m.title} title={m.title}>
                {m.paragraphs.map((p) => (
                  <p key={p} className="text-text-secondary leading-relaxed">{p}</p>
                ))}
              </InfoCard>
            ))}
          </div>
        </Section>

        <Section tone="muted" width="read" id="tsiny">
          <ClinicSectionHeading>{S.prices.title}</ClinicSectionHeading>
          <div className="mt-[var(--space-block)] space-y-[var(--space-grid)]">
            {priceGroups.map((g) => (
              <InfoCard key={g.title} title={g.title}>
                <PriceRows rows={g.list} />
              </InfoCard>
            ))}
          </div>
          <p className="mt-5 text-[15px] text-text-secondary leading-relaxed">
            {pricesDate}. {priceNote?.paragraphs.join(' ')}
          </p>
        </Section>

        <Section tone="white" id="likari">
          <ClinicSectionHeading>{S.doctors.title}</ClinicSectionHeading>
          <ul className="mt-5 grid gap-x-8 gap-y-3 sm:grid-cols-2 lg:grid-cols-3">
            {S.doctors.list.map((d) => (
              <li key={d} className="font-semibold text-ink leading-snug">{d}</li>
            ))}
          </ul>
        </Section>

        <Section tone="muted" id="adresy">
          <div className="max-w-[720px]">
            <ClinicSectionHeading>{S.branches.title}</ClinicSectionHeading>
            <ClinicParagraphs items={S.branches.paragraphs} />
          </div>
          {clinic.branches.length > 0 && (
            <div className="mt-[var(--space-block)] grid gap-[var(--space-grid)] md:grid-cols-2">
              {clinic.branches.map((b) => (
                <ClinicBranchCard key={b.id} title={b.name_ua} address={b.address_ua} hours={hoursLabel(b.schedule)} />
              ))}
            </div>
          )}
        </Section>

        <Section tone="white" width="read" id="pytannia">
          <ClinicSectionHeading>{S.faq.title}</ClinicSectionHeading>
          <div className="mt-6">
            {faq.map((q) => (
              <Accordion key={q.title} as="h3" summary={q.title}>
                {q.paragraphs.map((p) => (
                  <p key={p}>{p}</p>
                ))}
              </Accordion>
            ))}
          </div>
        </Section>

        <CtaBanner id="zapys" tone="muted" h2={S.cta.title} text={S.cta.paragraphs[0]} cta={cta('service_city_banner')} />

        <Section tone="white" width="read" id="dzherela">
          <SourcesAccordion title={C.sources.title} list={C.sources.list} />
        </Section>

        <GeoBlock
          tone="muted"
          paragraphs={[`${hub.label} ${front.city_in}, ${front.clinic}`]}
          addresses={clinic.branches.map((b) => b.address_ua)}
        />
      </main>
      <SiteFooter city={navCity} stickyPad />
      <StickyMobileCta
        programNameShort={front.sticky}
        price={Number(front.sticky_price)}
        sourceCta="service_city_sticky"
        revealAfterId="hero"
        hideWhenVisibleId="zapys"
      />
      <BookingFlow
        programs={[]}
        branches={bookingBranches}
        clinicId={clinic.id}
        clinicSlug={front.clinic_slug}
        city={city}
        labels={serviceBookingLabels(hub.service, front.clinic, front.city_name)}
      />
    </div>
  );
}
