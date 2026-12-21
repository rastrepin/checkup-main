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
import { ClinicSectionHeading, ClinicParagraphs, ClinicQuote, ClinicInfoGrid } from '@/components/clinic/ClinicText';
import { readClinic, readClinicData } from '@/lib/clinics/content';
import { fetchProgramComposition, type ProgramComposition } from '@/lib/programs/composition';
import { formatPrice } from '@/lib/format/price';
import { db } from '@/lib/supabase';
import { loadCheckupBranches } from '@/lib/clinics/checkup-branches';
import { SITE_URL } from '@/lib/seo/approved-routes';
import { INDEX_ROBOTS } from '@/lib/seo/robots';
import type { CheckupProgram } from '@/lib/types';

// Сторінка клініки на основному домені: R+ Medical Network, Київ (SEO-INTENT-MAP §4б; зразок – MED OK, /ukr/medok).
// Крок 1 (правило двох кроків): тексти Tilda дослівно – content/clinics/rplus.md; лікарі – знімок каталогу Tilda
// (content/clinics/rplus.data.json, store 990348928041). Програми – з бази (checkup_programs R+, ціни сайту
// rplus.com.ua 19.12), ті самі, що в каталогах Києва. Запис – BookingFlow з програмами клініки; каналу в клініки
// немає → контрольний чат. Перемикання = адреса в approved-routes.json; до того – чернетка (?drafts=1 на прев'ю).

export const revalidate = 3600;

const SLUG = 'rplus';
const URL = `${SITE_URL}/ukr/${SLUG}`;
const CITY = 'kyiv';

const c = readClinic('rplus');
const data = readClinicData('rplus');
const S = c.sections;
const CLINIC_SLUG = c.front.clinic_slug;
const CLINIC_ID = '0ce22f87-7fd6-4dcd-99fd-3c2793c6c8d9';
const OG_IMAGE = '/assets/clinics/rplus/ipodrom.jpg';

const BRANCH_DETAILS = ['медичні напрямки', 'діагностика'];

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
    images: [{ url: `${SITE_URL}${OG_IMAGE}`, width: 752, height: 501 }],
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
      list.map((p) => fetchProgramComposition(p.id, { programName: p.name_ua, clinicName: 'R+ Medical Network' }, p.composition)),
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

// Перелінковка (SEO): програма → вікова сторінка Києва, де вона стоїть поруч з програмами інших клінік
// (platform_program_offers R+, перевірено 21.12). Формула тексту – як у DENIS (Ігор 20.12, «2а»).
const COMPARE: Record<string, { href: string; label: string }> = {
  'zhinka-20-rplus': { href: '/ukr/female-checkup/do-30-rokiv/kiev', label: 'Чекап для жінок до 30 років у Києві' },
  'zhinka-30-rplus': { href: '/ukr/female-checkup/do-40-rokiv/kiev', label: 'Чекап для жінок 30–40 років у Києві' },
  'cholovik-20-rplus': { href: '/ukr/male-checkup/do-30-rokiv/kiev', label: 'Чекап для чоловіків до 30 років у Києві' },
  'cholovik-30-rplus': { href: '/ukr/male-checkup/do-40-rokiv/kiev', label: 'Чекап для чоловіків 30–40 років у Києві' },
  'cholovik-40-rplus': { href: '/ukr/male-checkup/40-50-rokiv/kiev', label: 'Чекап для чоловіків 40–50 років у Києві' },
  'cholovik-50-rplus': { href: '/ukr/male-checkup/vid-50-rokiv/kiev', label: 'Чекап для чоловіків від 50 років у Києві' },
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
        name: 'R+ Medical Network',
        url: URL,
        description: c.front.description,
        image: `${SITE_URL}${OG_IMAGE}`,
        address: { '@type': 'PostalAddress', streetAddress: 'вул. Василя Касіяна, 2/1', addressLocality: 'Київ', addressCountry: 'UA' },
        geo: { '@type': 'GeoCoordinates', latitude: 50.3792877, longitude: 30.4615944 },
        openingHours: ['Mo-Sa 08:00-20:00', 'Su 08:00-18:00'],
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
          { '@type': 'ListItem', position: 2, name: 'R+ Medical Network', item: URL },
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
              <span aria-current="page">R+ Medical Network</span>
            </nav>
          }
          eyebrow="Клініка в Києві"
          h1={hero.title}
          lead={hero.paragraphs[0]}
          cta={<ButtonLink href="#prohramy" variant="hero" size="lg" className="w-full lg:w-auto">Обрати програму</ButtonLink>}
          aside={
            <Image
              src={OG_IMAGE}
              alt="Клініка R+ Medical Network на Іподромі, Київ"
              width={752}
              height={501}
              priority
              sizes="(min-width: 1024px) 520px, 100vw"
              className="hidden lg:block w-full h-auto rounded-[var(--radius-lg)]"
            />
          }
        />

        <Section tone="white" width="read" id="pro-kliniku">
          <ClinicSectionHeading>{S.intro.title}</ClinicSectionHeading>
          <ClinicParagraphs items={S.intro.paragraphs} />
          <ClinicQuote text={S.intro.quote?.text} author={S.intro.quote?.author} />
        </Section>

        <Section tone="muted" width="read" id="prohramy">
          <ClinicSectionHeading>{S.programs.title}</ClinicSectionHeading>
          <ClinicParagraphs items={S.programs.paragraphs} />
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

        <Section tone="white" id="diahnostyka">
          <div className="max-w-[720px]">
          <ClinicSectionHeading>{S.diagnostics.title}</ClinicSectionHeading>
          <ClinicQuote text={S.diagnostics.quote?.text} author={S.diagnostics.quote?.author} />
          <ClinicParagraphs items={S.diagnostics.paragraphs} />
          </div>
          <ClinicInfoGrid items={S.diagnostics.items} />
        </Section>

        <Section tone="muted" id="servis">
          <div className="max-w-[720px]">
          <ClinicSectionHeading>{S.service.title}</ClinicSectionHeading>
          <ClinicParagraphs items={S.service.paragraphs} />
          </div>
          <ClinicInfoGrid items={S.service.items} />
        </Section>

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

        <GeoBlock tone="muted" paragraphs={['R+ Medical Network, Київ']} addresses={addresses} />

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
