// Сторінка клініки основного домену цілком (ui-kit §6.12а; зразок – R+, Дубровського, MED OK). Спільна для клінік Києва
// хвилі 23.12.2026: зміна тут – на всіх цих сторінках (рішення Ігоря 12.12: сторінки клінік – лише зі спільних компонентів).
// Тексти – content/clinics/<file>.md (Tilda або офіційний сайт клініки дослівно), дані – content/clinics/<file>.data.json.
// Два типи (правило Ігоря 23.12): «типова» – з лікарями і профілями /ukr/doctors/<slug>; «лайт» – коротка, без лікарів.
// Програми: clinic.dbPrograms – з бази (checkup_programs), інакше – data.programs (знімок Tilda або сайту клініки);
// немає ні тих, ні тих – розділу «Програми» немає, кнопки відкривають форму без програми.
// Порядок розділів – clinic.sections: 'programs' | 'doctors' | 'branches' | 'gallery' | 'steps' – свої блоки,
// решта ключів – текст розділу .md (з підрозділами ### – сітка карток). Фон розділів чергується.
// Каналу в клінік немає → заявки в контрольний чат. Перемикання = адреса в approved-routes.json.

import type { Metadata } from 'next';
import type { ReactNode } from 'react';
import Image from 'next/image';
import Header from '@/components/frame/Header';
import Hero from '@/components/frame/Hero';
import Section from '@/components/frame/Section';
import GeoBlock from '@/components/frame/GeoBlock';
import CtaBanner from '@/components/frame/CtaBanner';
import SiteFooter from '@/components/frame/SiteFooter';
import { StageScale } from '@/components/frame/TextBlocks';
import { ButtonLink } from '@/components/frame/Button';
import { countText } from '@/components/frame/ProgramCard';
import BookingFlow, { BookCta } from '@/components/city/BookingFlow';
import StickyMobileCta from '@/components/program-page/StickyMobileCta';
import ClinicBranchCard from '@/components/clinic/ClinicBranchCard';
import ClinicDoctorsBySpecialty from '@/components/clinic/ClinicDoctorsBySpecialty';
import ClinicGallery from '@/components/clinic/ClinicGallery';
import ClinicProgramList, { type ClinicProgramListItem } from '@/components/clinic/ClinicProgramList';
import { ClinicSectionHeading, ClinicParagraphs, ClinicQuote, ClinicInfoGrid } from '@/components/clinic/ClinicText';
import { readClinic, readClinicData, type ClinicPhoto, type ClinicProgram } from '@/lib/clinics/content';
import { loadCheckupBranches } from '@/lib/clinics/checkup-branches';
import { fetchProgramComposition, type ProgramComposition } from '@/lib/programs/composition';
import { formatPrice } from '@/lib/format/price';
import { db } from '@/lib/supabase';
import { SITE_URL } from '@/lib/seo/approved-routes';
import { INDEX_ROBOTS } from '@/lib/seo/robots';
import type { CheckupProgram } from '@/lib/types';

export interface ClinicPageConfig {
  /** Адреса сторінки: /ukr/<slug>. */
  slug: string;
  /** Ім'я файлів у content/clinics. */
  file: string;
  /** clinics.id; null – клініки ще немає в базі (заявка йде без clinic_id). */
  id: string | null;
  name: string;
  hero: ClinicPhoto;
  sections: string[];
  dbPrograms?: boolean;
  /** Для JSON-LD, коли адреса одна. Кілька філій – department з розділу branches. */
  geo?: { street: string; lat: number; lng: number };
  openingHours?: string[];
  /** Посилання під текстом hero-розділу: чекапи Києва (лайт). */
  links?: { href: string; label: string }[];
}

interface Item {
  item: ClinicProgramListItem;
  booking: CheckupProgram;
}

export function clinicMetadata(cfg: ClinicPageConfig): Metadata {
  const { front } = readClinic(cfg.file);
  const url = `${SITE_URL}/ukr/${cfg.slug}`;
  return {
    title: { absolute: front.title },
    description: front.description,
    robots: INDEX_ROBOTS,
    alternates: { canonical: url },
    openGraph: {
      title: front.title,
      description: front.description,
      url,
      locale: 'uk_UA',
      type: 'website',
      images: [{ url: `${SITE_URL}${cfg.hero.src}`, width: cfg.hero.w, height: cfg.hero.h }],
    },
  };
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

async function programsFromDb(cfg: ClinicPageConfig): Promise<Item[]> {
  try {
    const sb = db() as any;
    const { data: rows } = await sb
      .from('checkup_programs')
      .select('*')
      .eq('clinic_id', cfg.id)
      .eq('program_type', 'clinic')
      .eq('is_active', true)
      .order('sort_order', { ascending: true });
    return await Promise.all(
      ((rows ?? []) as CheckupProgram[]).map(async (p) => {
        const c = await fetchProgramComposition(p.id, { programName: p.name_ua, clinicName: cfg.name }, p.composition);
        return {
          booking: p,
          item: {
            slug: p.slug,
            title: p.name_ua,
            intro: countsLine(c),
            points: [c.consultationsSummary, c.instrumentalSummary, c.labSummary].filter(Boolean) as string[],
            price: payable(p),
            priceOld: p.price_discount != null && p.price_regular !== p.price_discount ? p.price_regular : null,
          },
        };
      }),
    );
  } catch {
    return [];
  }
}

/** Програм клініки в базі немає: мінімальний запис для форми з data.json (як на сторінці Файної). */
function programsFromData(cfg: ClinicPageConfig, list: ClinicProgram[]): Item[] {
  return list.map((p, i) => ({
    booking: {
      id: p.uid,
      clinic_id: cfg.id ?? '',
      slug: p.uid,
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
    } as CheckupProgram,
    item: {
      slug: p.uid,
      title: p.title,
      points: p.blocks.flatMap((b) => ('list' in b ? b.list : [])),
      price: p.price,
      priceOld: p.price_old ?? null,
    },
  }));
}

export default async function ClinicPage({ cfg }: { cfg: ClinicPageConfig }) {
  const { front, sections: S } = readClinic(cfg.file);
  const data = readClinicData(cfg.file);
  const url = `${SITE_URL}/ukr/${cfg.slug}`;
  const bookingBranches = cfg.id ? await loadCheckupBranches(cfg.id) : [];
  const programs = cfg.dbPrograms ? await programsFromDb(cfg) : programsFromData(cfg, data.programs);
  const prices = programs.map((p) => p.item.price).filter((n): n is number => n != null);
  const branches = S.branches.items;
  const addresses = branches.map((b) => b.fields['адреса']).filter(Boolean);
  const gallery = data.gallery ?? [];

  const jsonLd = {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'MedicalClinic',
        '@id': `${url}#clinic`,
        name: cfg.name,
        url,
        description: front.description,
        image: `${SITE_URL}${cfg.hero.src}`,
        ...(cfg.geo
          ? {
              address: { '@type': 'PostalAddress', streetAddress: cfg.geo.street, addressLocality: 'Київ', addressCountry: 'UA' },
              geo: { '@type': 'GeoCoordinates', latitude: cfg.geo.lat, longitude: cfg.geo.lng },
            }
          : {}),
        ...(cfg.openingHours ? { openingHours: cfg.openingHours } : {}),
        ...(branches.length > 1
          ? {
              department: branches.map((b) => ({
                '@type': 'MedicalClinic',
                name: b.title,
                address: { '@type': 'PostalAddress', streetAddress: b.fields['адреса'], addressLocality: 'Київ', addressCountry: 'UA' },
              })),
            }
          : {}),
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
          { '@type': 'ListItem', position: 1, name: 'Check-up в Києві', item: `${SITE_URL}/ukr/kiev` },
          { '@type': 'ListItem', position: 2, name: cfg.name, item: url },
        ],
      },
    ],
  };

  const blocks: Record<string, () => { wide?: boolean; id: string; node: ReactNode } | null> = {
    programs: () =>
      programs.length === 0
        ? null
        : { id: 'prohramy', node: <ClinicProgramList items={programs.map((p) => p.item)} /> },
    doctors: () => ({ id: 'likari', wide: true, node: <ClinicDoctorsBySpecialty doctors={data.doctors} price={(n) => formatPrice(n)} /> }),
    gallery: () => ({ id: 'prostir', wide: true, node: <ClinicGallery photos={gallery} initial={6} moreLabel={(n) => `Показати ще ${n} фото`} /> }),
    steps: () => ({
      id: 'yak-prokhodyt',
      node: (
        <StageScale
          items={S.steps.items.map((it, i) => [
            String(i + 1),
            <span key={it.title}>
              <span className="font-semibold">{it.title}.</span> {it.paragraphs.join(' ')}
            </span>,
          ])}
        />
      ),
    }),
    branches: () => ({
      id: 'filii',
      wide: true,
      node: (
        <div className="mt-[var(--space-block)] grid gap-[var(--space-grid)] md:grid-cols-2">
          {branches.map((b) => (
            <ClinicBranchCard key={b.title} title={b.title} address={b.fields['адреса']} hours={b.fields['графік']} photo={data.branch_photos?.[b.title]}>
              {b.paragraphs.map((p) => (
                <p key={p} className="mt-3 text-[14px] text-text-secondary leading-relaxed">
                  {p}
                </p>
              ))}
            </ClinicBranchCard>
          ))}
        </div>
      ),
    }),
  };

  const rendered = cfg.sections
    .map((key) => {
      const s = S[key];
      const block = blocks[key];
      const b = block ? block() : { id: key, wide: s.items.length > 0, node: s.items.length > 0 ? <ClinicInfoGrid items={s.items} /> : null };
      return b && s ? { key, s, ...b } : null;
    })
    .filter((x) => x != null);
  const tone = (i: number) => (i % 2 === 0 ? 'white' : 'muted');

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
              <span aria-current="page">{cfg.name}</span>
            </nav>
          }
          eyebrow="Клініка в Києві"
          h1={S.hero.title}
          lead={S.hero.paragraphs[0]}
          cta={
            programs.length > 0 ? (
              <ButtonLink href="#prohramy" variant="hero" size="lg" className="w-full lg:w-auto">Обрати програму</ButtonLink>
            ) : (
              <BookCta sourceCta="clinic_hero" label="Записатися" variant="hero" className="w-full lg:w-auto" />
            )
          }
          aside={
            <Image
              src={cfg.hero.src}
              alt={cfg.hero.alt}
              width={cfg.hero.w}
              height={cfg.hero.h}
              priority
              sizes="(min-width: 1024px) 520px, 100vw"
              className="hidden lg:block w-full h-auto rounded-[var(--radius-lg)]"
            />
          }
        />

        {rendered.map(({ key, s, id, wide, node }, i) => (
          <Section key={key} tone={tone(i)} width={wide ? undefined : 'read'} id={id}>
            <div className="max-w-[720px]">
              <ClinicSectionHeading>{s.title}</ClinicSectionHeading>
              {key !== 'steps' && <ClinicParagraphs items={s.paragraphs} />}
              <ClinicQuote text={s.quote?.text} author={s.quote?.author} />
            </div>
            {node}
          </Section>
        ))}

        {cfg.links && (
          <Section tone={tone(rendered.length)} width="read" id="chekapy-kyiv">
            <ClinicSectionHeading>{S.links.title}</ClinicSectionHeading>
            <ul className="mt-4">
              {cfg.links.map((l) => (
                <li key={l.href}>
                  <a href={l.href} className="inline-flex items-center min-h-12 text-[17px] text-link underline underline-offset-[3px]">
                    {l.label}
                  </a>
                </li>
              ))}
            </ul>
          </Section>
        )}

        <GeoBlock tone={tone(rendered.length + (cfg.links ? 1 : 0))} paragraphs={[`${cfg.name}, Київ`]} addresses={addresses} />

        <CtaBanner
          id="zapys"
          tone={tone(rendered.length + (cfg.links ? 2 : 1))}
          h2={S.form.title}
          cta={<BookCta sourceCta="clinic_form" label={data.doctors.length > 0 ? 'Записатися на консультацію' : 'Записатися'} className="w-full sm:w-auto" />}
        />
      </main>
      <SiteFooter city="kiev" />
      <StickyMobileCta
        programNameShort={prices.length > 0 ? 'Програма, ціна' : cfg.name}
        price={prices.length > 0 ? Math.min(...prices) : undefined}
        sourceCta="clinic_sticky"
        revealAfterId="hero"
        hideWhenVisibleId={['prohramy', 'zapys']}
        labels={programs.length > 0 ? { book: 'Обрати програму' } : undefined}
      />
      <BookingFlow programs={programs.map((p) => p.booking)} branches={bookingBranches} clinicId={cfg.id ?? ''} clinicSlug={front.clinic_slug} city="kyiv" />
    </div>
  );
}
