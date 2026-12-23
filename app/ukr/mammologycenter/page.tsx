import type { Metadata } from 'next';
import Image from 'next/image';
import Header from '@/components/frame/Header';
import Hero from '@/components/frame/Hero';
import Section from '@/components/frame/Section';
import GeoBlock from '@/components/frame/GeoBlock';
import CtaBanner from '@/components/frame/CtaBanner';
import SiteFooter from '@/components/frame/SiteFooter';
import { BookCta } from '@/components/city/BookingFlow';
import StickyMobileCta from '@/components/program-page/StickyMobileCta';
import ClinicBranchCard from '@/components/clinic/ClinicBranchCard';
import ClinicGallery from '@/components/clinic/ClinicGallery';
import ClinicProgramList from '@/components/clinic/ClinicProgramList';
import ClinicDoctorsBySpecialty from '@/components/clinic/ClinicDoctorsBySpecialty';
import ClinicPhoneModal from '@/components/clinic/ClinicPhoneModal';
import { ClinicSectionHeading, ClinicParagraphs, ClinicInfoGrid } from '@/components/clinic/ClinicText';
import { readClinic, readClinicData } from '@/lib/clinics/content';
import { formatPrice } from '@/lib/format/price';
import { SITE_URL } from '@/lib/seo/approved-routes';
import { INDEX_ROBOTS } from '@/lib/seo/robots';

// Сторінка клініки на основному домені: Спеціалізований мамологічний центр, Київ (унікальна сторінка, Ігор 23.12.2026).
// Замість форми заявки – вікно з телефонами кол-центру клініки (ClinicPhoneModal, за зразком КМЦРПМ); заявок у базі немає,
// рахуємо відкриття вікна і натискання на номер. Клініки в базі немає: пакети, ціни і лікарі – mammologycenter.data.json
// (mammologycenter.com.ua, 23.12), тексти – сторінка Tilda, content/clinics/mammologycenter.md.
// Перемикання = адреса в approved-routes.json; до того – чернетка (?drafts=1 на прев'ю).

const SLUG = 'mammologycenter';
const NAME = 'Спеціалізований мамологічний центр';
const URL = `${SITE_URL}/ukr/${SLUG}`;
const A = '/assets/clinics/mammologycenter';

const c = readClinic(SLUG);
const data = readClinicData(SLUG);
const S = c.sections;

const FRONT = { src: `${A}/entrance.webp`, w: 1024, h: 620, alt: 'Вхід до Спеціалізованого мамологічного центру, Київ' };
const PHOTOS = [
  { src: `${A}/team.webp`, w: 1024, h: 572, alt: 'Команда Спеціалізованого мамологічного центру', caption: 'Команда центру' },
  { src: `${A}/corridor.webp`, w: 1024, h: 768, alt: 'Коридор Спеціалізованого мамологічного центру', caption: 'Коридор' },
  { src: `${A}/operating-room.webp`, w: 1024, h: 768, alt: 'Операційна Спеціалізованого мамологічного центру', caption: 'Операційна' },
];

// Телефони й години – mammologycenter.com.ua, 23.12.2026.
const PHONES = [
  { display: '+38 (044) 333-49-62', tel: '+380443334962' },
  { display: '+38 (067) 201-94-80', tel: '+380672019480' },
];
const HOURS = { label: 'Пн–Сб 8:00–20:00', from: 8, to: 20, daysOff: [0] };

const PROGRAMS = data.programs.map((p) => ({
  slug: p.uid,
  title: p.title,
  points: p.blocks.flatMap((b) => ('list' in b ? b.list : [])),
  price: p.price,
}));
const PROGRAM_NAMES = Object.fromEntries(PROGRAMS.map((p) => [p.slug, p.title]));

export const metadata: Metadata = {
  title: { absolute: c.front.title },
  description: c.front.description,
  robots: INDEX_ROBOTS,
  alternates: { canonical: URL },
  openGraph: {
    title: c.front.title,
    description: c.front.description,
    url: URL,
    locale: 'uk_UA',
    type: 'website',
    images: [{ url: `${SITE_URL}${FRONT.src}`, width: FRONT.w, height: FRONT.h }],
  },
};

export default function Page() {
  const branch = S.branches.items[0];
  const jsonLd = {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'MedicalClinic',
        '@id': `${URL}#clinic`,
        name: NAME,
        url: URL,
        description: c.front.description,
        image: `${SITE_URL}${FRONT.src}`,
        telephone: PHONES.map((p) => p.tel),
        address: { '@type': 'PostalAddress', streetAddress: branch.fields['адреса'], addressLocality: 'Київ', addressCountry: 'UA' },
        openingHours: ['Mo-Sa 08:00-20:00'],
        hasOfferCatalog: {
          '@type': 'OfferCatalog',
          name: S.programs.title,
          itemListElement: PROGRAMS.map((p) => ({ '@type': 'Offer', itemOffered: { '@type': 'MedicalProcedure', name: p.title }, price: p.price, priceCurrency: 'UAH' })),
        },
      },
      {
        '@type': 'BreadcrumbList',
        itemListElement: [
          { '@type': 'ListItem', position: 1, name: 'Check-up в Києві', item: `${SITE_URL}/ukr/kiev` },
          { '@type': 'ListItem', position: 2, name: NAME, item: URL },
        ],
      },
    ],
  };

  return (
    <div>
      <Header city="kiev" tone="dark" />
      <main className="text-ink">
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
        <Hero
          id="hero"
          tone="dark"
          breadcrumbs={
            <nav aria-label="Breadcrumb">
              <a href="/ukr/kiev">Check-up в Києві</a>
              <span className="mx-1.5">/</span>
              <span aria-current="page">{NAME}</span>
            </nav>
          }
          eyebrow="Клініка в Києві"
          h1={S.hero.title}
          h1Size="clamp(32px, 4.4vw, 54px)"
          lead={S.hero.paragraphs[0]}
          cta={<BookCta sourceCta="clinic_hero" label="Записатися" className="w-full lg:w-auto" />}
          aside={
            <Image src={FRONT.src} alt={FRONT.alt} width={FRONT.w} height={FRONT.h} priority sizes="(min-width: 1024px) 520px, 100vw" className="hidden lg:block w-full h-auto rounded-[var(--radius-lg)]" />
          }
        />

        <Section tone="white" width="read" id="prohramy">
          <ClinicSectionHeading>{S.programs.title}</ClinicSectionHeading>
          <ClinicParagraphs items={S.programs.paragraphs} />
          <ClinicProgramList items={PROGRAMS} />
        </Section>

        <Section tone="muted" id="likari">
          <ClinicSectionHeading>{S.doctors.title}</ClinicSectionHeading>
          <ClinicDoctorsBySpecialty doctors={data.doctors} price={(n) => formatPrice(n)} />
        </Section>

        <Section tone="white" id="napriamky">
          <ClinicSectionHeading>{S.directions.title}</ClinicSectionHeading>
          <ClinicInfoGrid items={S.directions.items} />
        </Section>

        <Section tone="muted" id="pro-tsentr">
          <div className="max-w-[720px]">
            <ClinicSectionHeading>{S.intro.title}</ClinicSectionHeading>
            <ClinicParagraphs items={S.intro.paragraphs} />
          </div>
          <ClinicGallery photos={PHOTOS} moreLabel={(n) => `Ще ${n} фото`} />
        </Section>

        <Section tone="white" width="read" id="filii">
          <ClinicSectionHeading>{S.branches.title}</ClinicSectionHeading>
          <div className="mt-[var(--space-block)]">
            <ClinicBranchCard title={branch.title} address={branch.fields['адреса']} hours={branch.fields['графік']} photo={FRONT}>
              {branch.paragraphs.map((p) => (
                <p key={p} className="mt-3 text-[14px] text-text-secondary leading-relaxed">{p}</p>
              ))}
            </ClinicBranchCard>
          </div>
        </Section>

        <GeoBlock tone="muted" paragraphs={[`${NAME}, Київ`]} addresses={[branch.fields['адреса']]} />

        <CtaBanner id="zapys" h2={S.form.title} text={S.form.paragraphs[0]} cta={<BookCta sourceCta="clinic_form" label="Записатися" className="w-full sm:w-auto" />} />
      </main>
      <SiteFooter city="kiev" />
      <StickyMobileCta
        programNameShort="Програми, ціна від"
        price={Math.min(...PROGRAMS.map((p) => p.price))}
        sourceCta="clinic_sticky"
        revealAfterId="hero"
        hideWhenVisibleId={['prohramy', 'zapys']}
      />
      <ClinicPhoneModal clinic={SLUG} title="Записатися в центр" phones={PHONES} hours={HOURS} programNames={PROGRAM_NAMES} />
    </div>
  );
}
