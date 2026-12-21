import type { Metadata } from 'next';
import Image from 'next/image';
import Header from '@/components/frame/Header';
import Hero from '@/components/frame/Hero';
import Section from '@/components/frame/Section';
import GeoBlock from '@/components/frame/GeoBlock';
import CtaBanner from '@/components/frame/CtaBanner';
import SiteFooter from '@/components/frame/SiteFooter';
import { ButtonLink } from '@/components/frame/Button';
import { Lead, StageScale } from '@/components/frame/TextBlocks';
import { countText } from '@/components/frame/ProgramCard';
import BookingFlow, { BookCta } from '@/components/city/BookingFlow';
import StickyMobileCta from '@/components/program-page/StickyMobileCta';
import ClinicBranchCard from '@/components/clinic/ClinicBranchCard';
import ClinicProgramList from '@/components/clinic/ClinicProgramList';
import ClinicDoctorsBySpecialty from '@/components/clinic/ClinicDoctorsBySpecialty';
import { ClinicSectionHeading, ClinicParagraphs, ClinicInfoGrid } from '@/components/clinic/ClinicText';
import { readClinic, readClinicData } from '@/lib/clinics/content';
import { fetchProgramComposition, type ProgramComposition } from '@/lib/programs/composition';
import { formatPrice } from '@/lib/format/price';
import { db } from '@/lib/supabase';
import { loadCheckupBranches } from '@/lib/clinics/checkup-branches';
import { SITE_URL } from '@/lib/seo/approved-routes';
import { INDEX_ROBOTS } from '@/lib/seo/robots';
import type { CheckupProgram } from '@/lib/types';

// Сторінка клініки на основному домені: TOP Clinic DENIS, Київ (SEO-INTENT-MAP §4б; зразок – Файна, /ukr/fajna-clinic).
// Крок 1 (правило двох кроків): тексти Tilda дослівно – content/clinics/denis.md; лікарі – знімок каталогу Tilda
// (content/clinics/denis.data.json), картки ведуть на свої сторінки Tilda /ukr/doctors/kyiv/tproduct/….
// Програми – з бази (checkup_programs DENIS, ціни сайту клініки 19.12; рішення Ігоря 19.12 «лише програми з сайтів клінік»),
// ті самі, що в каталогах Києва. Запис – BookingFlow з програмами клініки; каналу в клініки немає → контрольний чат.
// Перемикання = злиття в main з адресою в approved-routes.json; до того – чернетка (?drafts=1 на прев'ю).

export const revalidate = 3600;

const SLUG = 'top-clinic-denis';
const URL = `${SITE_URL}/ukr/${SLUG}`;
const CITY = 'kyiv';

const c = readClinic('denis');
const data = readClinicData('denis');
const S = c.sections;
const CLINIC_SLUG = c.front.clinic_slug;
const CLINIC_ID = '9041878d-af76-423c-b76a-0d622dc4c7f3';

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
    images: [{ url: `${SITE_URL}/assets/clinics/denis/top-clinic-denis.jpg`, width: 600, height: 400 }],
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
      list.map((p) => fetchProgramComposition(p.id, { programName: p.name_ua, clinicName: 'TOP Clinic DENIS' }, p.composition)),
    );
    return list.map((program, i) => ({ program, composition: comps[i] }));
  } catch {
    return [];
  }
}

/** «1 консультація · 3 обстеження · 11 аналізів» – лічильники складу з бази, як у каталогах міст. */
function countsLine(c: ProgramComposition): string | undefined {
  const parts = [
    ...(c.counts.consultations > 0 ? [countText(c.counts.consultations, ['консультація', 'консультації', 'консультацій'])] : []),
    ...(c.counts.diagnostics > 0 ? [countText(c.counts.diagnostics, ['обстеження', 'обстеження', 'обстежень'])] : []),
    ...(c.counts.analyses > 0 ? [countText(c.counts.analyses, ['аналіз', 'аналізи', 'аналізів'])] : []),
  ];
  return parts.length ? parts.join(' · ') : undefined;
}

// Перелінковка (SEO): програма → вікова сторінка Києва, де вона стоїть поруч з програмами інших клінік
// (platform_program_offers DENIS, перевірено 20.12). Кардіочекапи вікової сторінки не мають – без посилання.
const COMPARE: Record<string, { href: string; label: string }> = {
  'zhinky-do-40-denis': { href: '/ukr/female-checkup/do-40-rokiv/kiev', label: 'Чекап для жінок 30–40 років у Києві' },
  'zhinky-vid-40-denis': { href: '/ukr/female-checkup/40-50-rokiv/kiev', label: 'Чекап для жінок 40–50 років у Києві' },
  'zhinky-maksi-vid-40-denis': { href: '/ukr/female-checkup/40-50-rokiv/kiev', label: 'Чекап для жінок 40–50 років у Києві' },
  'cholovik-do-40-denis': { href: '/ukr/male-checkup/do-40-rokiv/kiev', label: 'Чекап для чоловіків 30–40 років у Києві' },
  'cholovik-40-50-denis': { href: '/ukr/male-checkup/40-50-rokiv/kiev', label: 'Чекап для чоловіків 40–50 років у Києві' },
  'cholovik-vid-50-denis': { href: '/ukr/male-checkup/vid-50-rokiv/kiev', label: 'Чекап для чоловіків від 50 років у Києві' },
  'cholovik-maksi-vid-50-denis': { href: '/ukr/male-checkup/vid-50-rokiv/kiev', label: 'Чекап для чоловіків від 50 років у Києві' },
};

const payable = (p: CheckupProgram) => p.price_discount ?? p.price_regular ?? null;

export default async function Page() {
  const bookingBranches = await loadCheckupBranches(CLINIC_ID);
  const programs = await loadPrograms();
  const hero = S.hero;
  const branch = S.branches.items[0];
  const address = branch.fields['адреса'];
  const [heroPhoto, ...gallery] = data.gallery ?? [];
  const prices = programs.map((r) => payable(r.program)).filter((n): n is number => n != null);

  const jsonLd = {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'MedicalClinic',
        '@id': `${URL}#clinic`,
        name: 'TOP Clinic DENIS',
        url: URL,
        description: c.front.description,
        ...(heroPhoto ? { image: `${SITE_URL}${heroPhoto.src}` } : {}),
        address: { '@type': 'PostalAddress', streetAddress: 'вул. Композитора Мейтуса, 5', addressLocality: 'Київ', addressCountry: 'UA' },
        geo: { '@type': 'GeoCoordinates', latitude: 50.386515, longitude: 30.462315 },
        openingHours: ['Mo-Sa 08:00-18:00', 'Su 09:00-16:00'],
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
          { '@type': 'ListItem', position: 2, name: 'TOP Clinic DENIS', item: URL },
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
              <span aria-current="page">TOP Clinic DENIS</span>
            </nav>
          }
          eyebrow="Клініка в Києві"
          h1={hero.title}
          lead={hero.paragraphs[0]}
          cta={<ButtonLink href="#prohramy" variant="hero" size="lg" className="w-full lg:w-auto">Обрати програму</ButtonLink>}
          aside={
            heroPhoto && (
              <Image
                src={heroPhoto.src}
                alt={heroPhoto.alt}
                width={heroPhoto.w}
                height={heroPhoto.h}
                priority
                sizes="(min-width: 1024px) 520px, 100vw"
                className="hidden lg:block w-full h-auto rounded-[var(--radius-lg)]"
              />
            )
          }
        />

        <Section tone="white" width="read" id="pro-kliniku">
          <ClinicSectionHeading>{S.about.title}</ClinicSectionHeading>
          <Lead>{S.about.paragraphs[0]}</Lead>
          <ClinicInfoGrid items={S.about.items} />
        </Section>

        <Section tone="muted" id="filiia">
          <ClinicSectionHeading>{S.branches.title}</ClinicSectionHeading>
          <div className="mt-[var(--space-block)] grid gap-[var(--space-grid)] md:grid-cols-2">
            <ClinicBranchCard title={branch.title} address={address} hours={branch.fields['графік']} photo={gallery[0]} details={[]}>
              <p className="mt-3 text-[15px] font-semibold text-ink">{S.capabilities.title}</p>
              <ul className="mt-2 list-disc pl-5 space-y-1 text-[15px] text-text-secondary leading-relaxed">
                {S.capabilities.list.map((l) => (
                  <li key={l}>{l}</li>
                ))}
              </ul>
              {S.capabilities.paragraphs.map((p) => (
                <p key={p} className="mt-3 text-[15px] text-text-secondary leading-relaxed">
                  {p}
                </p>
              ))}
            </ClinicBranchCard>
          </div>
        </Section>

        <Section tone="white" width="read" id="prohramy">
          <ClinicSectionHeading>{S.programs.title}</ClinicSectionHeading>
          <ClinicProgramList
            items={programs.map(({ program: p, composition }) => ({
              slug: p.slug,
              title: p.name_ua,
              intro: countsLine(composition),
              points: [composition.consultationsSummary, composition.instrumentalSummary, composition.labSummary].filter(Boolean),
              price: payable(p),
              priceOld: p.price_discount != null ? p.price_regular : null,
              compare: COMPARE[p.slug] ?? null,
            }))}
          />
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

        <Section tone="white" id="likari">
          <ClinicSectionHeading>{S.doctors.title}</ClinicSectionHeading>
          <ClinicDoctorsBySpecialty doctors={data.doctors} price={(n) => formatPrice(n)} />
        </Section>

        <Section tone="muted" id="mamolohiia">
          <div className="max-w-[720px]">
            <ClinicSectionHeading>{S.mammology.title}</ClinicSectionHeading>
            <ClinicParagraphs items={S.mammology.paragraphs} />
          </div>
          <ClinicInfoGrid items={S.mammology.items} />
        </Section>

        <GeoBlock tone="white" paragraphs={['TOP Clinic DENIS, Київ']} addresses={[address]} />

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
