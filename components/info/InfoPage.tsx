// Інформаційна сторінка без даних клінік (міграція з Tilda, крок 1): вигляд – каркас components/frame,
// тексти – content/info/<slug>.md (lib/info/content.ts). Лікарів і телефонів немає; ціни – лише «від N грн» біля міст (cityPrices, з бази).
// Програми чекапів – темний hero, решта – світлий (ui-kit §5.1).

import type { Metadata } from 'next';
import type { ReactNode } from 'react';
import Accordion from '@/components/frame/Accordion';
import { ButtonLink } from '@/components/frame/Button';
import Header from '@/components/frame/Header';
import Hero, { type HeroTone } from '@/components/frame/Hero';
import Section from '@/components/frame/Section';
import SiteFooter from '@/components/frame/SiteFooter';
import { InfoCard } from '@/components/frame/TextBlocks';
import CertificateForm from '@/components/info/CertificateForm';
import { priceText } from '@/lib/cities/hub-data';
import { readInfo, type InfoBlock, type InfoSection } from '@/lib/info/content';
import { SITE_URL } from '@/lib/seo/approved-routes';
import { INDEX_ROBOTS } from '@/lib/seo/robots';

export interface InfoCrumb { name: string; href: string }

/** languages – адреси мовної пари (hreflang), якщо друга версія теж на Next.js. */
export function infoMetadata(slug: string, languages?: { uk: string; ru: string }): Metadata {
  const { front } = readInfo(slug);
  const url = SITE_URL + front.url;
  return {
    title: { absolute: front.title },
    description: front.description,
    robots: INDEX_ROBOTS,
    alternates: {
      canonical: url,
      ...(languages && { languages: { uk: SITE_URL + languages.uk, ru: SITE_URL + languages.ru } }),
    },
    openGraph: { title: front.title, description: front.description, url, type: 'website' },
  };
}

const LINK = 'text-link underline underline-offset-[3px]';

/** **жирний** і [текст](адреса) у рядку тексту. */
function inline(text: string): ReactNode[] {
  return text.split(/(\*\*[^*]+\*\*|\[[^\]]+\]\([^)]+\))/).map((part, i) => {
    if (part.startsWith('**')) return <strong key={i} className="font-semibold text-ink">{part.slice(2, -2)}</strong>;
    const link = part.match(/^\[([^\]]+)\]\(([^)]+)\)$/);
    if (!link) return part;
    const external = /^https?:/.test(link[2]);
    return (
      <a key={i} href={link[2]} className={LINK} {...(external && { target: '_blank', rel: 'noopener nofollow' })}>
        {link[1]}
      </a>
    );
  });
}

function Blocks({ blocks }: { blocks: InfoBlock[] }) {
  return (
    <div className="space-y-3 text-[16px] leading-relaxed text-text-secondary">
      {blocks.map((b, i) => {
        if (b.type === 'p') return <p key={i}>{inline(b.text)}</p>;
        const items = b.items.map((t, j) => <li key={j}>{inline(t)}</li>);
        return b.type === 'ul' ? (
          <ul key={i} className="list-disc pl-5 space-y-1.5 marker:text-link">{items}</ul>
        ) : (
          <ol key={i} start={b.start} className="list-decimal pl-5 space-y-1.5 marker:text-link">{items}</ol>
        );
      })}
    </div>
  );
}

function SectionBody({ section, cityPrices }: { section: InfoSection; cityPrices?: Record<string, number> }) {
  const { kind, items } = section;
  if (kind === 'cities') {
    const links = section.blocks.flatMap((b) => (b.type === 'ul' ? b.items : []));
    return (
      <ul className="flex flex-wrap gap-3">
        {links.map((l) => {
          const [, name, href] = l.match(/^\[([^\]]+)\]\(([^)]+)\)$/) ?? [];
          const price = cityPrices?.[href];
          return (
            <li key={l}>
              <ButtonLink href={href} variant="secondary" size="md">
                {price ? `${name} – від ${priceText(price)} грн` : name}
              </ButtonLink>
            </li>
          );
        })}
      </ul>
    );
  }
  return (
    <>
      {section.blocks.length > 0 && <Blocks blocks={section.blocks} />}
      {items.length > 0 && kind === 'accordion' && (
        <div className={`border-b border-section-border ${section.blocks.length > 0 ? 'mt-6' : ''}`}>
          {items.map((it) => (
            <Accordion key={it.title} summary={it.title} as="h3">
              <Blocks blocks={it.blocks} />
            </Accordion>
          ))}
        </div>
      )}
      {items.length > 0 && kind === 'steps' && (
        <ol className={`space-y-6 ${section.blocks.length > 0 ? 'mt-6' : ''}`}>
          {items.map((it, i) => (
            <li key={it.title} className="flex gap-4 items-start">
              <span
                aria-hidden="true"
                className="shrink-0 w-10 h-10 rounded-full bg-[var(--brand-primary-soft)] text-link font-serif font-bold flex items-center justify-center"
              >
                {i + 1}
              </span>
              <div>
                <h3 className="text-[17px] font-bold text-ink leading-snug mb-1.5">{it.title}</h3>
                <Blocks blocks={it.blocks} />
              </div>
            </li>
          ))}
        </ol>
      )}
      {items.length > 0 && (kind === 'cards' || kind === 'links') && (
        <div className={`grid gap-5 md:grid-cols-2 ${section.blocks.length > 0 ? 'mt-6' : ''}`}>
          {items.map((it) => (
            <InfoCard key={it.title} title={it.title}>
              <Blocks blocks={it.blocks} />
            </InfoCard>
          ))}
        </div>
      )}
    </>
  );
}

export default function InfoPage({
  slug,
  tone,
  crumbs,
  cityPrices,
}: {
  slug: string;
  tone: HeroTone;
  crumbs: InfoCrumb[];
  /** Мінімальна ціна за адресою міста з розділу «cities»: «Місто – від N грн». */
  cityPrices?: Record<string, number>;
}) {
  const { front, sections } = readInfo(slug);
  const city = front.city ?? null;
  const hasForm = front.form === 'certificate' && city !== null;
  const jsonLd = {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: [...crumbs, { name: front.h1, href: front.url }].map((c, i) => ({
      '@type': 'ListItem',
      position: i + 1,
      name: c.name,
      item: SITE_URL + c.href,
    })),
  };

  return (
    <div className="bg-white min-h-screen" lang={front.lang}>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
      <Header city={city} tone={tone} lang={front.lang} />
      <main>
        <Hero
          tone={tone}
          h1Size="clamp(30px, 4.4vw, 52px)"
          breadcrumbs={
            <nav aria-label={front.lang === 'ru' ? 'Навигация' : 'Навігація'}>
              {crumbs.map((c) => (
                <span key={c.href}>
                  <a href={c.href}>{c.name}</a>
                  <span aria-hidden="true"> › </span>
                </span>
              ))}
              <span>{front.h1}</span>
            </nav>
          }
          eyebrow={front.eyebrow}
          h1={front.h1}
          lead={front.lead}
          cta={hasForm && <ButtonLink href="#zamovyty">Замовити сертифікат</ButtonLink>}
        />
        {sections.map((s, i) => {
          const body = (
            <>
              {s.title && (
                <h2 className="font-display font-bold text-ink text-[24px] lg:text-[30px] leading-[1.2] mb-5">{s.title}</h2>
              )}
              <SectionBody section={s} cityPrices={cityPrices} />
            </>
          );
          return (
            <Section key={i} tone={i % 2 ? 'muted' : 'white'} width={s.kind === 'cards' || s.kind === 'links' || s.kind === 'cities' ? 'container' : 'read'}>
              {s.kind === 'notice' ? (
                <div role="note" className="border-l-4 border-link bg-brand-primary-soft rounded-[var(--radius-md)] p-[var(--space-card)]">{body}</div>
              ) : (
                body
              )}
            </Section>
          );
        })}
        {hasForm && (
          <Section id="zamovyty" tone={sections.length % 2 ? 'muted' : 'white'}>
            <CertificateForm city={city} />
          </Section>
        )}
      </main>
      <SiteFooter city={city} lang={front.lang} />
    </div>
  );
}
