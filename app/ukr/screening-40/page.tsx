import type { Metadata } from 'next';
import Header from '@/components/frame/Header';
import Hero from '@/components/frame/Hero';
import Section from '@/components/frame/Section';
import Accordion from '@/components/frame/Accordion';
import CtaBanner from '@/components/frame/CtaBanner';
import SiteFooter from '@/components/frame/SiteFooter';
import { ButtonLink } from '@/components/frame/Button';
import { CheckList, InfoCard, Lead, Note, StageScale } from '@/components/frame/TextBlocks';
import { ClinicSectionHeading as H2, ClinicParagraphs } from '@/components/clinic/ClinicText';
import InPageNav from '@/components/shared/InPageNav';
import StickyMobileCta from '@/components/program-page/StickyMobileCta';
import ScreeningRequest, { ScreeningCta, type ScreeningPlace } from '@/components/screening/ScreeningRequest';
import { readClinic, type ClinicSection } from '@/lib/clinics/content';
import {
  REGISTRY_DATE,
  REGISTRY_URL,
  SCREENING_CITIES,
  SCREENING_SOURCES,
  SCREENING_STATUS,
  SCREENING_STATUS_TEXT,
  SCREENING_SUM,
  branchFeatures,
} from '@/lib/screening/screening-40';
import { SITE_URL, isApprovedRoute } from '@/lib/seo/approved-routes';
import { INDEX_ROBOTS } from '@/lib/seo/robots';

// Сторінка програми «Скринінг здоров'я 40+» (рішення Ігоря 21.12.2026): одна сторінка на всі міста, з клініками-партнерами,
// які є в реєстрі МОЗ. На сторінках чекапів програми не згадуємо. Тексти – content/screening/screening-40.md,
// заклади, статус програми і джерела – lib/screening/screening-40.ts.

const URL = `${SITE_URL}/ukr/screening-40`;

const raw = readClinic('screening-40', 'content/screening');
const fill = (s: string) => s.replaceAll('{sum}', SCREENING_SUM).replaceAll('{registry_date}', REGISTRY_DATE);
const S = JSON.parse(fill(JSON.stringify(raw.sections))) as Record<string, ClinicSection>;
const TITLE = raw.front.title;
const DESCRIPTION = fill(raw.front.description);

export const metadata: Metadata = {
  title: { absolute: TITLE },
  description: DESCRIPTION,
  robots: INDEX_ROBOTS,
  alternates: { canonical: URL },
  openGraph: { title: TITLE, description: DESCRIPTION, url: URL, locale: 'uk_UA', type: 'website' },
};

const NAV = [
  { id: 'yak-proity', label: 'Як пройти' },
  { id: 'khto', label: 'Хто має право' },
  { id: 'shcho-vkhodyt', label: 'Що входить' },
  { id: 'kliniky', label: 'Клініки' },
  { id: 'pidhotovka', label: 'Що взяти' },
  { id: 'mezhi', label: 'Чого не перевіряє' },
  { id: 'rezultaty', label: 'Після скринінгу' },
  { id: 'pytannia', label: 'Запитання' },
];

/** Довідкові сторінки обстежень, яких немає в програмі. */
const RELATED = [
  { href: '/ukr/screening/mamografiia', label: 'Мамографія' },
  { href: '/ukr/screening/pap-test', label: 'ПАП-тест' },
  { href: '/ukr/screening/psa', label: 'ПСА' },
];

const LINK = 'inline-flex items-center min-h-11 text-[15px] font-semibold text-link hover:underline underline-offset-[3px]';

const places: ScreeningPlace[] = SCREENING_CITIES.flatMap((city) =>
  city.clinics.flatMap((clinic) =>
    clinic.branches.map((b, i) => ({
      key: `${clinic.key}:${i}`,
      clinicName: clinic.name,
      address: [b.locality, b.address].filter(Boolean).join(', '),
      citySlug: city.slug,
      cityName: city.name,
      clinicSlug: b.clinicSlug,
      clinicId: b.clinicId,
      branchId: b.branchId ?? null,
    })),
  ),
);

export default function Page() {
  const status = SCREENING_STATUS_TEXT[SCREENING_STATUS.state];

  const jsonLd = {
    '@context': 'https://schema.org',
    '@graph': [
      { '@type': 'MedicalWebPage', '@id': `${URL}#page`, name: S.hero.title, url: URL, description: DESCRIPTION, inLanguage: 'uk', dateModified: raw.front.updated.split('.').reverse().join('-') },
      {
        '@type': 'BreadcrumbList',
        itemListElement: [
          { '@type': 'ListItem', position: 1, name: 'check-up.in.ua', item: `${SITE_URL}/ukr` },
          { '@type': 'ListItem', position: 2, name: "Скринінг здоров'я 40+", item: URL },
        ],
      },
      {
        '@type': 'FAQPage',
        mainEntity: S.faq.items.map((q) => ({ '@type': 'Question', name: q.title, acceptedAnswer: { '@type': 'Answer', text: q.paragraphs.join(' ') } })),
      },
      {
        '@type': 'ItemList',
        name: S.clinics.title,
        itemListElement: SCREENING_CITIES.flatMap((city) => city.clinics.flatMap((c) => c.branches.map((b) => ({ city, c, b })))).map(({ city, c, b }, i) => ({
          '@type': 'ListItem',
          position: i + 1,
          item: {
            '@type': 'MedicalClinic',
            name: c.name,
            address: { '@type': 'PostalAddress', streetAddress: b.address, addressLocality: b.locality ?? city.name, addressCountry: 'UA' },
          },
        })),
      },
    ],
  };

  return (
    <>
      <Header city={null} tone="light" />
      <main className="text-ink">
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
        <Hero
          tone="light"
          h1Size="clamp(30px, 4.4vw, 54px)"
          breadcrumbs={
            <nav aria-label="Breadcrumb">
              <a href="/ukr">check-up.in.ua</a>
              <span className="mx-1.5">/</span>
              <span aria-current="page">Скринінг здоров&apos;я 40+</span>
            </nav>
          }
          eyebrow="Державна програма"
          h1={S.hero.title}
          lead={S.hero.paragraphs[0]}
          summary={
            <>
              <p className="font-bold text-ink">{status.title}</p>
              <p className="mt-2 text-[15px] text-text-secondary leading-relaxed">{status.text}</p>
              <p className="mt-2 text-[13px] text-text-secondary">Станом на {SCREENING_STATUS.checkedAt}</p>
            </>
          }
          cta={
            <>
              <ScreeningCta label="Залишити заявку" sourceCta="screening_hero" className="w-full sm:w-auto" />
              <ButtonLink href="#kliniky" variant="secondary" size="lg" className="w-full sm:w-auto">
                Клініки й адреси
              </ButtonLink>
            </>
          }
          reassurance={S.hero.paragraphs[1]}
        />
        <InPageNav items={NAV} />

        <Section tone="white" width="read" id="yak-proity">
          <H2>{S.steps.title}</H2>
          <Lead>{S.steps.paragraphs[0]}</Lead>
          <StageScale
            items={S.steps.items.map((it, i) => [
              String(i + 1),
              <span key={it.title}>
                <span className="block font-bold">{it.title}</span>
                <span className="block mt-1 text-text-secondary">{it.paragraphs.join(' ')}</span>
              </span>,
            ])}
          />
        </Section>

        <Section tone="muted" id="khto">
          <H2>{S.who.title}</H2>
          <CheckList items={S.who.list} />
          <div className="max-w-[720px]">
            <ClinicParagraphs items={S.who.paragraphs} />
          </div>
        </Section>

        <Section tone="white" id="shcho-vkhodyt">
          <H2>{S.includes.title}</H2>
          <div className="max-w-[720px]">
            <Lead>{S.includes.paragraphs[0]}</Lead>
          </div>
          <div className="mt-[var(--space-block)] grid gap-[var(--space-grid)] md:grid-cols-2">
            {S.includes.items.map((it) => (
              <InfoCard key={it.title} title={it.title}>
                <Bullets items={it.list} />
              </InfoCard>
            ))}
          </div>
        </Section>

        <Section tone="muted" id="kliniky">
          <H2>{S.clinics.title}</H2>
          <div className="max-w-[720px]">
            <Lead>{S.clinics.paragraphs[0]}</Lead>
          </div>
          <nav aria-label="Міста" className="mt-6 flex flex-wrap gap-2">
            {SCREENING_CITIES.map((c) => (
              <a key={c.slug} href={`#${c.slug}`} className="inline-flex items-center min-h-11 px-4 rounded-[var(--radius-pill)] border border-[var(--border-strong)] bg-white text-[15px] font-medium text-link hover:bg-brand-primary-soft">
                {c.name}
              </a>
            ))}
          </nav>
          {SCREENING_CITIES.map((city) => (
            <div key={city.slug} id={city.slug} className="scroll-mt-24 mt-[var(--space-block)]">
              <h3 className="text-[20px] lg:text-[22px] font-bold text-ink">{city.name}</h3>
              <ul className="mt-4 grid gap-[var(--space-grid)] md:grid-cols-2">
                {city.clinics.map((clinic) => (
                  <li key={clinic.key} className="flex flex-col bg-white border border-[var(--border)] rounded-[var(--radius-lg)] p-[var(--space-card)]">
                    <h4 className="text-[19px] font-bold leading-snug text-ink">{clinic.name}</h4>
                    <p className="mt-2 self-start rounded-[var(--radius-sm)] bg-bg-subtle px-2.5 py-1 text-[13px] font-semibold text-ink">Партнер платформи</p>
                    <ul className="mt-4 mb-5 space-y-3">
                      {clinic.branches.map((b) => {
                        const features = branchFeatures(b);
                        return (
                          <li key={b.address} className="leading-snug">
                            <span className="text-ink">{[b.locality, b.address].filter(Boolean).join(', ')}</span>
                            {features.length > 0 && <span className="block mt-1 text-[14px] text-text-secondary">{features.join(' · ')}</span>}
                          </li>
                        );
                      })}
                    </ul>
                    <ScreeningCta
                      label="Залишити заявку"
                      ariaLabel={`Залишити заявку: ${clinic.name}, ${city.name}`}
                      sourceCta="screening_card"
                      placeKey={`${clinic.key}:0`}
                      variant="secondary"
                      className="mt-auto w-full"
                    />
                  </li>
                ))}
              </ul>
            </div>
          ))}
          <div className="max-w-[720px] mt-[var(--space-block)]">
            <p className="text-text-secondary leading-relaxed">{S.clinics.paragraphs[1]}</p>
            <a href={REGISTRY_URL} target="_blank" rel="noopener" className={LINK}>
              Перелік закладів на сайті програми
            </a>
          </div>
        </Section>

        <Section tone="white" id="pidhotovka">
          <H2>{S.prepare.title}</H2>
          <CheckList items={S.prepare.list} />
          <div className="max-w-[720px]">
            <ClinicParagraphs items={S.prepare.paragraphs} />
          </div>
        </Section>

        <Section tone="muted" width="read" id="mezhi">
          <H2>{S.limits.title}</H2>
          <Lead>{S.limits.paragraphs[0]}</Lead>
          <h3 className="mt-6 text-[19px] font-bold text-ink">{S.limits.items[0].title}</h3>
          <div className="mt-3">
            <Bullets items={S.limits.items[0].list} />
          </div>
          <ClinicParagraphs items={S.limits.items[0].paragraphs} />
          <p className="mt-2 flex flex-wrap gap-x-6">
            {RELATED.map((r) => (
              <a key={r.href} href={r.href} className={LINK}>
                {r.label}
              </a>
            ))}
          </p>
        </Section>

        <Section tone="white" width="read" id="rezultaty">
          <H2>{S.results.title}</H2>
          <Lead>{S.results.paragraphs[0]}</Lead>
          {S.results.items.map((it) => (
            <div key={it.title} className="mt-6">
              <h3 className="text-[19px] font-bold text-ink">{it.title}</h3>
              <p className="mt-2 text-text-secondary leading-relaxed">{it.paragraphs.join(' ')}</p>
            </div>
          ))}
          <p className="mt-2 flex flex-wrap gap-x-6">
            {SCREENING_CITIES.filter((c) => isApprovedRoute(c.hub)).map((c) => (
              <a key={c.slug} href={c.hub} className={LINK}>
                Обстеження {c.inCity}
              </a>
            ))}
          </p>
        </Section>

        <Section tone="muted" width="read" id="pytannia">
          <H2>{S.faq.title}</H2>
          <div className="mt-6 border-b border-section-border">
            {S.faq.items.map((q, i) => (
              <Accordion key={q.title} summary={q.title} as="h3" defaultOpen={i === 0}>
                {q.paragraphs.map((p) => (
                  <p key={p}>{p}</p>
                ))}
              </Accordion>
            ))}
          </div>
        </Section>

        <CtaBanner
          id="zayavka"
          h2={S.final.title}
          text={<p>{S.final.paragraphs[0]}</p>}
          cta={<ScreeningCta label="Залишити заявку" sourceCta="screening_final" className="w-full sm:w-auto" />}
          caption={S.hero.paragraphs[1]}
        />

        <Section tone="muted" width="read" id="dzherela">
          <H2>{S.sources.title}</H2>
          <ol className="mt-4 space-y-3 list-decimal pl-5 text-[14px] text-text-secondary leading-relaxed">
            {SCREENING_SOURCES.map((s) => (
              <li key={s.text}>
                {s.url ? (
                  <a href={s.url} target="_blank" rel="noopener" className="text-link underline hover:no-underline">
                    {s.text}
                  </a>
                ) : (
                  s.text
                )}
              </li>
            ))}
          </ol>
          <Note>Оновлено {raw.front.updated}</Note>
        </Section>
      </main>
      <SiteFooter city={null} stickyPad />
      <StickyMobileCta revealAfterId="hero" zoneId="kliniky" browseOnly labels={{ browse: 'Обрати клініку' }} />
      <ScreeningRequest places={places} note={status.formNote} leadNote={status.leadNote} />
    </>
  );
}

function Bullets({ items }: { items: string[] }) {
  return (
    <ul className="space-y-2 list-disc pl-5 text-text-secondary leading-relaxed marker:text-link">
      {items.map((it) => (
        <li key={it}>{it}</li>
      ))}
    </ul>
  );
}
