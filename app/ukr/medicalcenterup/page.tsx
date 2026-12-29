import type { Metadata } from 'next';
import Image from 'next/image';
import Header from '@/components/frame/Header';
import Hero from '@/components/frame/Hero';
import Section from '@/components/frame/Section';
import GeoBlock from '@/components/frame/GeoBlock';
import { StageScale } from '@/components/frame/TextBlocks';
import CtaBanner from '@/components/frame/CtaBanner';
import SiteFooter from '@/components/frame/SiteFooter';
import { ButtonLink } from '@/components/frame/Button';
import BookingFlow, { BookCta } from '@/components/city/BookingFlow';
import ClinicGallery from '@/components/clinic/ClinicGallery';
import StickyMobileCta from '@/components/program-page/StickyMobileCta';
import ClinicBranchCard from '@/components/clinic/ClinicBranchCard';
import ClinicProgramList from '@/components/clinic/ClinicProgramList';
import ClinicDoctorsBySpecialty from '@/components/clinic/ClinicDoctorsBySpecialty';
import { ClinicSectionHeading, ClinicParagraphs, ClinicInfoGrid } from '@/components/clinic/ClinicText';
import { readClinic, readClinicData } from '@/lib/clinics/content';
import { formatPrice } from '@/lib/format/price';
import { loadCheckupBranches } from '@/lib/clinics/checkup-branches';
import { loadDbPrograms } from '@/lib/clinics/db-programs';
import { SITE_URL } from '@/lib/seo/approved-routes';
import { INDEX_ROBOTS } from '@/lib/seo/robots';

// Сторінка клініки на основному домені: медичний центр CenterUP, Львів (SEO-INTENT-MAP §4б; типова сторінка – Ігор 23.12,
// зразок R+ і Дубровського). Крок 1: тексти Tilda дослівно – content/clinics/medicalcenterup.md; лікарі – знімок каталогу
// Tilda (store 547216048652); каталог програм на Tilda порожній – розділу програм немає. Клініки в базі ще немає:
// CLINIC_ID – clinics.center-up (записано 26.12 після «36а» Ігоря), форма з вибором філії.
// Перемикання = адреса в approved-routes.json.

export const revalidate = 3600;

const SLUG = 'medicalcenterup';
const URL = `${SITE_URL}/ukr/${SLUG}`;
const CITY = 'lviv';
const NAME = 'CenterUP';

const c = readClinic(SLUG);
const data = readClinicData(SLUG);
const S = c.sections;
const CLINIC_SLUG = c.front.clinic_slug;
const CLINIC_ID = 'b722ea6d-b22a-4692-8fa4-ca32769134bc';
const OG_IMAGE = '/assets/clinics/medicalcenterup/fasad.webp';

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
    images: [{ url: `${SITE_URL}${OG_IMAGE}`, width: 600, height: 400 }],
  },
};

export default async function Page() {
  const bookingBranches = await loadCheckupBranches(CLINIC_ID);
  // Програми – з бази (checkup_programs, активні; дитячі й вагітність приховані), 26.12.
  const programs = await loadDbPrograms(CLINIC_ID, NAME);
  const prices = programs.map((p) => p.item.price).filter((n): n is number => n != null);
  const branches = S.branches.items;
  const addresses = branches.map((b) => b.fields['адреса']).filter(Boolean);

  const jsonLd = {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'MedicalClinic',
        '@id': `${URL}#clinic`,
        name: NAME,
        url: URL,
        description: c.front.description,
        image: `${SITE_URL}${OG_IMAGE}`,
        address: { '@type': 'PostalAddress', streetAddress: 'вул. Шевченка, 62', addressLocality: 'Львів', addressCountry: 'UA' },
        openingHours: ['Mo-Fr 09:00-20:00', 'Sa 09:00-16:00'],
        ...(prices.length && S.programs
          ? {
              hasOfferCatalog: {
                '@type': 'OfferCatalog',
                name: S.programs.title,
                itemListElement: programs
                  .filter((p) => p.item.price != null)
                  .map((p) => ({
                    '@type': 'Offer',
                    itemOffered: { '@type': 'MedicalProcedure', name: p.item.title },
                    price: p.item.price,
                    priceCurrency: 'UAH',
                  })),
              },
            }
          : {}),
      },
      {
        '@type': 'BreadcrumbList',
        itemListElement: [
          { '@type': 'ListItem', position: 1, name: 'Check-up у Львові', item: `${SITE_URL}/ukr/lviv` },
          { '@type': 'ListItem', position: 2, name: NAME, item: URL },
        ],
      },
    ],
  };

  return (
    <div>
      <Header city="lviv" tone="dark" />
      <main className="text-ink">
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
        <Hero
          id="hero"
          tone="dark"
          breadcrumbs={
            <nav aria-label="Breadcrumb">
              <a href="/ukr/lviv">Check-up у Львові</a>
              <span className="mx-1.5">/</span>
              <span aria-current="page">Медичний центр CenterUP</span>
            </nav>
          }
          h1={S.hero.title}
          lead={S.hero.paragraphs[0]}
          cta={
            programs.length > 0 ? (
              <ButtonLink href="#prohramy" variant="hero" size="lg" className="w-full lg:w-auto">Обрати програму</ButtonLink>
            ) : (
              <ButtonLink href="#likari" variant="hero" size="lg" className="w-full lg:w-auto">Обрати лікаря</ButtonLink>
            )
          }
          aside={
            <Image
              src={OG_IMAGE}
              alt="Будівля медичного центру CenterUP на вул. Шевченка, 62, Львів"
              width={600}
              height={400}
              priority
              sizes="(min-width: 1024px) 520px, 100vw"
              className="hidden lg:block w-full h-auto rounded-[var(--radius-lg)]"
            />
          }
        />

        <Section tone="white" width="read" id="pro-kliniku">
          <ClinicSectionHeading>{S.intro.title}</ClinicSectionHeading>
          <ClinicParagraphs items={S.intro.paragraphs} />
        </Section>

        {programs.length > 0 && S.programs && (
          <Section tone="muted" width="read" id="prohramy">
            <ClinicSectionHeading>{S.programs.title}</ClinicSectionHeading>
            <ClinicProgramList items={programs.map((p) => p.item)} />
          </Section>
        )}

        <Section tone="white" id="likari">
          <div className="max-w-[720px]">
            <ClinicSectionHeading>{S.doctors.title}</ClinicSectionHeading>
            <ClinicParagraphs items={S.doctors.paragraphs} />
          </div>
          <ClinicDoctorsBySpecialty doctors={data.doctors} price={(n) => formatPrice(n)} />
        </Section>

        <Section tone="muted" width="read" id="yak-prokhodyt">
          <ClinicSectionHeading>{S.steps.title}</ClinicSectionHeading>
          <StageScale
            items={S.steps.items.map((it, i) => [
              String(i + 1),
              <span key={it.title}>
                <span className="font-semibold">{it.title}.</span> {it.paragraphs.join(' ')}
              </span>,
            ])}
          />
        </Section>

        <Section tone="white" id="dopomoha">
          <ClinicSectionHeading>{S.expertise.title}</ClinicSectionHeading>
          <ClinicInfoGrid items={S.expertise.items} />
        </Section>

        {(data.gallery?.length ?? 0) > 0 && (
          <Section tone="muted" id="galereia">
            <ClinicGallery photos={data.gallery!} initial={6} moreLabel={(n) => `Показати ще ${n} фото`} />
          </Section>
        )}

        <Section tone="white" id="filii">
          <ClinicSectionHeading>{S.branches.title}</ClinicSectionHeading>
          <div className="mt-[var(--space-block)] grid gap-[var(--space-grid)] md:grid-cols-2">
            {branches.map((b) => (
              <ClinicBranchCard
                key={b.title}
                title={b.title}
                address={b.fields['адреса']}
                hours={b.fields['графік']}
                photo={data.branch_photos?.[b.title]}
                details={[]}
              >
                {b.paragraphs.map((p) => (
                  <p key={p} className="mt-3 text-[14px] text-text-secondary leading-relaxed">
                    {p}
                  </p>
                ))}
              </ClinicBranchCard>
            ))}
          </div>
        </Section>

        <GeoBlock tone="muted" paragraphs={[`${NAME}, Львів`]} addresses={addresses} />

        <CtaBanner id="zapys" h2={S.form.title} cta={<BookCta sourceCta="clinic_form" label="Записатися на консультацію" className="w-full sm:w-auto" />} />
      </main>
      <SiteFooter city="lviv" />
      {prices.length > 0 && (
        <StickyMobileCta
          programNameShort={`${programs.length} програм, ціна від`}
          price={Math.min(...prices)}
          sourceCta="clinic_sticky"
          revealAfterId="hero"
          hideWhenVisibleId={['prohramy', 'zapys']}
          labels={{ book: 'Обрати програму' }}
        />
      )}
      <BookingFlow programs={programs.map((p) => p.booking)} branches={bookingBranches} clinicId={CLINIC_ID} clinicSlug={CLINIC_SLUG} city={CITY} />
    </div>
  );
}
