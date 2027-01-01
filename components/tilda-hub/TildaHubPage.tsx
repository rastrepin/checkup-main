import type { Metadata } from 'next';
import type { ReactNode } from 'react';
import Header from '@/components/frame/Header';
import SiteFooter from '@/components/frame/SiteFooter';
import Hero from '@/components/frame/Hero';
import Section from '@/components/frame/Section';
import BookingFlow, { BookCta } from '@/components/city/BookingFlow';
import { INDEX_ROBOTS } from '@/lib/seo/robots';
import { formatPrice } from '@/lib/format/price';
import { loadTildaHub, type TildaLine, type TildaSection } from '@/lib/tilda-hubs/content';
import { fetchTildaHubOffers } from '@/lib/tilda-hubs/offers';
import { tildaHub } from '@/lib/tilda-hubs/registry';

// Хаб з Tilda, крок 1 (перенос дослівно). Каркас – components/frame (Header, Hero, Section, SiteFooter),
// запис – BookingFlow без клініки: заявка йде в контрольний чат (етап 1 міграції), маршрут заявок не змінюється.
// Програми клінік – лише з бази (checkup_programs). Ціни з карток Tilda не показуються.

const SITE = 'https://check-up.in.ua';

export function tildaHubMetadata(key: string): Metadata {
  const c = loadTildaHub(key);
  const url = `${SITE}${c.path}`;
  return {
    title: { absolute: c.title },
    description: c.description ?? undefined,
    robots: INDEX_ROBOTS,
    alternates: { canonical: url },
    openGraph: {
      title: c.title,
      description: c.description ?? undefined,
      url,
      type: 'website',
      ...(c.og_image ? { images: [c.og_image] } : {}),
    },
  };
}

function linkify(line: TildaLine, className = 'text-link underline underline-offset-[3px] hover:decoration-2'): ReactNode {
  const href = line[2];
  if (!href) return line[1];
  return (
    <a href={href} className={className}>
      {line[1]}
    </a>
  );
}

type Group =
  | { kind: 'h2' | 'h3' | 'lead' | 'p'; line: TildaLine }
  | { kind: 'ul'; items: TildaLine[] }
  | { kind: 'faq'; items: { q: TildaLine; a: TildaLine[] }[] };

function groupLines(lines: TildaLine[]): Group[] {
  const out: Group[] = [];
  for (const l of lines) {
    const role = l[0];
    const last = out[out.length - 1];
    if (role === 'li' || role === 'td') {
      if (last?.kind === 'ul') last.items.push(l);
      else if (last?.kind === 'faq' && last.items.length > 0) last.items[last.items.length - 1].a.push(l);
      else out.push({ kind: 'ul', items: [l] });
    } else if (role === 'q') {
      if (last?.kind === 'faq') last.items.push({ q: l, a: [] });
      else out.push({ kind: 'faq', items: [{ q: l, a: [] }] });
    } else if (role === 'a') {
      if (last?.kind === 'faq' && last.items.length > 0) last.items[last.items.length - 1].a.push(l);
      else out.push({ kind: 'p', line: l });
    } else if (role === 'h2' || role === 'h3' || role === 'lead') {
      out.push({ kind: role, line: l });
    } else {
      out.push({ kind: 'p', line: l });
    }
  }
  return out;
}

function renderGroup(g: Group, i: number): ReactNode {
  switch (g.kind) {
    case 'h2':
      return (
        <h2 key={i} className="font-serif font-bold text-navy mt-2 mb-4" style={{ fontSize: 'clamp(24px, 3vw, 34px)', lineHeight: 1.2 }}>
          {linkify(g.line)}
        </h2>
      );
    case 'h3':
      return (
        <h3 key={i} className="font-semibold text-navy text-[18px] mt-6 mb-2">
          {linkify(g.line)}
        </h3>
      );
    case 'lead':
      return (
        <p key={i} className="text-[17px] leading-[1.6] text-text-secondary mt-2">
          {linkify(g.line)}
        </p>
      );
    case 'p':
      return (
        <p key={i} className="leading-relaxed text-text-primary mt-3">
          {linkify(g.line)}
        </p>
      );
    case 'ul':
      return (
        <ul key={i} className="list-disc pl-5 mt-3 space-y-1.5 leading-relaxed text-text-primary">
          {g.items.map((l, j) => (
            <li key={j}>{linkify(l)}</li>
          ))}
        </ul>
      );
    case 'faq':
      return (
        <div key={i} className="mt-4 divide-y divide-section-border border-y border-section-border">
          {g.items.map((it, j) => (
            <details key={j} className="group py-3">
              <summary className="cursor-pointer list-none font-semibold text-navy flex justify-between gap-4 [&::-webkit-details-marker]:hidden">
                <span>{it.q[1]}</span>
                <span aria-hidden className="shrink-0 transition-transform group-open:rotate-45">+</span>
              </summary>
              <div className="mt-2 space-y-2 leading-relaxed text-text-primary">
                {it.a.map((a, k) => (
                  <p key={k}>{linkify(a)}</p>
                ))}
              </div>
            </details>
          ))}
        </div>
      );
  }
}

function SectionBody({ s }: { s: TildaSection }) {
  if (s.table) {
    const [head, ...rows] = s.table;
    return (
      <div className="overflow-x-auto mt-2">
        <table className="w-full text-left text-[15px] border-collapse">
          <thead>
            <tr>
              {head.map((c, i) => (
                <th key={i} className="py-2 pr-4 border-b border-border-strong font-semibold text-navy">
                  {c}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {rows.map((r, i) => (
              <tr key={i}>
                {r.map((c, j) => (
                  <td key={j} className="py-2 pr-4 border-b border-section-border text-text-primary">
                    {c}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    );
  }
  return <>{groupLines(s.lines ?? []).map(renderGroup)}</>;
}

/** Секції Tilda зливаються: заголовок-секція без тексту (h2 сам) і наступна секція – одна Section. */
function mergeSections(sections: TildaSection[]): TildaSection[][] {
  const out: TildaSection[][] = [];
  for (const s of sections) {
    const startsWithH2 = s.lines?.[0]?.[0] === 'h2';
    const prev = out[out.length - 1];
    const prevIsBareHeading = prev && prev.length > 0 && prev.every((p) => (p.lines ?? []).every((l) => l[0] === 'h2' || l[0] === 'lead'));
    if (!prev || (startsWithH2 && !prevIsBareHeading)) out.push([s]);
    else prev.push(s);
  }
  return out;
}

export default async function TildaHubPage({ hubKey }: { hubKey: string }) {
  const hub = tildaHub(hubKey);
  const c = loadTildaHub(hubKey);
  const offers = await fetchTildaHubOffers(hub);
  const url = `${SITE}${c.path}`;

  const faq = c.sections
    .flatMap((s) => groupLines(s.lines ?? []))
    .flatMap((g) => (g.kind === 'faq' ? g.items : []))
    .map((it) => ({
      '@type': 'Question',
      name: it.q[1],
      acceptedAnswer: { '@type': 'Answer', text: it.a.map((a) => a[1]).join(' ') },
    }));

  const crumbs = c.breadcrumbs.filter((b) => b[0] && b[0] !== '→');
  const jsonLd: object[] = [
    { '@context': 'https://schema.org', '@type': 'MedicalWebPage', name: c.h1, url },
    {
      '@context': 'https://schema.org',
      '@type': 'BreadcrumbList',
      itemListElement: [
        { '@type': 'ListItem', position: 1, name: 'check-up.in.ua', item: SITE },
        ...crumbs.map((b, i) => ({
          '@type': 'ListItem',
          position: i + 2,
          name: b[0],
          item: b[1] ? `${SITE}${b[1].replace(/^https?:\/\/check-up\.in\.ua/, '')}` : i === crumbs.length - 1 ? url : undefined,
        })),
      ],
    },
    ...(faq.length > 0 ? [{ '@context': 'https://schema.org', '@type': 'FAQPage', mainEntity: faq }] : []),
  ];

  const groups = mergeSections(c.sections);

  return (
    <>
      <Header city={hub.headerCity} tone="light" />
      <main className="text-text-primary">
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
        <Hero
          tone="light"
          breadcrumbs={
            <nav aria-label="Breadcrumb">
              <a href="/">check-up.in.ua</a>
              {crumbs.map((b, i) => (
                <span key={i}>
                  <span className="mx-1.5">/</span>
                  {b[1] ? <a href={b[1].replace(/^https?:\/\/check-up\.in\.ua/, '')}>{b[0]}</a> : <span>{b[0]}</span>}
                </span>
              ))}
            </nav>
          }
          h1={c.h1}
          lead={
            c.hero_rest.length > 0 ? (
              <>
                {c.hero_rest.map((l, i) => (
                  <p key={i}>{l[1]}</p>
                ))}
              </>
            ) : undefined
          }
          cta={<BookCta sourceCta="tilda-hub-hero" label="Записатися" variant="hero" lead={{ entryPoint: 'page' }} />}
        />

        {offers.length > 0 && (
          <Section tone="muted" id="programs">
            <ul className="grid gap-4 md:grid-cols-2">
              {offers.map(({ program, clinicName }) => (
                <li key={program.id} className="bg-white border border-section-border rounded-[var(--radius-lg)] p-[var(--space-card)] flex flex-col gap-3">
                  <p className="font-semibold text-navy text-[18px]">{program.name_ua}</p>
                  {clinicName && <p className="text-text-secondary text-[15px]">{clinicName}</p>}
                  <p className="font-semibold text-navy">{formatPrice(program.price_discount)}</p>
                  <BookCta programSlug={program.slug} sourceCta="tilda-hub-program" label="Записатися" variant="secondary" lead={{ entryPoint: 'page' }} />
                </li>
              ))}
            </ul>
          </Section>
        )}

        {groups.map((g, i) => (
          <Section key={g[0].rec} tone={i % 2 === 0 ? 'white' : 'muted'} width="read">
            {g.map((s) => (
              <SectionBody key={s.rec} s={s} />
            ))}
          </Section>
        ))}

        <Section tone={groups.length % 2 === 0 ? 'white' : 'muted'} width="read">
          <div className="flex flex-col gap-3 items-start">
            <BookCta sourceCta="tilda-hub-bottom" label="Записатися" variant="primary" className="max-w-[360px]" lead={{ entryPoint: 'page' }} />
            {c.updated && <p className="text-[13px] text-text-secondary">Оновлено: {c.updated}</p>}
          </div>
        </Section>
      </main>
      <BookingFlow programs={offers.map((o) => o.program)} branches={[]} clinicId="" clinicSlug="" city={hub.dbCity ?? 'ukraine'} />
      <SiteFooter city={hub.headerCity} />
    </>
  );
}
