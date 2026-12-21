import type { Metadata } from 'next';
import Image from 'next/image';
import Header from '@/components/frame/Header';
import Hero from '@/components/frame/Hero';
import Section from '@/components/frame/Section';
import GeoBlock from '@/components/frame/GeoBlock';
import CtaBanner from '@/components/frame/CtaBanner';
import SiteFooter from '@/components/frame/SiteFooter';
import { ButtonLink } from '@/components/frame/Button';
import { countText } from '@/components/frame/ProgramCard';
import BookingFlow, { BookCta } from '@/components/city/BookingFlow';
import StickyMobileCta from '@/components/program-page/StickyMobileCta';
import ClinicBranchCard from '@/components/clinic/ClinicBranchCard';
import ClinicProgramList from '@/components/clinic/ClinicProgramList';
import ClinicFounder from '@/components/clinic/ClinicFounder';
import ClinicDoctorsBySpecialty from '@/components/clinic/ClinicDoctorsBySpecialty';
import { ClinicSectionHeading, ClinicParagraphs, ClinicQuote, ClinicInfoGrid } from '@/components/clinic/ClinicText';
import { readClinic, readClinicData } from '@/lib/clinics/content';
import { fetchProgramComposition, type ProgramComposition } from '@/lib/programs/composition';
import { formatPrice } from '@/lib/format/price';
import { db } from '@/lib/supabase';
import { loadCheckupBranches } from '@/lib/clinics/checkup-branches';
import { SITE_URL } from '@/lib/seo/approved-routes';
import { INDEX_ROBOTS } from '@/lib/seo/robots';
import type { CheckupProgram } from '@/lib/types';

// Сторінка клініки на основному домені: MED OK, Вінниця (SEO-INTENT-MAP §4б; зразок – DENIS, /ukr/top-clinic-denis).
// Крок 1 (правило двох кроків): тексти Tilda дослівно – content/clinics/medok.md; лікарі – знімок каталогу Tilda
// (content/clinics/medok.data.json, store 252564048992). Програми – з бази (checkup_programs MED OK, ціни сайту
// medok.vn.ua 20.12), ті самі, що в каталогах Вінниці. Запис – BookingFlow з програмами клініки; каналу в клініки
// немає → контрольний чат. Перемикання = адреса в approved-routes.json; до того – чернетка (?drafts=1 на прев'ю).

export const revalidate = 3600;

const SLUG = 'medok';
const URL = `${SITE_URL}/ukr/${SLUG}`;
const CITY = 'vinnytsia';

const c = readClinic('medok');
const data = readClinicData('medok');
const S = c.sections;
const CLINIC_SLUG = c.front.clinic_slug;
const CLINIC_ID = 'fed714d5-9886-5b01-aad5-d14a839b46d2';
const OG_IMAGE = '/assets/clinics/medok/podillia.jpg';

const TEAM_PHOTOS: Record<string, { src: string; w: number; h: number }> = {
  'Богдан Хаєцький': { src: '/assets/clinics/medok/khaietskyi-bohdan.jpg', w: 240, h: 240 },
  'Зоя Карпенко': { src: '/assets/clinics/medok/karpenko-zoia.jpg', w: 240, h: 240 },
};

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
      list.map((p) => fetchProgramComposition(p.id, { programName: p.name_ua, clinicName: 'MED OK' }, p.composition)),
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

// Перелінковка (SEO): програма → вікова сторінка Вінниці (platform_program_offers MED OK, перевірено 21.12).
// «До 45» стоїть на до 30, 30–40, 40–50 – посилання на 30–40; «45+» – на 40–50 і від 50 – посилання на 40–50.
// Кардіоскринінг вікової сторінки не має – без посилання.
const COMPARE: Record<string, { href: string; label: string }> = {
  'shchorichnyi-zhinky-do-45-medok': { href: '/ukr/female-checkup/do-40-rokiv/vinnytsia', label: 'Чекап для жінок 30–40 років у Вінниці' },
  'shchorichnyi-zhinky-45-medok': { href: '/ukr/female-checkup/40-50-rokiv/vinnytsia', label: 'Чекап для жінок 40–50 років у Вінниці' },
  'shchorichnyi-choloviky-do-45-medok': { href: '/ukr/male-checkup/do-40-rokiv/vinnytsia', label: 'Чекап для чоловіків 30–40 років у Вінниці' },
  'shchorichnyi-choloviky-45-medok': { href: '/ukr/male-checkup/40-50-rokiv/vinnytsia', label: 'Чекап для чоловіків 40–50 років у Вінниці' },
};

const payable = (p: CheckupProgram) => p.price_discount ?? p.price_regular ?? null;
const lead = (t: string) => t.charAt(0).toUpperCase() + t.slice(1);

export default async function Page() {
  const bookingBranches = await loadCheckupBranches(CLINIC_ID);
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
        name: 'MED OK',
        url: URL,
        description: c.front.description,
        image: `${SITE_URL}${OG_IMAGE}`,
        address: { '@type': 'PostalAddress', streetAddress: 'вул. Зодчих, 20', addressLocality: 'Вінниця', addressCountry: 'UA' },
        geo: { '@type': 'GeoCoordinates', latitude: 49.218034, longitude: 28.4426556 },
        openingHours: ['Mo-Fr 09:00-20:00', 'Sa 09:00-17:00', 'Su 09:00-15:00'],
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
          { '@type': 'ListItem', position: 1, name: 'Check-up у Вінниці', item: `${SITE_URL}/ukr/vinnytsia` },
          { '@type': 'ListItem', position: 2, name: 'MED OK', item: URL },
        ],
      },
    ],
  };

  return (
    <div>
      <Header city="vinnytsia" tone="dark" />
      <main className="text-ink">
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
        <Hero
          id="hero"
          tone="dark"
          breadcrumbs={
            <nav aria-label="Breadcrumb">
              <a href="/ukr/vinnytsia">Check-up у Вінниці</a>
              <span className="mx-1.5">/</span>
              <span aria-current="page">MED OK</span>
            </nav>
          }
          eyebrow="Клініка у Вінниці"
          h1={hero.title}
          lead={hero.paragraphs[0]}
          cta={<ButtonLink href="#prohramy" variant="hero" size="lg" className="w-full lg:w-auto">Обрати програму</ButtonLink>}
          aside={
            <Image
              src={OG_IMAGE}
              alt="Медичний центр MED OK на Поділлі, Вінниця"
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
          <ClinicQuote text={S.intro.quote?.text} author={S.intro.quote?.author} />
        </Section>

        <Section tone="muted" id="napriamky">
          <div className="max-w-[720px]">
            <ClinicSectionHeading>{S.directions.title}</ClinicSectionHeading>
            <ClinicParagraphs items={S.directions.paragraphs} />
          </div>
          <ClinicInfoGrid items={S.directions.items} />
        </Section>

        <Section tone="white" width="read" id="prohramy">
          <ClinicSectionHeading>{S.programs.title}</ClinicSectionHeading>
          <ClinicQuote text={S.programs.quote?.text} author={S.programs.quote?.author} />
          <ClinicProgramList
            items={programs.map(({ program: p, composition }) => ({
              slug: p.slug,
              title: p.name_ua,
              intro: countsLine(composition),
              points: [composition.consultationsSummary, composition.instrumentalSummary, composition.labSummary].filter(Boolean),
              price: payable(p),
              priceOld: p.price_discount != null && p.price_regular !== p.price_discount ? p.price_regular : null,
              compare: COMPARE[p.slug] ?? null,
            }))}
          />
        </Section>

        <Section tone="muted" id="likari">
          <div className="max-w-[720px]">
            <ClinicSectionHeading>{S.doctors.title}</ClinicSectionHeading>
            <ClinicParagraphs items={S.doctors.paragraphs} />
          </div>
          <ClinicDoctorsBySpecialty doctors={data.doctors} price={(n) => formatPrice(n)} />
        </Section>

        <Section tone="white" width="read" id="kerivnyky">
          <ClinicSectionHeading>{S.team.title}</ClinicSectionHeading>
          {S.team.items.map((p) => (
            <ClinicFounder key={p.title} name={p.title} role={p.fields['роль']} photo={TEAM_PHOTOS[p.title]} paragraphs={p.paragraphs} />
          ))}
        </Section>

        <Section tone="muted" id="filii">
          <ClinicSectionHeading>{S.branches.title}</ClinicSectionHeading>
          <div className="mt-[var(--space-block)] grid gap-[var(--space-grid)] md:grid-cols-2">
            {branches.map((b) => (
              <ClinicBranchCard key={b.title} title={b.title} address={b.fields['адреса']} hours={b.fields['графік']} photo={data.branch_photos?.[b.title]} details={[]}>
                {b.paragraphs.map((p) => (
                  <p key={p} className="mt-3 text-[14px] text-text-secondary leading-relaxed">
                    {lead(p)}
                  </p>
                ))}
              </ClinicBranchCard>
            ))}
          </div>
        </Section>

        <GeoBlock tone="white" paragraphs={['MED OK, Вінниця']} addresses={addresses} />

        <CtaBanner id="zapys" h2={S.form.title} cta={<BookCta sourceCta="clinic_form" label="Записатися на консультацію" className="w-full sm:w-auto" />} />
      </main>
      <SiteFooter city="vinnytsia" />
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
