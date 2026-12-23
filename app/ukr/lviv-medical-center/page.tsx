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
import { countText } from '@/components/frame/ProgramCard';
import BookingFlow, { BookCta } from '@/components/city/BookingFlow';
import StickyMobileCta from '@/components/program-page/StickyMobileCta';
import ClinicBranchCard from '@/components/clinic/ClinicBranchCard';
import ClinicProgramList from '@/components/clinic/ClinicProgramList';
import ClinicDoctorsBySpecialty from '@/components/clinic/ClinicDoctorsBySpecialty';
import { ClinicSectionHeading, ClinicParagraphs, ClinicInfoGrid } from '@/components/clinic/ClinicText';
import { readClinic, readClinicData, type ClinicProgram } from '@/lib/clinics/content';
import { formatPrice } from '@/lib/format/price';
import { loadCheckupBranches } from '@/lib/clinics/checkup-branches';
import { SITE_URL } from '@/lib/seo/approved-routes';
import { INDEX_ROBOTS } from '@/lib/seo/robots';
import type { CheckupProgram } from '@/lib/types';

// Сторінка клініки на основному домені: Lviv Medical Center, Львів (SEO-INTENT-MAP §4б; типова сторінка – Ігор 23.12,
// зразок R+ і Дубровського). Крок 1: тексти Tilda дослівно – content/clinics/lviv-medical-center.md; лікарі – знімок
// каталогу Tilda (store 485290358891), склад і ціни – сайт клініки (звірка Дуета 23.12); програми – 7 карток Tilda
// з цінами сайту (у checkup_programs LMC їх немає), як Файна до бази.
// Запис – BookingFlow; каналу в клініки немає → контрольний чат. Перемикання = адреса в approved-routes.json.

export const revalidate = 3600;

const SLUG = 'lviv-medical-center';
const URL = `${SITE_URL}/ukr/${SLUG}`;
const CITY = 'lviv';
const NAME = 'Lviv Medical Center';

const c = readClinic(SLUG);
const data = readClinicData(SLUG);
const S = c.sections;
const CLINIC_SLUG = c.front.clinic_slug;
const CLINIC_ID = 'bcfec940-15ee-4f66-a0f2-aa30abfb9989';
const OG_IMAGE = '/assets/clinics/lviv-medical-center/pymonenka.webp';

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
    images: [{ url: `${SITE_URL}${OG_IMAGE}`, width: 900, height: 601 }],
  },
};

// Програми з Tilda: для форми запису – мінімальні записи (як Файна), slug «lmc-<recid Tilda>».
const programSlug = (uid: string | number) => `lmc-${uid}`;
const bookingPrograms: CheckupProgram[] = data.programs.map((p, i) => ({
  id: String(p.uid),
  clinic_id: CLINIC_ID,
  slug: programSlug(p.uid),
  name_ua: p.title,
  name_ru: p.title,
  gender: null,
  age_group: null,
  price_regular: p.price_old ?? p.price,
  price_discount: p.price,
  consultations_count: null,
  analyses_count: null,
  diagnostics_count: null,
  composition: {},
  is_specialized: false,
  is_active: true,
  sort_order: i,
}));

/** Блоки картки: [консультації, інструментальна діагностика, аналізи, примітка?] – content/clinics/*.data.json. */
const lists = (p: ClinicProgram) => p.blocks.map((b) => ('list' in b ? b.list : []));
const countsLine = (p: ClinicProgram) => {
  const [cons = [], diag = [], lab = []] = lists(p);
  const parts = [
    ...(cons.length ? [countText(cons.length, ['консультація', 'консультації', 'консультацій'])] : []),
    ...(diag.length ? [countText(diag.length, ['обстеження', 'обстеження', 'обстежень'])] : []),
    ...(lab.length ? [countText(lab.length, ['аналіз', 'аналізи', 'аналізів'])] : []),
  ];
  return parts.length ? parts.join(' · ') : undefined;
};
const points = (p: ClinicProgram) => {
  const [cons = [], diag = [], lab = []] = lists(p);
  return [cons.join(', '), diag.join(', '), lab.join(', ')].filter(Boolean);
};

export default async function Page() {
  const bookingBranches = await loadCheckupBranches(CLINIC_ID);
  const branches = S.branches.items;
  const prices = data.programs.map((p) => p.price);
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
        address: { '@type': 'PostalAddress', streetAddress: 'вул. Довга, 56', addressLocality: 'Львів', addressCountry: 'UA' },
        openingHours: ['Mo-Fr 08:00-20:00', 'Sa 09:00-18:00'],
        hasOfferCatalog: {
          '@type': 'OfferCatalog',
          name: S.programs.title,
          itemListElement: data.programs.map((p) => ({
            '@type': 'Offer',
            itemOffered: { '@type': 'MedicalProcedure', name: p.title },
            price: p.price,
            priceCurrency: 'UAH',
          })),
        },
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
              <span aria-current="page">{NAME}</span>
            </nav>
          }
          eyebrow="Клініка у Львові"
          h1={S.hero.title}
          lead={S.hero.paragraphs[0]}
          cta={<ButtonLink href="#prohramy" variant="hero" size="lg" className="w-full lg:w-auto">Обрати програму</ButtonLink>}
          aside={
            <Image
              src={OG_IMAGE}
              alt="Будівля Lviv Medical Center на вул. Довгій, 56 (Пимоненка), Львів"
              width={900}
              height={601}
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

        <Section tone="muted" width="read" id="prohramy">
          <ClinicSectionHeading>{S.programs.title}</ClinicSectionHeading>
          <ClinicProgramList
            items={data.programs.map((p) => ({
              slug: programSlug(p.uid),
              title: p.title,
              intro: countsLine(p),
              points: points(p),
              price: p.price,
              priceOld: p.price_old != null && p.price_old !== p.price ? p.price_old : null,
            }))}
          />
        </Section>

        <Section tone="white" id="likari">
          <ClinicSectionHeading>{S.doctors.title}</ClinicSectionHeading>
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

        <Section tone="white" id="napriamky">
          <ClinicSectionHeading>{S.directions.title}</ClinicSectionHeading>
          <ClinicInfoGrid items={S.directions.items} />
        </Section>

        <Section tone="muted" id="filii">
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

        <GeoBlock tone="white" paragraphs={[`${NAME}, Львів`]} addresses={addresses} />

        <CtaBanner id="zapys" h2={S.form.title} cta={<BookCta sourceCta="clinic_form" label="Записатися на консультацію" className="w-full sm:w-auto" />} />
      </main>
      <SiteFooter city="lviv" />
      {prices.length > 0 && (
        <StickyMobileCta
          programNameShort={`${data.programs.length} програм, ціна від`}
          price={Math.min(...prices)}
          sourceCta="clinic_sticky"
          revealAfterId="hero"
          hideWhenVisibleId={['prohramy', 'zapys']}
          labels={{ book: 'Обрати програму' }}
        />
      )}
      <BookingFlow programs={bookingPrograms} branches={bookingBranches} clinicId={CLINIC_ID} clinicSlug={CLINIC_SLUG} city={CITY} />
    </div>
  );
}
