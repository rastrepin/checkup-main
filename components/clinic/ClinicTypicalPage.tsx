// Збірка сторінки клініки основного домену (/ukr/<клініка>) для типових сторінок і сторінок «лайт» (правило Ігоря 23.12.2026).
// Розділи і порядок – як у R+ (app/ukr/rplus) і Дубровського; розділ виводиться, лише коли він є в content/clinics/<slug>.md
// (лікарі – коли вони є в <slug>.data.json, програми – коли їх передала сторінка). «Лайт» = без лікарів і програм.
// Тексти – лише з .md. Нових візуальних елементів немає: Section, Hero і блоки components/clinic/*.

import type { ReactNode } from 'react';
import Image from 'next/image';
import Header from '@/components/frame/Header';
import Hero from '@/components/frame/Hero';
import Section from '@/components/frame/Section';
import GeoBlock from '@/components/frame/GeoBlock';
import { StageScale } from '@/components/frame/TextBlocks';
import CtaBanner from '@/components/frame/CtaBanner';
import SiteFooter from '@/components/frame/SiteFooter';
import { ButtonLink } from '@/components/frame/Button';
import BookingFlow, { BookCta, type BranchLite } from '@/components/city/BookingFlow';
import StickyMobileCta from '@/components/program-page/StickyMobileCta';
import ClinicBranchCard from '@/components/clinic/ClinicBranchCard';
import ClinicProgramList, { type ClinicProgramListItem } from '@/components/clinic/ClinicProgramList';
import ClinicDoctorsBySpecialty from '@/components/clinic/ClinicDoctorsBySpecialty';
import { ClinicSectionHeading, ClinicParagraphs, ClinicQuote, ClinicInfoGrid } from '@/components/clinic/ClinicText';
import type { ClinicContent, ClinicData, ClinicSection } from '@/lib/clinics/content';
import { formatPrice } from '@/lib/format/price';
import { SITE_URL } from '@/lib/seo/approved-routes';
import type { CheckupProgram } from '@/lib/types';

export interface ClinicTypicalPageProps {
  content: ClinicContent;
  data: ClinicData;
  /** Назва клініки: хлібні крихти, розмітка, рядок адрес. */
  name: string;
  city: {
    /** Значення city у заявці і слаг міста в шапці й підвалі, якщо hasNav. */
    slug: string;
    name: string;
    /** Напис хлібної крихти: «Check-up у Полтаві». */
    hubLabel: string;
    hubHref: string;
    /** false – меню міста в шапці ще немає (хаб на Tilda): шапка і підвал без міста. */
    hasNav: boolean;
  };
  eyebrow: string;
  heroPhoto: { src: string; w: number; h: number; alt: string };
  /** Адреси для розмітки: одна філія – сама клініка, кілька – department. */
  locations: { name: string; street: string; hours: string[] }[];
  programs?: { program: CheckupProgram; item: ClinicProgramListItem }[];
  bookingBranches: BranchLite[];
  /** Порожні – клініки ще немає в базі: заявка йде в контрольний чат. */
  clinicId: string;
  clinicSlug: string;
}

function Heading({ s }: { s: ClinicSection }) {
  return (
    <div className="max-w-[720px]">
      <ClinicSectionHeading>{s.title}</ClinicSectionHeading>
      <ClinicQuote text={s.quote?.text} author={s.quote?.author} />
      <ClinicParagraphs items={s.paragraphs} />
    </div>
  );
}

export default function ClinicTypicalPage({ content, data, name, city, eyebrow, heroPhoto, locations, programs = [], bookingBranches, clinicId, clinicSlug }: ClinicTypicalPageProps) {
  const S = content.sections;
  const url = `${SITE_URL}/ukr/${content.front.slug}`;
  const nav = city.hasNav ? city.slug : null;
  const prices = programs.map((p) => p.item.price).filter((n): n is number => n != null);
  const addressOf = (street: string) => ({ '@type': 'PostalAddress', streetAddress: street, addressLocality: city.name, addressCountry: 'UA' });

  const jsonLd = {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'MedicalClinic',
        '@id': `${url}#clinic`,
        name,
        url,
        description: content.front.description,
        image: `${SITE_URL}${heroPhoto.src}`,
        address: addressOf(locations[0].street),
        openingHours: locations[0].hours,
        ...(locations.length > 1
          ? { department: locations.map((l) => ({ '@type': 'MedicalClinic', name: l.name, address: addressOf(l.street), openingHours: l.hours })) }
          : {}),
        ...(prices.length
          ? {
              hasOfferCatalog: {
                '@type': 'OfferCatalog',
                name: S.programs?.title,
                itemListElement: programs
                  .filter((p) => p.item.price != null)
                  .map((p) => ({ '@type': 'Offer', itemOffered: { '@type': 'MedicalProcedure', name: p.item.title }, price: p.item.price, priceCurrency: 'UAH' })),
              },
            }
          : {}),
      },
      {
        '@type': 'BreadcrumbList',
        itemListElement: [
          { '@type': 'ListItem', position: 1, name: city.hubLabel, item: `${SITE_URL}${city.hubHref}` },
          { '@type': 'ListItem', position: 2, name, item: url },
        ],
      },
    ],
  };

  // Фон секцій чергується (ui-kit §6.4), тому тон рахуємо за тим, які розділи є.
  const blocks: ((tone: 'white' | 'muted') => ReactNode)[] = [];
  if (S.intro) {
    blocks.push((tone) => (
      <Section key="intro" tone={tone} width="read" id="pro-kliniku">
        <ClinicSectionHeading>{S.intro.title}</ClinicSectionHeading>
        <ClinicParagraphs items={S.intro.paragraphs} />
        <ClinicQuote text={S.intro.quote?.text} author={S.intro.quote?.author} />
      </Section>
    ));
  }
  if (S.doctors && data.doctors.length > 0) {
    blocks.push((tone) => (
      <Section key="doctors" tone={tone} id="likari">
        <Heading s={S.doctors} />
        <ClinicDoctorsBySpecialty doctors={data.doctors} price={(n) => formatPrice(n)} />
      </Section>
    ));
  }
  if (S.programs && programs.length > 0) {
    blocks.push((tone) => (
      <Section key="programs" tone={tone} width="read" id="prohramy">
        <ClinicSectionHeading>{S.programs.title}</ClinicSectionHeading>
        <ClinicParagraphs items={S.programs.paragraphs} />
        <ClinicProgramList items={programs.map((p) => p.item)} />
      </Section>
    ));
  }
  if (S.steps) {
    blocks.push((tone) => (
      <Section key="steps" tone={tone} width="read" id="yak-prokhodyt">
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
    ));
  }
  if (S.services) {
    blocks.push((tone) => (
      <Section key="services" tone={tone} id="posluhy">
        <Heading s={S.services} />
        <ClinicInfoGrid items={S.services.items} />
      </Section>
    ));
  }
  if (S.branches) {
    blocks.push((tone) => (
      <Section key="branches" tone={tone} id="filii">
        <ClinicSectionHeading>{S.branches.title}</ClinicSectionHeading>
        <div className="mt-[var(--space-block)] grid gap-[var(--space-grid)] md:grid-cols-2">
          {S.branches.items.map((b) => (
            <ClinicBranchCard key={b.title} title={b.title} address={b.fields['адреса']} hours={b.fields['графік']} photo={data.branch_photos?.[b.title]}>
              {b.paragraphs.map((p) => (
                <p key={p} className="mt-3 text-[14px] text-text-secondary leading-relaxed">
                  {p}
                </p>
              ))}
            </ClinicBranchCard>
          ))}
        </div>
      </Section>
    ));
  }
  const toneOf = (i: number) => (i % 2 === 0 ? 'white' : 'muted') as 'white' | 'muted';

  return (
    <div>
      <Header city={nav} tone="dark" />
      <main className="text-ink">
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
        <Hero
          id="hero"
          tone="dark"
          breadcrumbs={
            <nav aria-label="Breadcrumb">
              <a href={city.hubHref}>{city.hubLabel}</a>
              <span className="mx-1.5">/</span>
              <span aria-current="page">{name}</span>
            </nav>
          }
          eyebrow={eyebrow}
          h1={S.hero.title}
          lead={S.hero.paragraphs[0]}
          cta={
            prices.length > 0 ? (
              <ButtonLink href="#prohramy" variant="hero" size="lg" className="w-full lg:w-auto">
                Обрати програму
              </ButtonLink>
            ) : (
              <BookCta sourceCta="clinic_hero" variant="hero" label="Записатися на консультацію" className="w-full lg:w-auto" />
            )
          }
          aside={
            <Image
              src={heroPhoto.src}
              alt={heroPhoto.alt}
              width={heroPhoto.w}
              height={heroPhoto.h}
              priority
              sizes="(min-width: 1024px) 520px, 100vw"
              className="hidden lg:block w-full h-auto rounded-[var(--radius-lg)]"
            />
          }
        />
        {blocks.map((b, i) => b(toneOf(i)))}
        <GeoBlock tone={toneOf(blocks.length)} paragraphs={[`${name}, ${city.name}`]} addresses={S.branches?.items.map((b) => b.fields['адреса']).filter(Boolean) ?? []} />
        <CtaBanner id="zapys" h2={S.form.title} cta={<BookCta sourceCta="clinic_form" label="Записатися на консультацію" className="w-full sm:w-auto" />} />
      </main>
      <SiteFooter city={nav} />
      {prices.length > 0 ? (
        <StickyMobileCta
          programNameShort={`${programs.length} програм, ціна від`}
          price={Math.min(...prices)}
          sourceCta="clinic_sticky"
          revealAfterId="hero"
          hideWhenVisibleId={['prohramy', 'zapys']}
          labels={{ book: 'Обрати програму' }}
        />
      ) : (
        <StickyMobileCta programNameShort={name} sourceCta="clinic_sticky" revealAfterId="hero" hideWhenVisibleId="zapys" />
      )}
      <BookingFlow programs={programs.map((p) => p.program)} branches={bookingBranches} clinicId={clinicId} clinicSlug={clinicSlug} city={city.slug} />
    </div>
  );
}
