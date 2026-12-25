import type { Metadata } from 'next';
import Header from '@/components/frame/Header';
import Hero from '@/components/frame/Hero';
import Section from '@/components/frame/Section';
import Accordion from '@/components/frame/Accordion';
import SiteFooter from '@/components/frame/SiteFooter';
import ZoneHeader from '@/components/frame/ZoneHeader';
import { ButtonLink } from '@/components/frame/Button';
import { CheckList, InfoCard } from '@/components/frame/TextBlocks';
import { ClinicParagraphs, ClinicSectionHeading } from '@/components/clinic/ClinicText';
import InPageNav from '@/components/shared/InPageNav';
import StickyMobileCta from '@/components/program-page/StickyMobileCta';
import ServiceOffers from '@/components/service/ServiceOffers';
import SourcesAccordion from '@/components/service/SourcesAccordion';
import { loadServiceOffers, readService, relatedLink, serviceFill, serviceOffers, servicePath, serviceRobots } from '@/lib/services/content';
import { SITE_URL } from '@/lib/seo/approved-routes';

// Хаб послуги без міста (SEO-INTENT-MAP §2 «метод без міста»; формат – lib/services/content.ts).
// Тексти – content/services/<послуга>/hub.md, ціни і клініки – offers.md, джерела – common.md.

const OFFERS_ID = 'kliniky';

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
  const { front: offersFront } = serviceOffers(service);
  const fill = serviceFill(service);
  const offers = await loadServiceOffers(service);
  const url = `${SITE_URL}${servicePath(service)}`;
  const related = relatedLink(front.related, servicePath(service));
  const beforeRelated = relatedLink(front.before_related, servicePath(service));
  const urgent = S.signs.items.find((i) => i.title.startsWith('urgent:'));
  const ask = S.price.items.find((i) => i.title.startsWith('ask:'));
  const itemTitle = (t: string) => t.slice(t.indexOf(':') + 1).trim();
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
          lead={S.hero.paragraphs[0]}
          cta={<ButtonLink href={`#${OFFERS_ID}`} variant="structural" size="lg">Обрати місто</ButtonLink>}
          reassurance={fill(front.reassurance)}
        />

        <InPageNav
          items={[
            { id: 'oznaky', label: front.signs_nav ?? 'Коли до лікаря' },
            ...(front.check_nav ? [{ id: 'ohliad', label: front.check_nav }] : []),
            { id: 'sposoby', label: front.methods_nav ?? 'Способи' },
            { id: OFFERS_ID, label: front.offers_nav },
            { id: 'pytannia', label: 'Питання' },
          ]}
        />

        <Section tone="white" id="oznaky">
          <ClinicSectionHeading>{S.signs.title}</ClinicSectionHeading>
          <ClinicParagraphs items={S.signs.paragraphs} />
          <CheckList items={S.signs.list} />
          {urgent && (
            <div className="mt-[var(--space-block)] max-w-[720px] bg-[var(--danger-bg)] border-[1.5px] border-[var(--danger)] rounded-[var(--radius-lg)] p-[var(--space-card)]">
              <h3 className="text-[18px] font-bold text-[var(--danger-text)] leading-snug">{itemTitle(urgent.title)}</h3>
              {urgent.paragraphs.map((p) => (
                <p key={p} className="mt-2 text-text-secondary leading-relaxed">{p}</p>
              ))}
            </div>
          )}
        </Section>

        <Section tone="muted" width="read" id="ohliad">
          <ClinicSectionHeading>{S.before.title}</ClinicSectionHeading>
          <ClinicParagraphs items={S.before.paragraphs.map(fill)} />
          {beforeRelated && <RelatedLink {...beforeRelated} />}
        </Section>

        <Section tone="white" id="sposoby">
          <ClinicSectionHeading>{S.methods.title}</ClinicSectionHeading>
          <ClinicParagraphs items={S.methods.paragraphs} />
          <div className="mt-[var(--space-block)] grid gap-[var(--space-grid)] md:grid-cols-3">
            {S.methods.items.map((m) => (
              <InfoCard key={m.title} title={m.title}>
                {m.paragraphs.map((p) => (
                  <p key={p} className="text-text-secondary leading-relaxed">{p}</p>
                ))}
                <dl className="mt-4 space-y-3 text-[15px]">
                  {Object.entries(m.fields).map(([k, v]) => (
                    <div key={k}>
                      <dt className="text-text-secondary first-letter:uppercase">{k}</dt>
                      <dd className="font-semibold text-ink leading-snug">{v}</dd>
                    </div>
                  ))}
                </dl>
              </InfoCard>
            ))}
          </div>
        </Section>

        <ZoneHeader id={OFFERS_ID} eyebrow="Клініки" title={S.offers.title} sub={S.offers.paragraphs[0]} />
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
            />
            <p className="mt-6 text-[14px] text-text-secondary">Ціни з сайтів клінік від {offersFront.price_date}. {offersFront.check_note}</p>
          </div>
        </div>

        <Section tone="white" id="tsina">
          <div className="grid gap-x-14 gap-y-10 md:grid-cols-2">
            <div>
              <ClinicSectionHeading>{S.price.title}</ClinicSectionHeading>
              <ul className="mt-4 list-disc pl-5 space-y-2 text-text-secondary leading-relaxed">
                {S.price.list.map((l) => <li key={l}>{l}</li>)}
              </ul>
            </div>
            {ask && (
              <InfoCard title={itemTitle(ask.title)}>
                <ul className="list-disc pl-5 space-y-2 text-text-secondary leading-relaxed">
                  {ask.list.map((l) => <li key={l}>{l}</li>)}
                </ul>
              </InfoCard>
            )}
          </div>
        </Section>

        <Section tone="muted" width="read" id="pislia">
          <ClinicSectionHeading>{S.after.title}</ClinicSectionHeading>
          <ClinicParagraphs items={S.after.paragraphs} />
          {related && <RelatedLink {...related} />}
        </Section>

        <Section tone="white" width="read" id="pytannia">
          <ClinicSectionHeading>{S.faq.title}</ClinicSectionHeading>
          <div className="mt-6">
            {faq.map((f) => (
              <Accordion key={f.q} as="h3" summary={f.q}>
                {f.a.map((p) => <p key={p}>{p}</p>)}
              </Accordion>
            ))}
          </div>
        </Section>

        <Section tone="muted" width="read" id="dzherela">
          <div className="space-y-3 text-[14px] text-text-secondary leading-relaxed">
            <p>Оновлено: {front.updated}</p>
            <p>check-up.in.ua є медичним маркетплейсом. Ми отримуємо комісію від клінік і лікарів-партнерів. Це не впливає на медичний зміст сторінки.</p>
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
