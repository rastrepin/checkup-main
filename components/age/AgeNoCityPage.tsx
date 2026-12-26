import type { Metadata } from 'next';
import Accordion from '@/components/frame/Accordion';
import { ButtonLink } from '@/components/frame/Button';
import Eyebrow from '@/components/frame/Eyebrow';
import Header from '@/components/frame/Header';
import Hero from '@/components/frame/Hero';
import Section from '@/components/frame/Section';
import SiteFooter from '@/components/frame/SiteFooter';
import { InfoCard } from '@/components/frame/TextBlocks';
import { ClinicSectionHeading } from '@/components/clinic/ClinicText';
import { PatientRoute, ROUTE_KINDS, type RouteStage } from '@/components/hub/patient-route';
import MyPlanNoCity, { type NoCityRow } from '@/components/plan/MyPlanNoCity';
import PlanCityLinks from '@/components/plan/PlanCityLinks';
import PlanStateProvider from '@/components/plan/PlanStateProvider';
import InPageNav from '@/components/shared/InPageNav';
import { part, partText, plainText, readAgeContent, type AgePart, type Toggle } from '@/lib/age/no-city-content';
import type { AgeSegment, PlanGender } from '@/lib/plan/age-groups';
import { fetchNoCityPlan, planCities } from '@/lib/plan/no-city';
import { planT } from '@/lib/plan/texts';
import { isApprovedRoute, SITE_URL } from '@/lib/seo/approved-routes';
import { INDEX_ROBOTS } from '@/lib/seo/robots';
import { Blocks, inlineWith, sourceId, type Inline } from './RichText';

// Вікова сторінка без міста (my-plan v0.10 §13, ui-kit v1.35 §6.15 п.17): /ukr/{female,male}-checkup/{вік}.
// Тексти – content/age/{стать}-{вік}.md, дослівно з документа Контенту. Головна дія – збережений план або вибір міста:
// кнопок запису, цін і клінік тут немає. noindex знімається сам, коли адреса в approved-routes.json.

const CONSULTATION_ROW = 'vymiriuvannia-tysku';
const EXTRA_TOGGLE = 'Додати дослідження';
const AUTHOR = { name: 'Ігор Растрепін', jobTitle: 'засновник check-up.in.ua' };
const BREADCRUMB = 'Після 50 років';

const ID = { plan: 'plan', changes: 'shcho-zminiuie-plan', where: 'de-proity', route: 'marshrut', doctor: 'do-likaria', faq: 'pytannia', sources: 'dzherela' };

const pathOf = (gender: PlanGender, seg: AgeSegment) => `/ukr/${gender}-checkup/${seg}`;

export function ageNoCityMetadata(gender: PlanGender, seg: AgeSegment): Metadata {
  const { title, description } = readAgeContent(gender, seg).front;
  const path = pathOf(gender, seg);
  const url = `${SITE_URL}${path}`;
  return {
    title: { absolute: title },
    description,
    robots: isApprovedRoute(path) ? INDEX_ROBOTS : { index: false, follow: false },
    alternates: { canonical: url },
    openGraph: { title, description, url, locale: 'uk_UA', type: 'website' },
  };
}

function Toggles({ items, inline }: { items: Toggle[]; inline: Inline }) {
  return items.map((t) => (
    <Accordion key={t.title} as="h3" summary={t.title}>
      <Blocks blocks={t.blocks} inline={inline} />
    </Accordion>
  ));
}

/** Текст під «Детальніше» рядка плану: питання з документа і відповідь. */
function RowMore({ item, inline }: { item: AgePart; inline: Inline }) {
  return item.toggles.map((t) => (
    <div key={t.title}>
      <h3 className="mb-2 font-bold leading-snug text-ink">{t.title}</h3>
      <Blocks blocks={t.blocks} inline={inline} />
    </div>
  ));
}

function planRow(item: AgePart, inline: Inline): NoCityRow {
  const [slug, name, condition] = item.title.split(' | ');
  if (!condition || item.toggles.length === 0) throw new Error(`Вікова сторінка: рядок плану «${item.title}» неповний`);
  const control = condition === 'завжди' ? 'always' : slug === CONSULTATION_ROW ? 'consultation' : 'drop';
  // «завжди» вже стоїть праворуч у рядку керування.
  return { slug, name, condition: control === 'always' ? null : inline(condition), control, more: <RowMore item={item} inline={inline} /> };
}

/** Етапи маршруту: перший абзац видно завжди, розкриття – зі своєю назвою; «### choice:» належить етапу перед ним. */
function routeStages(items: AgePart[]): RouteStage[] {
  const { order } = ROUTE_KINDS.checkup;
  const stages: RouteStage[] = [];
  for (const item of items) {
    if (item.key === 'choice') {
      stages[stages.length - 1].choice = { title: item.title, options: item.toggles.map((t) => ({ label: t.title, text: t.blocks })) };
      continue;
    }
    const [summary] = item.blocks;
    const [toggle, ...more] = item.toggles;
    if (typeof summary !== 'string' || item.blocks.length > 1 || !toggle || more.length) {
      throw new Error(`Маршрут: етап «${item.title}» має один абзац і одне розкриття`);
    }
    stages.push({ id: order[stages.length], title: item.title, summary, details: toggle.blocks, detailsLabel: toggle.title });
  }
  if (stages.length !== order.length) throw new Error(`Маршрут: для чекапу потрібно етапів: ${order.length}`);
  return stages;
}

export default async function AgeNoCityPage({ gender, seg }: { gender: PlanGender; seg: AgeSegment }) {
  const { front, sections: S } = readAgeContent(gender, seg);
  const data = await fetchNoCityPlan(gender, seg);
  const url = `${SITE_URL}${pathOf(gender, seg)}`;
  const sources = S.sources.blocks.flatMap((b) => (typeof b === 'string' ? [] : b.list));
  const inline = inlineWith(sources);
  const heroInline = inlineWith(sources, 'text-[var(--hero-text)]');

  const rows = S.plan.items.filter((i) => i.key === 'row').map((i) => planRow(i, inline));
  const note = S.plan.items.find((i) => i.key === 'note');
  const extraToggles = part(S.plan, 'extra').toggles;
  const at = extraToggles.findIndex((t) => t.title === EXTRA_TOGGLE);
  if (at < 0) throw new Error(`Вікова сторінка: немає розкриття «${EXTRA_TOGGLE}»`);

  const [whereLead, ...whereBody] = S.where.blocks;
  const urgent = part(S.doctor, 'urgent');
  const sameDay = part(S.doctor, 'sameday');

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
        dateModified: front.updated.split('.').reverse().join('-'),
        author: { '@type': 'Person', ...AUTHOR },
      },
      {
        '@type': 'BreadcrumbList',
        itemListElement: [
          { '@type': 'ListItem', position: 1, name: 'check-up.in.ua', item: `${SITE_URL}/ukr` },
          { '@type': 'ListItem', position: 2, name: BREADCRUMB, item: url },
        ],
      },
      {
        '@type': 'FAQPage',
        mainEntity: S.faq.toggles.map((t) => ({
          '@type': 'Question',
          name: t.title,
          acceptedAnswer: { '@type': 'Answer', text: plainText(t.blocks) },
        })),
      },
    ],
  };

  return (
    <PlanStateProvider
      gender={gender}
      seg={seg}
      droppable={rows.filter((r) => r.control === 'drop').map((r) => r.slug)}
      known={Object.keys(data.exams)}
      factors={data.risk.map((r) => r.code)}
    >
      <Header city={null} section={gender} tone="dark" />
      <main className="text-ink">
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
        <Hero
          tone="dark"
          h1Size="clamp(30px, 5vw, 56px)"
          breadcrumbs={
            <nav aria-label="Breadcrumb">
              <a href="/ukr">check-up.in.ua</a>
              <span className="mx-1.5">/</span>
              <span aria-current="page">{BREADCRUMB}</span>
            </nav>
          }
          h1={S.hero.title}
          lead={<Blocks blocks={S.hero.blocks} inline={heroInline} className="" />}
        >
          <div data-hero="cta" className="flex flex-wrap gap-3">
            <ButtonLink href={`#${ID.plan}`} variant="hero" size="lg" className="w-full sm:w-auto">{S.plan.title}</ButtonLink>
            <ButtonLink href={`#${ID.where}`} variant="hero" size="lg" className="w-full sm:w-auto">Обрати місто</ButtonLink>
          </div>
          <div data-hero="card" className="rounded-[var(--radius-lg)] border border-[var(--hero-card-border)] bg-[var(--hero-card-bg)] p-[var(--space-card)] text-[15px] leading-relaxed text-[var(--hero-text)]">
            <Blocks blocks={part(S.hero, 'urgent').blocks} inline={heroInline} className="" />
          </div>
          <div data-hero="caption" className="text-[15px] leading-relaxed text-[var(--hero-muted)]">
            <Blocks blocks={part(S.hero, 'other').blocks} inline={heroInline} className="" />
          </div>
        </Hero>

        <InPageNav
          items={[
            { id: ID.plan, label: 'Мій план' },
            { id: ID.changes, label: 'Що змінює план' },
            { id: ID.where, label: 'Де пройти' },
            { id: ID.route, label: 'Як проходить' },
            { id: ID.doctor, label: 'Коли до лікаря' },
            { id: ID.faq, label: 'Питання' },
          ]}
        />

        <Section tone="muted" id={ID.plan} ariaLabelledby="plan-h2">
          <Eyebrow className="mb-[var(--space-eyebrow)]">{planT('uk').eyebrow}</Eyebrow>
          <MyPlanNoCity
            gender={gender}
            seg={seg}
            rows={rows}
            data={data}
            header={
              <div className="max-w-[720px]">
                <h2 id="plan-h2" className="font-display font-bold text-ink text-[28px] lg:text-[34px] leading-[1.15]">{S.plan.title}</h2>
                <div className="mt-[var(--space-heading)]">
                  <Blocks blocks={S.plan.blocks} inline={inline} className="text-[17px] leading-[1.6] text-text-secondary" />
                </div>
              </div>
            }
            note={note && { text: <Blocks blocks={note.blocks} inline={inline} />, more: <RowMore item={note} inline={inline} /> }}
            texts={{
              risk: partText(S.plan, 'risk_note'),
              save: partText(S.plan, 'save_note'),
              city: partText(S.plan, 'city_note'),
              disclaimer: partText(S.plan, 'disclaimer'),
              addedPrice: partText(S.plan, 'added_price'),
            }}
            cityHref={`#${ID.where}`}
            extraLead={<Blocks blocks={extraToggles[at].blocks} inline={inline} />}
            before={<Toggles items={extraToggles.slice(0, at)} inline={inline} />}
            after={<Toggles items={extraToggles.slice(at + 1)} inline={inline} />}
          />
        </Section>

        <Section tone="white" width="read" id={ID.changes}>
          <ClinicSectionHeading>{S.changes.title}</ClinicSectionHeading>
          <div className="mt-4 mb-6"><Blocks blocks={S.changes.blocks} inline={inline} /></div>
          <Toggles items={S.changes.toggles} inline={inline} />
        </Section>

        <Section tone="muted" width="read" id={ID.where}>
          <ClinicSectionHeading>{S.where.title}</ClinicSectionHeading>
          <div className="mt-4"><Blocks blocks={[whereLead]} inline={inline} /></div>
          <PlanCityLinks cities={planCities(gender, seg)} />
          <div className="mt-6 mb-6"><Blocks blocks={whereBody} inline={inline} /></div>
          <Toggles items={S.where.toggles} inline={inline} />
        </Section>

        <Section tone="white" id={ID.route}>
          <PatientRoute
            route={`${gender}-${seg}`}
            kind="checkup"
            h2={S.route.title}
            stages={routeStages(S.route.items)}
            cite={inline}
            shareUrl={`${url}#${ID.route}`}
          />
        </Section>

        <Section tone="muted" width="read" id={ID.doctor}>
          <ClinicSectionHeading>{S.doctor.title}</ClinicSectionHeading>
          <div className="mt-4"><Blocks blocks={S.doctor.blocks} inline={inline} /></div>
          <div className="mt-[var(--space-block)] bg-[var(--danger-bg)] border-[1.5px] border-[var(--danger)] rounded-[var(--radius-lg)] p-[var(--space-card)]">
            <h3 className="mb-3 text-[18px] font-bold text-[var(--danger-text)] leading-snug">{urgent.title}</h3>
            <Blocks blocks={urgent.blocks} inline={inline} />
          </div>
          <div className="mt-4 mb-6">
            <InfoCard title={sameDay.title}><Blocks blocks={sameDay.blocks} inline={inline} /></InfoCard>
          </div>
          <Toggles items={part(S.doctor, 'more').toggles} inline={inline} />
        </Section>

        <Section tone="white" width="read" id={ID.faq}>
          <ClinicSectionHeading>{S.faq.title}</ClinicSectionHeading>
          <div className="mt-6"><Toggles items={S.faq.toggles} inline={inline} /></div>
        </Section>

        <Section tone="muted" width="read" id={ID.sources}>
          <ClinicSectionHeading>{S.about.title}</ClinicSectionHeading>
          <div className="mt-4 mb-6"><Blocks blocks={S.about.blocks} inline={inline} className="text-[15px] text-text-secondary leading-relaxed" /></div>
          <Accordion size="sm" summary={S.sources.title}>
            <ol className="list-decimal pl-7 space-y-2 text-[15px]">
              {sources.map((s, i) => <li key={s} id={sourceId(i + 1)} className="scroll-mt-24">{inline(s)}</li>)}
            </ol>
          </Accordion>
        </Section>
      </main>
      <SiteFooter city={null} />
    </PlanStateProvider>
  );
}
