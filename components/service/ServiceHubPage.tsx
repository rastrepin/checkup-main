import { Fragment } from 'react';
import type { Metadata } from 'next';
import Header from '@/components/frame/Header';
import Hero from '@/components/frame/Hero';
import Section from '@/components/frame/Section';
import Accordion from '@/components/frame/Accordion';
import SiteFooter from '@/components/frame/SiteFooter';
import ZoneHeader from '@/components/frame/ZoneHeader';
import { ButtonLink } from '@/components/frame/Button';
import { CheckList, InfoCard } from '@/components/frame/TextBlocks';
import { ClinicSectionHeading } from '@/components/clinic/ClinicText';
import InPageNav from '@/components/shared/InPageNav';
import StickyMobileCta from '@/components/program-page/StickyMobileCta';
import { PlanParts } from '@/components/service/ServicePlan';
import ScenarioMap from '@/components/service/ScenarioMap';
import ServiceOffers from '@/components/service/ServiceOffers';
import SourcesAccordion from '@/components/service/SourcesAccordion';
import { citeWith, type Cite } from '@/components/service/SourceMarkers';
import { PatientRoute } from '@/components/hub/patient-route';
import ServiceQuiz from '@/components/service/ServiceQuiz';
import { ServiceDangerBlock, ServiceForks, ServiceMore, ServiceParagraphs, ServiceStages, ServiceSteps, ServiceSubsection, ServiceTable } from '@/components/service/ServiceSections';
import { loadServiceOffers, readService, relatedLink, serviceFill, serviceOffers, servicePath, serviceReviewer, serviceRobots } from '@/lib/services/content';
import { parseScenarioMap } from '@/lib/services/map';
import { parsePlanTexts } from '@/lib/services/plan';
import { parseQuiz } from '@/lib/services/quiz';
import { parseRoute } from '@/lib/services/route';
import { SITE_URL } from '@/lib/seo/approved-routes';

// Хаб послуги без міста (SEO-INTENT-MAP §2 «метод без міста»; формат – lib/services/content.ts).
// Тексти – content/services/<послуга>/hub.md, ціни і клініки – offers.md, джерела – common.md.
// Необов'язкові розділи (ui-kit §6.17): map, what, prep, process, results, risks, alternatives, розвилки маршруту – є в hub.md, тоді є й на сторінці.

const OFFERS_ID = 'kliniky';
const MAP_ID = 'stsenarii';

export function serviceHubMetadata(service: string): Metadata {
  const { front } = readService(service, 'hub');
  const fill = serviceFill(service);
  const path = servicePath(service);
  const title = fill(front.title);
  const description = fill(front.description);
  return {
    title: { absolute: title },
    description,
    robots: serviceRobots(path),
    alternates: { canonical: `${SITE_URL}${path}` },
    openGraph: { title, description, url: `${SITE_URL}${path}`, locale: 'uk_UA', type: 'website' },
  };
}

function RelatedLink({ href, label }: { href: string; label: string }) {
  return (
    <a href={href} className="mt-4 inline-flex min-h-11 items-center font-semibold text-link hover:underline">
      {label}
    </a>
  );
}

export default async function ServiceHubPage({ service }: { service: string }) {
  const { front, sections: S } = readService(service, 'hub');
  const sources = readService(service, 'common').sections.sources;
  // source_links у hub.md: маркери [n] – посилання на джерела. Без поля – звичайний текст.
  const cite: Cite = front.source_links === 'так' ? citeWith(sources.list) : (text) => text;
  const { front: offersFront } = serviceOffers(service);
  const fill = serviceFill(service);
  const offers = await loadServiceOffers(service);
  const url = `${SITE_URL}${servicePath(service)}`;
  const related = relatedLink(front.related, servicePath(service));
  const beforeRelated = relatedLink(front.before_related, servicePath(service));
  const urgent = S.signs.items.find((i) => i.title.startsWith('urgent:'));
  const ask = S.price.items.find((i) => i.title.startsWith('ask:'));
  const urgentAfter = S.after.items.find((i) => i.title.startsWith('urgent:'));
  const plain = (key: string) => S[key].items.filter((i) => !/^(urgent|ask|note|factors):/.test(i.title));
  const note = (key: string) => S[key].items.find((i) => i.title === 'note:')?.paragraphs ?? [];
  const noteMore = (key: string) => S[key].items.find((i) => i.title === 'note:')?.more;
  const factors = S.methods.items.find((i) => i.title.startsWith('factors:'));
  const methods = plain('methods');
  const reviewer = serviceReviewer(front);
  const reviewedText = reviewer && `Медично перевірено: ${reviewer.name}, ${reviewer.role} · ${reviewer.date}`;
  const plan = S.scenarios ? parsePlanTexts(S.scenarios, offersFront) : undefined;
  if (plan && offers.some((o) => !o.plan)) throw new Error(`${service}: у хабі-плані кожна клініка має рядки складу`);
  // Розвилки: «### forks: Заголовок» у «## route:», окремий розділ після «Як проходить».
  const forks = S.route?.items.find((i) => i.title.startsWith('forks:'));
  const extras = ['prep', 'process', 'forks', 'results', 'risks', 'alternatives'].filter((k) => (k === 'forks' ? forks : S[k]));
  // Фон секцій після ціни чергується незалежно від того, скільки необов'язкових розділів є.
  const tone = (i: number) => (i % 2 ? 'white' : 'muted');
  const extraTone = (key: string) => tone(extras.indexOf(key));
  const itemTitle = (t: string) => t.slice(t.indexOf(':') + 1).trim();
  const map = S.map ? parseScenarioMap(S.map) : undefined;
  const route = S.route ? parseRoute(S.route, front.route_kind) : undefined;
  // Відповідь FAQ уже згорнута, друге розкриття всередині не показуємо.
  if (S.faq.items.some((q) => q.more)) throw new Error(`${service}: «Далі:» у FAQ не підтримується`);
  const faq = S.faq.items.map((q) => ({ q: q.title, a: q.paragraphs.map(fill) }));

  const jsonLd = {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'MedicalWebPage',
        '@id': url,
        url,
        name: S.hero.title,
        description: fill(front.description),
        inLanguage: 'uk',
        about: { '@type': 'MedicalProcedure', name: front.procedure },
        ...(front.author && { author: { '@type': 'Person', name: front.author, jobTitle: front.author_role } }),
        ...(reviewer && {
          reviewedBy: { '@type': 'Person', name: reviewer.name, jobTitle: reviewer.role },
          lastReviewed: reviewer.date.split('.').reverse().join('-'),
        }),
      },
      {
        '@type': 'BreadcrumbList',
        itemListElement: [
          { '@type': 'ListItem', position: 1, name: 'Check-up', item: `${SITE_URL}/ukr` },
          { '@type': 'ListItem', position: 2, name: front.label, item: url },
        ],
      },
      {
        '@type': 'FAQPage',
        mainEntity: faq.map((f) => ({
          '@type': 'Question',
          name: f.q,
          acceptedAnswer: { '@type': 'Answer', text: f.a.join(' ') },
        })),
      },
    ],
  };

  return (
    <div>
      <Header city={null} tone="light" />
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
              <span aria-current="page">{front.label}</span>
            </nav>
          }
          eyebrow={front.eyebrow}
          h1={S.hero.title}
          lead={S.hero.paragraphs.length > 1 ? S.hero.paragraphs.map((p, i) => <p key={p} className={i ? 'mt-3' : ''}>{p}</p>) : S.hero.paragraphs[0]}
          cta={
            map ? (
              <>
                <ButtonLink href={`#${MAP_ID}`} variant="structural" size="lg">{front.map_cta}</ButtonLink>
                <a href={`#${OFFERS_ID}`} className="inline-flex min-h-11 items-center font-semibold text-link hover:underline">Обрати місто</a>
              </>
            ) : (
              <ButtonLink href={`#${OFFERS_ID}`} variant="structural" size="lg">Обрати місто</ButtonLink>
            )
          }
          reassurance={
            reviewer ? (
              <>
                {front.reassurance && <p>{fill(front.reassurance)}</p>}
                <p className="mt-2 text-[14px] text-text-secondary">
                  {reviewedText} · <a href="#dzherela" className="text-link underline">джерела</a>
                </p>
              </>
            ) : (
              front.reassurance && fill(front.reassurance)
            )
          }
        />

        {map && (
          <Section tone="white" id={MAP_ID}>
            <ScenarioMap
              map={map}
              startLabel={front.map_start}
              results={S.results && { title: S.results.title, href: '#rezultaty' }}
              cite={cite}
            />
          </Section>
        )}

        {S.what && (
          <Section tone="muted" width="read" id="shcho-tse">
            <ClinicSectionHeading>{S.what.title}</ClinicSectionHeading>
            <ServiceParagraphs cite={cite} items={S.what.paragraphs} />
            <ServiceMore cite={cite} more={S.what.more} />
          </Section>
        )}

        <InPageNav
          // Не більше 6 пунктів (§6.17 п.3): з маршрутом «Результати» випадають: про них його останній етап.
          items={[
            { id: 'oznaky', label: front.signs_nav ?? 'Коли до лікаря' },
            ...(route ? [{ id: 'marshrut', label: 'Маршрут' }] : []),
            ...(front.check_nav ? [{ id: 'ohliad', label: front.check_nav }] : []),
            { id: 'sposoby', label: front.methods_nav ?? 'Способи' },
            { id: OFFERS_ID, label: front.offers_nav },
            ...(S.prep ? [{ id: 'pidhotovka', label: front.prep_nav }] : []),
            ...(S.results && !route ? [{ id: 'rezultaty', label: front.results_nav }] : []),
            { id: 'pytannia', label: 'Питання' },
          ]}
        />

        <Section tone="white" id="oznaky">
          <ClinicSectionHeading>{S.signs.title}</ClinicSectionHeading>
          <ServiceParagraphs cite={cite} items={S.signs.paragraphs} />
          <ServiceMore cite={cite} more={S.signs.more} />
          {S.signs.list.length > 0 && <CheckList items={S.signs.list.map((l, i) => <Fragment key={i}>{cite(l)}</Fragment>)} />}
          {plain('signs').map((i) => <ServiceSubsection cite={cite} key={i.title} item={i} />)}
          {urgent && <ServiceDangerBlock cite={cite} title={itemTitle(urgent.title)} item={urgent} />}
        </Section>

        {route && (
          <Section tone="muted" id="marshrut">
            <PatientRoute route={`hub-${service}`} h2={S.route.title} lead={S.route.paragraphs[0]} cite={cite} shareUrl={`${url}#marshrut`} {...route} />
          </Section>
        )}

        {S.before && (
          <Section tone="muted" width="read" id="ohliad">
            <ClinicSectionHeading>{S.before.title}</ClinicSectionHeading>
            <ServiceParagraphs cite={cite} items={S.before.paragraphs.map(fill)} />
            <ServiceMore cite={cite} more={S.before.more} />
            {beforeRelated && <RelatedLink {...beforeRelated} />}
          </Section>
        )}

        <Section tone={S.before || route ? 'white' : 'muted'} id="sposoby">
          <ClinicSectionHeading>{S.methods.title}</ClinicSectionHeading>
          <ServiceParagraphs cite={cite} items={S.methods.paragraphs} />
          <ServiceMore cite={cite} more={S.methods.more} />
          <div className={`mt-[var(--space-block)] grid gap-[var(--space-grid)] ${methods.length === 2 ? 'md:grid-cols-2' : 'md:grid-cols-3'}`}>
            {methods.map((m) => (
              <InfoCard key={m.title} title={m.title}>
                {m.paragraphs.map((p, i) => (
                  <p key={p} className={`${i ? 'mt-3 ' : ''}text-text-secondary leading-relaxed`}>{cite(p)}</p>
                ))}
                <ServiceMore cite={cite} more={m.more} />
                {Object.keys(m.fields).length > 0 && (
                  <dl className="mt-4 space-y-3 text-[15px]">
                    {Object.entries(m.fields).map(([k, v]) => (
                      <div key={k}>
                        <dt className="text-text-secondary first-letter:uppercase">{k}</dt>
                        <dd className="font-semibold text-ink leading-snug">{v}</dd>
                      </div>
                    ))}
                  </dl>
                )}
              </InfoCard>
            ))}
          </div>
          {factors && <ServiceSubsection cite={cite} item={{ ...factors, title: itemTitle(factors.title) }} />}
          {S.quiz && (
            <ServiceQuiz quiz={parseQuiz(S.quiz)} offersHref={`#${OFFERS_ID}`} scenarios={plan?.scenarios.filter((s) => s.key !== 'polyp')} />
          )}
          {note('methods').length > 0 && <div className="max-w-[720px]"><ServiceParagraphs cite={cite} items={note('methods')} /></div>}
        </Section>

        <ZoneHeader id={OFFERS_ID} eyebrow="Клініки" title={S.offers.title} sub={S.offers.paragraphs} />
        <div className="bg-[var(--zone-program-bg)]">
          <div className="flow-root max-w-[1200px] mx-auto px-[var(--space-gutter)] pb-[var(--space-section)]">
            <ServiceOffers
              offers={offers}
              service={front.service}
              cta={front.offers_cta}
              checkLabel={offersFront.check_label}
              priceLabel={offersFront.price_label}
              priceNone={offersFront.price_none}
              methodLabel={offersFront.method_label}
              anesthesiaLabel={offersFront.anesthesia_label}
              overviewTitle={offersFront.overview_title}
              plan={plan}
            />
            <p className="mt-6 text-[14px] text-text-secondary">Ціни з сайтів клінік від {offersFront.price_date}. {offersFront.check_note}</p>
            {plan && (
              <div className="max-w-[860px]">
                <h3 className="mt-[var(--space-block)] text-[19px] font-bold text-ink leading-snug">{plan.title}</h3>
                <ServiceParagraphs cite={cite} items={plan.intro} />
                <ServiceTable cite={cite} rows={S.scenarios.list} label={plan.title} />
              </div>
            )}
            {plan && <PlanParts title={plan.partsTitle} parts={plan.parts} />}
          </div>
        </div>

        <Section tone="white" id="tsina">
          <div className="grid gap-x-14 gap-y-10 md:grid-cols-2">
            <div>
              <ClinicSectionHeading>{S.price.title}</ClinicSectionHeading>
              <ServiceParagraphs cite={cite} items={S.price.paragraphs} />
              <ul className="mt-4 list-disc pl-5 space-y-2 text-text-secondary leading-relaxed">
                {S.price.list.map((l) => <li key={l}>{cite(l)}</li>)}
              </ul>
              <ServiceMore cite={cite} more={S.price.more} />
              <ServiceParagraphs cite={cite} items={note('price')} />
            </div>
            {ask && (
              <InfoCard title={itemTitle(ask.title)}>
                <ul className="list-disc pl-5 space-y-2 text-text-secondary leading-relaxed">
                  {ask.list.map((l) => <li key={l}>{cite(l)}</li>)}
                </ul>
              </InfoCard>
            )}
          </div>
        </Section>

        {S.prep && (
          <Section tone={extraTone('prep')} width="read" id="pidhotovka">
            <ClinicSectionHeading>{S.prep.title}</ClinicSectionHeading>
            <ServiceParagraphs cite={cite} items={S.prep.paragraphs} />
            <ServiceMore cite={cite} more={S.prep.more} />
            <ServiceStages cite={cite} items={plain('prep')} />
          </Section>
        )}

        {S.process && (
          <Section tone={extraTone('process')} width="read" id="yak-prokhodyt">
            <ClinicSectionHeading>{S.process.title}</ClinicSectionHeading>
            <ServiceSteps cite={cite} items={S.process.list} />
            <ServiceParagraphs cite={cite} items={S.process.paragraphs} />
            <ServiceMore cite={cite} more={S.process.more} />
          </Section>
        )}

        {forks && (
          <Section tone={extraTone('forks')} width="read" id="rozvylky">
            <ClinicSectionHeading>{itemTitle(forks.title)}</ClinicSectionHeading>
            <ServiceParagraphs cite={cite} items={forks.paragraphs} />
            <ServiceForks cite={cite} rows={forks.list} offersHref={`#${OFFERS_ID}`} />
          </Section>
        )}

        {S.results && (
          <Section tone={extraTone('results')} width="read" id="rezultaty">
            <ClinicSectionHeading>{S.results.title}</ClinicSectionHeading>
            <ServiceParagraphs cite={cite} items={S.results.paragraphs} />
            <ServiceMore cite={cite} more={S.results.more} />
            <ServiceTable cite={cite} rows={S.results.list} label={S.results.title} />
            <ServiceParagraphs cite={cite} items={note('results')} />
            <ServiceMore cite={cite} more={noteMore('results')} />
          </Section>
        )}

        {S.risks && (
          <Section tone={extraTone('risks')} width="read" id="ryzyky">
            <ClinicSectionHeading>{S.risks.title}</ClinicSectionHeading>
            {S.risks.paragraphs.map((p) => {
              const [before, rest] = p.split(`«${S.after.title}»`);
              return (
                <p key={p} className="mt-4 text-text-secondary leading-relaxed">
                  {cite(before)}
                  {rest !== undefined && <a href="#pislia" className="text-link underline">«{S.after.title}»</a>}
                  {rest && cite(rest)}
                </p>
              );
            })}
            <ServiceMore cite={cite} more={S.risks.more} />
          </Section>
        )}

        {S.alternatives && (
          <Section tone={extraTone('alternatives')} width="read" id="alternatyvy">
            <ClinicSectionHeading>{S.alternatives.title}</ClinicSectionHeading>
            <ServiceParagraphs cite={cite} items={S.alternatives.paragraphs} />
            <ServiceMore cite={cite} more={S.alternatives.more} />
            <ServiceTable cite={cite} rows={S.alternatives.list} label={S.alternatives.title} />
            <ServiceParagraphs cite={cite} items={note('alternatives')} />
            <ServiceMore cite={cite} more={noteMore('alternatives')} />
            {plain('alternatives').map((i) => <ServiceSubsection cite={cite} key={i.title} item={i} />)}
          </Section>
        )}

        <Section tone={tone(extras.length)} width="read" id="pislia">
          <ClinicSectionHeading>{S.after.title}</ClinicSectionHeading>
          <ServiceParagraphs cite={cite} items={S.after.paragraphs} />
          <ServiceMore cite={cite} more={S.after.more} />
          {urgentAfter && <ServiceDangerBlock cite={cite} title={itemTitle(urgentAfter.title)} item={urgentAfter} />}
          {related && <RelatedLink {...related} />}
        </Section>

        <Section tone={tone(extras.length + 1)} width="read" id="pytannia">
          <ClinicSectionHeading>{S.faq.title}</ClinicSectionHeading>
          <div className="mt-6">
            {faq.map((f) => (
              <Accordion key={f.q} as="h3" summary={f.q}>
                {f.a.map((p) => <p key={p}>{cite(p)}</p>)}
              </Accordion>
            ))}
          </div>
        </Section>

        <Section tone={tone(extras.length)} width="read" id="dzherela">
          <div className="space-y-3 text-[14px] text-text-secondary leading-relaxed">
            {front.author && (
              <p><span className="font-semibold text-ink">Автор:</span> {front.author}, {front.author_role}</p>
            )}
            <p>Оновлено: {front.updated}</p>
            {reviewer && <p>{reviewedText}</p>}
            <p>check-up.in.ua є медичним маркетплейсом. Ми отримуємо комісію від клінік-партнерів. Це не впливає на медичний зміст сторінки.</p>
            <p>Сторінка є інформаційним матеріалом і не замінює консультацію лікаря. Спосіб лікування визначають після огляду.</p>
          </div>
          <div className="mt-6">
            <SourcesAccordion title={sources.title} list={sources.list} />
          </div>
        </Section>
      </main>
      <SiteFooter city={null} stickyPad />
      <StickyMobileCta browseOnly revealAfterId="hero" zoneId={OFFERS_ID} labels={{ browse: 'Обрати місто' }} />
    </div>
  );
}
