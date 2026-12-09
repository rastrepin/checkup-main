import type { Metadata } from 'next';
import Header from '@/components/frame/Header';
import SiteFooter from '@/components/frame/SiteFooter';
import Hero from '@/components/frame/Hero';
import Section from '@/components/frame/Section';
import CityMdBlocks, { MD_LINK } from '@/components/city/CityMdBlocks';
import { AuthorAndRating, FaqBlock, H2, LinkRows, MdSectionBody, docText, firstLink, linkItems } from '@/components/city/HubBlocks';
import { faqItems, loadCityMdSections, resolvedBlocks, sectionHeading, type CityMdVars } from '@/lib/content/city-md';
import { GOOGLE_PROFILE, googleRatingText } from '@/lib/config/google-profile';
import type { HubReviewer } from '@/lib/cities/hub-reviewers';
import { INDEX_ROBOTS } from '@/lib/seo/robots';

// Головна /ukr – версія 3 (тред «Запустити нову головну», 05.12.2026).
// Усі тексти – у content/home/ukr.md: правка тексту не потребує зміни коду. Тут – лише вигляд і порядок блоків.
// Склад (ui-kit §5.7, §6.13б): темний hero з H1 (без eyebrow – правка Ігоря 05.12 «чистіший hero»), лідом і двома «дверима» → чекап у місті → як пройти чекап →
// лікарі → хірургія → FAQ → клінікам і лікарям → хто веде сервіс. Форм, кнопок запису і телефонів немає.
// Двері – рамка з верхньою смугою і підписами «Для кого / Що всередині» (рішення Ігоря 05.12); варіант до перевірки чату UX.

const SITE = 'https://check-up.in.ua';
const URL = `${SITE}/ukr`;
const ORG_ID = `${SITE}/#organization`;
// FAQ головної – про сервіс, не медичні відповіді: рядка рецензента немає (порожня дата – ReviewerLine не рендериться).
const NO_REVIEWER: HubReviewer = { name: '', verb: '', specialty: '', org: '', reviewedAt: '', url: null, schemaSpecialty: '' };

function vars(): CityMdVars {
  const v: CityMdVars = {};
  if (GOOGLE_PROFILE.rating !== null && GOOGLE_PROFILE.reviews !== null) {
    v.google_rating = googleRatingText(GOOGLE_PROFILE.rating);
    v.google_reviews = GOOGLE_PROFILE.reviews;
  }
  return v;
}

function loadDoc() {
  const doc = loadCityMdSections('home', 'ukr', vars());
  if (!doc) throw new Error('content/home/ukr.md не знайдено');
  return doc;
}

export function generateMetadata(): Metadata {
  const doc = loadDoc();
  const title = docText(doc, 'title') ?? 'check-up.in.ua';
  const description = docText(doc, 'description') ?? undefined;
  return {
    title: { absolute: title },
    description,
    robots: INDEX_ROBOTS,
    alternates: { canonical: URL },
    openGraph: { title, description, url: URL, locale: 'uk_UA', type: 'website' },
  };
}

/** Двері hero: рамка, верхня смуга --brand-secondary, підписи атрибутів --hero-decor, уся картка – посилання. */
function Door({
  href,
  title,
  labels,
  who,
  inside,
  go,
}: {
  href: string;
  title: string;
  labels: [string, string];
  who: string | null;
  inside: string | null;
  go: string | null;
}) {
  return (
    <a
      href={href}
      className="group flex flex-col rounded-[12px] border border-[var(--hero-card-border)] border-t-4 border-t-[var(--brand-secondary)] bg-[var(--hero-card-bg)] p-6 md:p-8 text-[var(--hero-text)] transition-colors hover:bg-[var(--hero-chip-hover)] hover:border-[var(--hero-chip-border)] hover:border-t-[var(--brand-secondary)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--hero-decor)]"
    >
      <span className="block text-[20px] md:text-[22px] font-semibold leading-[1.25]">{title}</span>
      <dl className="mt-5 space-y-4 text-[15px] leading-[1.5]">
        {who && (
          <div>
            <dt className="text-[12px] font-semibold uppercase tracking-[0.08em] text-[var(--hero-decor)]">{labels[0]}</dt>
            <dd className="mt-1 text-[var(--hero-muted)]">{who}</dd>
          </div>
        )}
        {inside && (
          <div>
            <dt className="text-[12px] font-semibold uppercase tracking-[0.08em] text-[var(--hero-decor)]">{labels[1]}</dt>
            <dd className="mt-1 text-[var(--hero-muted)]">{inside}</dd>
          </div>
        )}
      </dl>
      {go && (
        <span className="mt-auto pt-6 text-[16px] font-semibold text-[var(--hero-text)] group-hover:underline underline-offset-[3px]">
          {go} <span aria-hidden="true">→</span>
        </span>
      )}
    </a>
  );
}

/** Підпис над H2 розділу дверей: назва дверей з hero – щоб при прокрутці було видно, де починається інша історія. */
function SectionKicker({ children }: { children: string | null }) {
  if (!children) return null;
  return <p className="mb-3 text-[13px] font-semibold uppercase tracking-[0.12em] text-link">{children}</p>;
}

export default function HomePage() {
  const doc = loadDoc();
  const s = doc.sections;
  const tpl = loadCityMdSections('city-template', 'city', {});

  const h1 = docText(doc, 'h1') ?? '';
  const lead = docText(doc, 'lead');
  const disclaimer = docText(doc, 'disclaimer');
  const labels = (docText(doc, 'door_labels') ?? 'Для кого | Що всередині').split('|').map((x) => x.trim()) as [string, string];

  const cities = linkItems(s.checkups);
  const abroad = linkItems(s.abroad)[0] ?? null;
  const steps = resolvedBlocks(tpl?.sections.how_a).filter((b) => b.type === 'ol' || b.type === 'ul');
  const doctors = linkItems(s.doctors).map((d) => {
    const [line, help] = (d.line ?? '').split('|').map((x) => x.trim());
    return { ...d, line: line || null, help: help || null };
  });
  const doctorsParas = resolvedBlocks(s.doctors).filter((b) => b.type === 'p');
  const helpLabel = docText(doc, 'doctors_help_label');
  const surgery = linkItems(s.surgery);
  const faq = faqItems(s.faq);
  const partnersLink = firstLink(s.partners);
  const teamLink = firstLink(s.team);

  const jsonLd = {
    '@context': 'https://schema.org',
    '@graph': [
      { '@type': 'WebSite', '@id': `${SITE}/#website`, url: URL, name: 'check-up.in.ua', inLanguage: 'uk', publisher: { '@id': ORG_ID } },
      {
        '@type': 'Organization',
        '@id': ORG_ID,
        name: 'check-up.in.ua',
        alternateName: 'Check-Up Центр',
        url: URL,
        logo: `${SITE}/brand/logo-checkup.svg`,
        foundingDate: '2019',
        areaServed: 'UA',
        sameAs: [GOOGLE_PROFILE.url],
      },
      {
        '@type': 'WebPage',
        '@id': `${URL}#webpage`,
        url: URL,
        name: docText(doc, 'title') ?? h1,
        description: docText(doc, 'description') ?? undefined,
        inLanguage: 'uk',
        isPartOf: { '@id': `${SITE}/#website` },
        about: { '@id': ORG_ID },
      },
      ...(faq.length
        ? [
            {
              '@type': 'FAQPage',
              '@id': `${URL}#faq`,
              mainEntity: faq.map((f) => ({ '@type': 'Question', name: f.q, acceptedAnswer: { '@type': 'Answer', text: f.a } })),
            },
          ]
        : []),
    ],
  };

  return (
    <>
      <Header city={null} tone="dark" />
      <main>
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
        <Hero
          tone="dark"
          h1={h1}
          lead={lead ? <p className="max-w-[620px]">{lead}</p> : undefined}
          content={
            <>
              {/* Застереження одразу після ліду – на першому екрані телефона (ui-kit §5.7 v1.19, S1 перевірки UX). */}
              {disclaimer && (
                <div data-hero="caption" className="pt-2 text-[13px] text-[var(--hero-muted)] opacity-70">
                  {disclaimer}
                </div>
              )}
              <div data-hero="card" className="grid grid-cols-1 md:grid-cols-2 gap-5 md:gap-6 pt-4 md:pt-8">
              <Door
                href="#chekapy"
                title={docText(doc, 'door1_title') ?? ''}
                labels={labels}
                who={docText(doc, 'door1_who')}
                inside={docText(doc, 'door1_inside')}
                go={docText(doc, 'door1_go')}
              />
              <Door
                href="#likari"
                title={docText(doc, 'door2_title') ?? ''}
                labels={labels}
                who={docText(doc, 'door2_who')}
                inside={docText(doc, 'door2_inside')}
                go={docText(doc, 'door2_go')}
              />
              </div>
            </>
          }
        />

        <Section tone="white" id="chekapy" className="border-t-4 !border-t-[var(--link)]">
          <div className="max-w-[720px]">
            <SectionKicker>{docText(doc, 'door1_title')}</SectionKicker>
            <MdSectionBody section={s.checkups} paragraphsOnly />
          </div>
          <ul className="mt-6 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-x-8 border-t border-section-border">
            {cities.map((c) => (
              <li key={c.href} className="border-b border-section-border">
                <a href={c.href} className="group flex items-center justify-between gap-4 min-h-14 py-3">
                  <span className="text-[16px] font-semibold text-ink group-hover:text-link">{c.label}</span>
                  <span aria-hidden="true" className="shrink-0 text-link text-[18px]">
                    →
                  </span>
                </a>
              </li>
            ))}
          </ul>
          {abroad && (
            <a
              href={abroad.href}
              className="group mt-6 flex items-center justify-between gap-4 rounded-[12px] border border-section-border bg-white px-5 py-4 max-w-[720px] hover:border-link"
            >
              <span>
                <span className="block text-[16px] font-semibold text-ink group-hover:text-link">{abroad.label}</span>
                {abroad.line && <span className="block mt-0.5 text-[14px] text-text-secondary">{abroad.line}</span>}
              </span>
              <span aria-hidden="true" className="shrink-0 text-link text-[18px]">
                →
              </span>
            </a>
          )}
        </Section>

        {steps.length > 0 && (
          <Section tone="muted" width="read" id="yak-proity">
            {sectionHeading(s.how) && <H2>{sectionHeading(s.how)}</H2>}
            <CityMdBlocks blocks={steps} />
          </Section>
        )}

        <Section tone="white" width="read" id="likari" className="border-t-4 !border-t-[var(--link)]">
          <SectionKicker>{docText(doc, 'door2_title')}</SectionKicker>
          {sectionHeading(s.doctors) && <H2>{sectionHeading(s.doctors)}</H2>}
          <CityMdBlocks blocks={doctorsParas.slice(0, 1)} />
          <ul className="mt-6 border-t border-section-border">
            {doctors.map((d) => (
              <li key={d.href} className="border-b border-section-border">
                <a href={d.href} className="group flex items-center justify-between gap-4 min-h-14 py-3">
                  <span>
                    <span className="block text-[16px] font-semibold text-ink group-hover:text-link">{d.label}</span>
                    {d.line && <span className="block mt-0.5 text-[14px] text-text-secondary">{d.line}</span>}
                    {d.help && (
                      <span className="block mt-1 text-[14px] text-text-primary">
                        {helpLabel && <span className="font-semibold">{helpLabel} </span>}
                        {d.help}
                      </span>
                    )}
                  </span>
                  <span aria-hidden="true" className="shrink-0 text-link text-[18px]">
                    →
                  </span>
                </a>
              </li>
            ))}
          </ul>
          <CityMdBlocks blocks={doctorsParas.slice(1)} />
        </Section>

        {surgery.length > 0 && (
          <Section tone="muted" width="read" id="khirurhiia">
            <MdSectionBody section={s.surgery} paragraphsOnly />
            <LinkRows items={surgery} />
          </Section>
        )}

        {faq.length > 0 && <FaqBlock heading={sectionHeading(s.faq)} items={faq} reviewer={NO_REVIEWER} tone="white" />}

        <Section tone="muted" width="read" id="klinikam">
          <MdSectionBody section={{ ...s.partners, blocks: s.partners.blocks.filter((b) => !(b.type === 'p' && b.content.length === 1 && b.content[0].type === 'link')) }} />
          {partnersLink && (
            <p className="mt-4">
              <a href={partnersLink.href} className={MD_LINK}>
                {partnersLink.label}
              </a>
            </p>
          )}
        </Section>

        <Section tone="white" width="read" id="komanda">
          <MdSectionBody section={{ ...s.team, blocks: s.team.blocks.filter((b) => !(b.type === 'p' && b.content.length === 1 && b.content[0].type === 'link')) }} />
          <AuthorAndRating doc={doc} />
          {teamLink && (
            <p className="mt-4">
              <a href={teamLink.href} className={MD_LINK}>
                {teamLink.label}
              </a>
            </p>
          )}
        </Section>
      </main>
      <SiteFooter city={null} />
    </>
  );
}
