import type { Metadata } from 'next';
import Header from '@/components/frame/Header';
import Hero from '@/components/frame/Hero';
import Section from '@/components/frame/Section';
import Accordion from '@/components/frame/Accordion';
import GeoBlock from '@/components/frame/GeoBlock';
import CtaBanner from '@/components/frame/CtaBanner';
import SiteFooter from '@/components/frame/SiteFooter';
import { CheckList, InfoCard } from '@/components/frame/TextBlocks';
import { ClinicParagraphs, ClinicSectionHeading } from '@/components/clinic/ClinicText';
import ClinicBranchCard from '@/components/clinic/ClinicBranchCard';
import BookingFlow, { BookCta, type BranchLite } from '@/components/city/BookingFlow';
import StickyMobileCta from '@/components/program-page/StickyMobileCta';
import { readClinic, type ClinicItem } from '@/lib/clinics/content';
import { formatPrice } from '@/lib/format/price';
import { HEADER_NAV } from '@/lib/nav/header';
import { db } from '@/lib/supabase';
import { SITE_URL } from '@/lib/seo/approved-routes';

// Шаблон «видалення родимок + місто» для міст, де клініка-партнер одна і не має піддомену
// (SEO-INTENT-MAP §4б; рішення Ігоря 22.12.2026 «На основному домені»). Клініка погодить піддомен – 301 туди.
// Тексти і ціни – content/moles/<місто>.md, спільна частина – content/moles/common.md. Філії – з бази.
// Чернетка: noindex, адрес немає в approved-routes.json, на прев'ю відкривається з ?drafts=1.
// Перед увімкненням: підтвердження цін клінікою, канал заявок клініки, INDEX_ROBOTS.

const DIR = 'content/moles';
const PATH = '/ukr/vydalennia-rodymok';
const SERVICE = 'Огляд дерматолога і видалення родимки';

export type MolesCity = 'zhytomyr' | 'vinnytsia' | 'uman';

export function molesMetadata(city: MolesCity): Metadata {
  const { front } = readClinic(city, DIR);
  const url = `${SITE_URL}${PATH}/${city}`;
  return {
    title: { absolute: front.title },
    description: front.description,
    robots: { index: false, follow: false },
    alternates: { canonical: url },
    openGraph: { title: front.title, description: front.description, url, locale: 'uk_UA', type: 'website' },
  };
}

/** «1000» → «1 000 грн»; «від 750» і «900–1050» – так само, зі словом чи діапазоном. */
function priceLabel(raw: string): string {
  const range = raw.match(/^(\d+)–(\d+)$/);
  if (range) return `${formatPrice(Number(range[1])).replace(/\s*грн$/, '')}–${formatPrice(Number(range[2]))}`;
  const from = raw.match(/^від (\d+)$/);
  if (from) return `від ${formatPrice(Number(from[1]))}`;
  return formatPrice(Number(raw));
}

/** Рядок .md «назва | значення». */
function pair(line: string): [string, string] {
  const i = line.lastIndexOf(' | ');
  return [line.slice(0, i), line.slice(i + 3)];
}

function PriceRows({ rows }: { rows: string[] }) {
  return (
    <dl>
      {rows.map((r) => {
        const [name, price] = pair(r);
        return (
          <div key={r} className="flex items-baseline justify-between gap-4 py-2.5 border-t border-section-border first:border-t-0">
            <dt className="text-[15px] text-text-secondary leading-snug">{name}</dt>
            <dd className="shrink-0 whitespace-nowrap font-semibold text-ink">{priceLabel(price)}</dd>
          </div>
        );
      })}
    </dl>
  );
}

interface BranchRow extends BranchLite {
  name_ua: string;
  schedule: { mon_fri?: string; sat?: string; sun?: string } | null;
}

async function loadClinic(slug: string): Promise<{ id: string; branches: BranchRow[] }> {
  try {
    const sb = db() as any;
    const { data: clinic } = await sb.from('clinics').select('id').eq('slug', slug).maybeSingle();
    if (!clinic) return { id: '', branches: [] };
    // Без фільтра checkup-branches: він ховає філії, які не роблять чекапів, але дерматолог там приймає.
    const { data } = await sb
      .from('clinic_branches')
      .select('id, name_ua, address_ua, metro_ua, schedule')
      .eq('clinic_id', clinic.id)
      .order('sort_order', { ascending: true });
    return { id: clinic.id, branches: (data ?? []) as BranchRow[] };
  } catch {
    return { id: '', branches: [] };
  }
}

function hoursLabel(s: BranchRow['schedule']): string | undefined {
  const time = (v: string) => v.replace('-', '–');
  const parts = [s?.mon_fri && `Пн–Пт ${time(s.mon_fri)}`, s?.sat && `Сб ${time(s.sat)}`, s?.sun && `Нд ${time(s.sun)}`].filter(Boolean);
  return parts.length ? parts.join(' · ') : undefined;
}

export default async function MolesCityPage({ city }: { city: MolesCity }) {
  const page = readClinic(city, DIR);
  const common = readClinic('common', DIR);
  const { front, sections: S } = page;
  const C = common.sections;
  const clinic = await loadClinic(front.clinic_slug);
  const url = `${SITE_URL}${PATH}/${city}`;
  // Меню і крихта міста – лише там, де в міста є хаб на основному домені.
  const navCity = HEADER_NAV[city] ? city : null;

  const priceNote = S.prices.items.find((i) => i.title === 'note');
  const priceGroups = S.prices.items.filter((i) => i !== priceNote);
  const faq: ClinicItem[] = [...S.faq.items, ...C.faq.items];
  const pricesDate = `Ціни з сайту клініки від ${front.price_date}`;
  // Філію у формі обирають лише там, де відомо, що дерматолог приймає в кожній з них.
  const bookingBranches: BranchLite[] = city === 'zhytomyr' ? [] : clinic.branches;

  const cta = (sourceCta: string) => (
    <BookCta sourceCta={sourceCta} label="Записатися до дерматолога" className="sm:!w-auto" selectedAdditionalServices={[SERVICE]} />
  );

  const jsonLd = {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'MedicalWebPage',
        '@id': url,
        url,
        name: S.hero.title,
        description: front.description,
        inLanguage: 'uk',
        about: {
          '@type': 'MedicalProcedure',
          name: front.procedure,
          ...(front.offer_min
            ? {
                offers: {
                  '@type': 'AggregateOffer',
                  lowPrice: Number(front.offer_min),
                  highPrice: Number(front.offer_max),
                  priceCurrency: 'UAH',
                  offeredBy: { '@type': 'MedicalClinic', name: front.clinic },
                },
              }
            : {}),
        },
      },
      {
        '@type': 'BreadcrumbList',
        itemListElement: [
          { '@type': 'ListItem', position: 1, name: 'Check-up', item: `${SITE_URL}/ukr` },
          ...(navCity ? [{ '@type': 'ListItem', position: 2, name: front.city_name, item: `${SITE_URL}/ukr/${city}` }] : []),
          { '@type': 'ListItem', position: navCity ? 3 : 2, name: 'Видалення родимок', item: url },
        ],
      },
      {
        '@type': 'FAQPage',
        mainEntity: faq.map((q) => ({
          '@type': 'Question',
          name: q.title,
          acceptedAnswer: { '@type': 'Answer', text: q.paragraphs.join(' ') },
        })),
      },
    ],
  };

  return (
    <div>
      <Header city={navCity} tone="light" />
      <main className="text-ink">
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
        <Hero
          id="hero"
          tone="light"
          h1Size="clamp(32px, 4.6vw, 54px)"
          breadcrumbs={
            <nav aria-label="Breadcrumb">
              <a href="/ukr">Check-up</a>
              <span className="mx-1.5">/</span>
              {navCity && (
                <>
                  <a href={`/ukr/${city}`}>{front.city_name}</a>
                  <span className="mx-1.5">/</span>
                </>
              )}
              <span aria-current="page">Видалення родимок</span>
            </nav>
          }
          eyebrow={`Клініка ${front.clinic}`}
          h1={S.hero.title}
          lead={S.hero.paragraphs[0]}
          summary={<PriceRows rows={S.hero.list} />}
          cta={cta('moles_hero')}
          reassurance={pricesDate}
        />

        <Section tone="white" id="koly">
          <ClinicSectionHeading>{C.fits.title}</ClinicSectionHeading>
          <CheckList items={C.fits.list} />
        </Section>

        <Section tone="muted" width="read" id="ohliad">
          <ClinicSectionHeading>{C.why.title}</ClinicSectionHeading>
          <ClinicParagraphs items={C.why.paragraphs} />
        </Section>

        <Section tone="white" id="sposoby">
          <ClinicSectionHeading>{S.methods.title}</ClinicSectionHeading>
          <div className="mt-[var(--space-block)] grid gap-[var(--space-grid)] md:grid-cols-2">
            {S.methods.items.map((m) => (
              <InfoCard key={m.title} title={m.title}>
                {m.paragraphs.map((p) => (
                  <p key={p} className="text-text-secondary leading-relaxed">{p}</p>
                ))}
              </InfoCard>
            ))}
          </div>
        </Section>

        <Section tone="muted" width="read" id="tsiny">
          <ClinicSectionHeading>{S.prices.title}</ClinicSectionHeading>
          <div className="mt-[var(--space-block)] space-y-[var(--space-grid)]">
            {priceGroups.map((g) => (
              <InfoCard key={g.title} title={g.title}>
                <PriceRows rows={g.list} />
              </InfoCard>
            ))}
          </div>
          <p className="mt-5 text-[15px] text-text-secondary leading-relaxed">
            {pricesDate}. {priceNote?.paragraphs.join(' ')}
          </p>
        </Section>

        <Section tone="white" id="likari">
          <ClinicSectionHeading>{S.doctors.title}</ClinicSectionHeading>
          <ul className="mt-5 grid gap-x-8 gap-y-3 sm:grid-cols-2 lg:grid-cols-3">
            {S.doctors.list.map((d) => (
              <li key={d} className="font-semibold text-ink leading-snug">{d}</li>
            ))}
          </ul>
        </Section>

        <Section tone="muted" id="adresy">
          <div className="max-w-[720px]">
            <ClinicSectionHeading>{S.branches.title}</ClinicSectionHeading>
            <ClinicParagraphs items={S.branches.paragraphs} />
          </div>
          {clinic.branches.length > 0 && (
            <div className="mt-[var(--space-block)] grid gap-[var(--space-grid)] md:grid-cols-2">
              {clinic.branches.map((b) => (
                <ClinicBranchCard key={b.id} title={b.name_ua} address={b.address_ua} hours={hoursLabel(b.schedule)} />
              ))}
            </div>
          )}
        </Section>

        <Section tone="white" width="read" id="pytannia">
          <ClinicSectionHeading>{S.faq.title}</ClinicSectionHeading>
          <div className="mt-6">
            {faq.map((q) => (
              <Accordion key={q.title} as="h3" summary={q.title}>
                {q.paragraphs.map((p) => (
                  <p key={p}>{p}</p>
                ))}
              </Accordion>
            ))}
          </div>
        </Section>

        <CtaBanner id="zapys" tone="muted" h2={S.cta.title} text={S.cta.paragraphs[0]} cta={cta('moles_banner')} />

        <Section tone="white" width="read" id="dzherela">
          <Accordion size="sm" summary={C.sources.title}>
            <ul className="space-y-2 text-[15px]">
              {C.sources.list.map((l) => {
                const [name, href] = pair(l);
                return (
                  <li key={href}>
                    <a href={href} target="_blank" rel="noopener" className="text-link underline">{name}</a>
                  </li>
                );
              })}
            </ul>
          </Accordion>
        </Section>

        <GeoBlock
          tone="muted"
          paragraphs={[`Видалення родимок ${front.city_in}, ${front.clinic}`]}
          addresses={clinic.branches.map((b) => b.address_ua)}
        />
      </main>
      <SiteFooter city={navCity} stickyPad />
      <StickyMobileCta
        programNameShort={front.sticky}
        price={Number(front.sticky_price)}
        sourceCta="moles_sticky"
        revealAfterId="hero"
        hideWhenVisibleId="zapys"
      />
      <BookingFlow
        programs={[]}
        branches={bookingBranches}
        clinicId={clinic.id}
        clinicSlug={front.clinic_slug}
        city={city}
        labels={{
          noProgramHint: `${SERVICE}. ${front.clinic}, ${front.city_name}.`,
          successTextNoProgram: "Менеджер зв'яжеться з вами найближчим часом і запише на зручний час.",
          consentAfter: 'для запису до лікаря',
          leadAdditional: 'Послуга: {list}',
        }}
      />
    </div>
  );
}
