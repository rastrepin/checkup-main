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
import { ClinicSectionHeading, ClinicParagraphs } from '@/components/clinic/ClinicText';
import { readClinic, readClinicData } from '@/lib/clinics/content';
import { fetchProgramComposition, type ProgramComposition } from '@/lib/programs/composition';
import { formatPrice } from '@/lib/format/price';
import { db } from '@/lib/supabase';
import { loadCheckupBranches } from '@/lib/clinics/checkup-branches';
import { SITE_URL } from '@/lib/seo/approved-routes';
import { INDEX_ROBOTS } from '@/lib/seo/robots';
import type { CheckupProgram } from '@/lib/types';

// Сторінка клініки на основному домені: Median, Київ (SEO-INTENT-MAP §4б; зразок – MED OK, /ukr/medok).
// Крок 1 (правило двох кроків): тексти Tilda дослівно – content/clinics/median.md; лікарів на Tilda немає.
// Програми – з бази (checkup_programs median-podil, ціни сайту
// median.kiev.ua 19.12; у median-troieshchyna ті самі 3 програми з тими самими цінами), ті самі, що в каталогах Києва. Запис – BookingFlow з програмами клініки;
// каналу в клініки немає → контрольний чат. Перемикання = адреса в approved-routes.json; до того – чернетка
// (?drafts=1 на прев'ю).

export const revalidate = 3600;

const SLUG = 'median';
const URL = `${SITE_URL}/ukr/${SLUG}`;
const CITY = 'kyiv';

const c = readClinic('median');
const data = readClinicData('median');
const S = c.sections;
const CLINIC_SLUG = c.front.clinic_slug;
const CLINIC_ID = 'c59f1c53-5ab1-4f70-b649-78573cd494c1';
// Друга філія Києва – окрема клініка в базі. У формі – вибір філії; заявка йде з clinic_id Подолу і адресою обраної філії.
const TROIESHCHYNA_ID = '0d5bb2f8-ba85-4028-9a32-3134498e7d84';
const OG_IMAGE = '/assets/clinics/median/troieshchyna.jpg';

const BRANCH_DETAILS = ['лікарі'];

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

interface Row {
  program: CheckupProgram;
  composition: ProgramComposition;
}

async function loadPrograms(): Promise<Row[]> {
  try {
    const sb = db() as any;
    const { data: rows } = await sb
      .from('checkup_programs')
      .select('*')
      .eq('clinic_id', CLINIC_ID)
      .eq('program_type', 'clinic')
      .eq('is_active', true)
      .order('sort_order', { ascending: true });
    const list = (rows ?? []) as CheckupProgram[];
    const comps = await Promise.all(
      list.map((p) => fetchProgramComposition(p.id, { programName: p.name_ua, clinicName: 'Median' }, p.composition)),
    );
    return list.map((program, i) => ({ program, composition: comps[i] }));
  } catch {
    return [];
  }
}

/** «2 консультації · 4 обстеження · 9 аналізів» – лічильники складу з бази, як у каталогах міст. */
function countsLine(c: ProgramComposition): string | undefined {
  const parts = [
    ...(c.counts.consultations > 0 ? [countText(c.counts.consultations, ['консультація', 'консультації', 'консультацій'])] : []),
    ...(c.counts.diagnostics > 0 ? [countText(c.counts.diagnostics, ['обстеження', 'обстеження', 'обстежень'])] : []),
    ...(c.counts.analyses > 0 ? [countText(c.counts.analyses, ['аналіз', 'аналізи', 'аналізів'])] : []),
  ];
  return parts.length ? parts.join(' · ') : undefined;
}

const payable = (p: CheckupProgram) => p.price_discount ?? p.price_regular ?? null;
const lead = (t: string) => t.charAt(0).toUpperCase() + t.slice(1);

export default async function Page() {
  const bookingBranches = (await Promise.all([CLINIC_ID, TROIESHCHYNA_ID].map(loadCheckupBranches))).flat();
  const programs = await loadPrograms();
  const hero = S.hero;
  const branches = S.branches.items;
  const prices = programs.map((r) => payable(r.program)).filter((n): n is number => n != null);
  const addresses = branches.map((b) => b.fields['адреса']).filter(Boolean);

  const jsonLd = {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'MedicalClinic',
        '@id': `${URL}#clinic`,
        name: 'Median',
        url: URL,
        description: c.front.description,
        image: `${SITE_URL}/assets/clinics/median/podil.jpg`,
        address: { '@type': 'PostalAddress', streetAddress: 'вул. Ярославська, 55', addressLocality: 'Київ', addressCountry: 'UA' },
        geo: { '@type': 'GeoCoordinates', latitude: 50.47204312, longitude: 30.51768175 },
        openingHours: ['Mo-Fr 08:00-19:00', 'Sa 09:00-16:00', 'Su 09:00-14:00'],
        ...(programs.length
          ? {
              hasOfferCatalog: {
                '@type': 'OfferCatalog',
                name: S.programs.title,
                itemListElement: programs
                  .filter((r) => payable(r.program) != null)
                  .map((r) => ({
                    '@type': 'Offer',
                    itemOffered: { '@type': 'MedicalProcedure', name: r.program.name_ua },
                    price: payable(r.program),
                    priceCurrency: 'UAH',
                  })),
              },
            }
          : {}),
      },
      {
        '@type': 'BreadcrumbList',
        itemListElement: [
          { '@type': 'ListItem', position: 1, name: 'Check-up в Києві', item: `${SITE_URL}/ukr/kiev` },
          { '@type': 'ListItem', position: 2, name: 'Median', item: URL },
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
              <span aria-current="page">Median</span>
            </nav>
          }
          eyebrow="Мережа клінік у Києві"
          h1={hero.title}
          lead={hero.paragraphs[0]}
          cta={<ButtonLink href="#prohramy" variant="hero" size="lg" className="w-full lg:w-auto">Обрати програму</ButtonLink>}
          aside={
            <Image
              src={OG_IMAGE}
              alt="Медичний центр Median на Троєщині, Київ"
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

        <Section tone="muted" width="read" id="prohramy">
          <ClinicSectionHeading>{S.programs.title}</ClinicSectionHeading>
          <ClinicProgramList
            items={programs.map(({ program: p, composition }) => ({
              slug: p.slug,
              title: p.name_ua,
              intro: countsLine(composition),
              points: [composition.consultationsSummary, composition.instrumentalSummary, composition.labSummary].filter(Boolean),
              price: payable(p),
              priceOld: p.price_discount != null && p.price_regular !== p.price_discount ? p.price_regular : null,
            }))}
          />
        </Section>

        <Section tone="white" width="read" id="yak-prokhodyt">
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
                details={BRANCH_DETAILS.filter((l) => b.fields[l]).map((l) => ({ label: lead(l), value: b.fields[l] }))}
              >
                {b.paragraphs.map((p) => (
                  <p key={p} className="mt-3 text-[14px] text-text-secondary leading-relaxed">
                    {p}
                  </p>
                ))}
                {b.list.length > 0 && (
                  <ul className="mt-3 list-disc pl-5 space-y-1 text-[14px] text-text-secondary leading-relaxed">
                    {b.list.map((l) => (
                      <li key={l}>{l}</li>
                    ))}
                  </ul>
                )}
              </ClinicBranchCard>
            ))}
          </div>
        </Section>

        <GeoBlock tone="white" paragraphs={['Median, Київ']} addresses={addresses} />

        <CtaBanner id="zapys" h2={S.form.title} cta={<BookCta sourceCta="clinic_form" label="Записатися на консультацію" className="w-full sm:w-auto" />} />
      </main>
      <SiteFooter city="kiev" />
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
      <BookingFlow programs={programs.map((r) => r.program)} branches={bookingBranches} clinicId={CLINIC_ID} clinicSlug={CLINIC_SLUG} city={CITY} />
    </div>
  );
}
