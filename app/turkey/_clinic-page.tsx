// Сторінка клініки обох мов: /turkey/{клініка} (ru) і /ukr/turkey/{клініка} (uk) – TURKEY-MIGRATION.md v0.6, розділ 3; хвиля C.
// Лише наявні компоненти каркасу. Мова обирає тексти, підписи і поля *_ru / *_ua (app/turkey/_locale.ts).
// Порядок: Hero (H1 і рядок під ним – Tilda) → про клініку (Tilda) → програми з бази (ProgramCard + Accordion + BookCta)
// → «Как проходит check-up» (Tilda, StageScale) → GEO-блок → форма (BookCta + BookingFlow).
// ru: тексти – дослівно з docs/turkey/tilda/ (lib/turkey/content.generated.ts); підписи – docs/turkey/ui-ru.json.
// uk: тексти – docs/turkey/uk/content.json; підписи – docs/turkey/ui-uk.json; тексти програм з бази – словник docs/turkey/uk/programs.json.

import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import Header from '@/components/frame/Header';
import Hero from '@/components/frame/Hero';
import Section from '@/components/frame/Section';
import Accordion from '@/components/frame/Accordion';
import ProgramCard from '@/components/frame/ProgramCard';
import GeoBlock from '@/components/frame/GeoBlock';
import SiteFooter from '@/components/frame/SiteFooter';
import { CheckList, InfoCard, StageScale } from '@/components/frame/TextBlocks';
import BookingFlow, { BookCta } from '@/components/city/BookingFlow';
import { formatPrice, type Currency } from '@/lib/format/price';
import { fillLabel } from '@/lib/format/labels';
import { fetchTurkeyClinic, type TurkeyClinicKey, type TurkeyProgram } from '@/lib/turkey/data';
import { Breadcrumbs, Disclaimer, JsonLd, TURKEY_CITY, formatPriceDate } from './_shared';
import { TURKEY_SITE, turkeyAlternates, turkeyLocale, turkeyPath, type TurkeyLang, type TurkeyLocale } from './_locale';

// ru: Title і H1 – як на Tilda (знімок 15.11.2026, розділ 1 документа); зміна – лише в кроці оптимізації.
const TITLES_RU: Record<TurkeyClinicKey, string> = {
  livhospital: 'Пройти check-up в LIV Hospital | Стамбул, Турция',
  acibadem: 'Пройти check-up в Acibadem | Стамбул, Турция',
  anadolu: 'Check-up в клинике Анадолу | Турция',
};

export function turkeyClinicMetadata(key: TurkeyClinicKey, lang: TurkeyLang): Metadata {
  const url = `${TURKEY_SITE}${turkeyPath(lang, key)}`;
  const seo = turkeyLocale(lang).seo(key);
  const title = lang === 'ru' ? TITLES_RU[key] : (seo.title as string);
  return {
    // ru – absolute: без суфікса «| check-up.in.ua» з root layout, Title дослівно як на Tilda. uk – з суфіксом.
    title: lang === 'ru' ? { absolute: title } : title,
    description: seo.description,
    alternates: turkeyAlternates(lang, key),
    openGraph: { title, description: seo.ogDescription, url, type: 'website', ...(lang === 'uk' ? { locale: 'uk_UA' } : {}) },
  };
}

function Groups({ groups, t }: { groups: { group: string; items: string[] }[]; t: (s: string) => string }) {
  return (
    <div className="space-y-4 text-[15px] text-text-secondary leading-relaxed pb-2">
      {groups.map((g, i) => (
        <div key={`${g.group}-${i}`}>
          {g.group && <p className="font-semibold text-ink mb-1">{t(g.group)}</p>}
          <ul className="list-disc pl-5 space-y-1">
            {g.items.map((it) => (
              <li key={it}>{t(it)}</li>
            ))}
          </ul>
        </div>
      ))}
    </div>
  );
}

function ProgramBlock({ program, multi, sourceCta, loc }: { program: TurkeyProgram; multi: boolean; sourceCta: string; loc: TurkeyLocale }) {
  const d = program.details;
  const L = loc.cardLabels;
  const t = loc.t;
  const currency = loc.currency as Currency;
  const rawComposition: unknown = program.composition;
  const composition = (Array.isArray(rawComposition) ? rawComposition : []) as { group: string; items: string[] }[];
  const meta = d?.duration ? [`${L.duration}: ${t(d.duration)}`] : [];
  const sections = (
    <>
      {d?.description && d.description.length > 0 && (
        <Accordion as="h4" size="sm" summary={L.description}>
          <div className="space-y-3 text-[15px] text-text-secondary leading-relaxed pb-2">
            {d.description.map((s) => (
              <p key={s}>{t(s)}</p>
            ))}
          </div>
        </Accordion>
      )}
      {d?.goals && d.goals.length > 0 && (
        <Accordion as="h4" size="sm" summary={L.goals}>
          <ul className="list-disc pl-5 space-y-1 text-[15px] text-text-secondary leading-relaxed pb-2">
            {d.goals.map((s) => (
              <li key={s}>{t(s)}</li>
            ))}
          </ul>
        </Accordion>
      )}
      {composition.length > 0 && (
        <Accordion as="h4" size="sm" summary={L.composition}>
          <Groups groups={composition} t={t} />
        </Accordion>
      )}
      {d?.preparation && d.preparation.length > 0 && (
        <Accordion as="h4" size="sm" summary={L.preparation}>
          <Groups groups={d.preparation} t={t} />
        </Accordion>
      )}
    </>
  );
  return (
    <ProgramCard
      id={`program-${program.slug}`}
      buyId={`program-buy-${program.slug}`}
      title={loc.programName(program)}
      meta={meta}
      sections={sections}
      buy={
        <>
          <p className="text-[30px] font-bold text-[var(--brand-primary)] leading-tight" style={{ fontFamily: "'Source Serif 4', Georgia, serif" }} data-price={program.price_discount}>
            {formatPrice(program.price_discount, currency)}
          </p>
          {program.price_date && <p className="text-[13px] text-text-secondary -mt-2">{fillLabel(L.priceDate, { date: formatPriceDate(program.price_date) })}</p>}
          <BookCta programSlug={program.slug} sourceCta={`${sourceCta}_card`} label={loc.bookCtaLabel} variant={multi ? 'secondary' : 'primary'} />
        </>
      }
    >
      {d?.summary && <p className="mt-3 text-[16px] text-ink leading-relaxed">{t(d.summary)}</p>}
    </ProgramCard>
  );
}

export default async function TurkeyClinicPage({ clinicKey, lang }: { clinicKey: TurkeyClinicKey; lang: TurkeyLang }) {
  const data = await fetchTurkeyClinic(clinicKey);
  if (!data.clinic) notFound();
  const { clinic, branches, programs } = data;
  const loc = turkeyLocale(lang);
  const c = loc.texts.clinics[clinicKey];
  const heading = loc.seo(clinicKey);
  const url = `${TURKEY_SITE}${turkeyPath(lang, clinicKey)}`;
  const sourceCta = `turkey_${clinicKey}`;
  const multi = programs.length > 1;
  // Лише LIV і Anadolu мають блок (на Acibadem його немає в abroad).
  const advantages = c.advantages ?? null;

  // Тексти опису: перший рядок і абзаци – <p>; короткі рядки-перелік (Acibadem) – CheckList, як на Tilda.
  const [firstAbout, ...restAbout] = c.about;
  const isList = (t: string) => t.length < 80;
  const aboutParas = [firstAbout, ...restAbout.filter((t) => !isList(t))].filter(Boolean);
  const aboutList = restAbout.filter(isList);

  const jsonLd = {
    '@context': 'https://schema.org',
    '@type': 'MedicalClinic',
    name: clinic.name,
    url,
    ...(branches.length > 0 ? { address: branches.map((b) => ({ '@type': 'PostalAddress', streetAddress: loc.branchAddress(b).address })) } : {}),
    makesOffer: programs.map((p) => ({
      '@type': 'Offer',
      priceCurrency: p.currency,
      price: p.price_discount,
      itemOffered: { '@type': 'Service', name: loc.programName(p) },
    })),
  };

  return (
    <div lang={lang}>
      <Header city={null} tone="dark" lang={lang} />
      <main className="text-[#0b1a24]">
        <JsonLd data={jsonLd} />

        <Hero
          tone="dark"
          breadcrumbs={<Breadcrumbs items={[{ label: c.crumbs[0], href: loc.homeHref }, { label: c.crumbs[1], href: turkeyPath(lang) }, { label: c.crumbs[2] }]} />}
          h1Size="clamp(30px, 5vw, 56px)"
          h1={heading.h1}
          lead={heading.lead ?? c.sub}
          reassurance={loc.disclaimer ? <Disclaimer text={loc.disclaimer} /> : undefined}
        />

        <Section tone="white" width="read" id="o-klinike">
          <div className="space-y-4 text-[16px] leading-relaxed text-text-secondary">
            {aboutParas.map((t) => (
              <p key={t}>{t}</p>
            ))}
          </div>
          {aboutList.length > 0 && <CheckList items={aboutList} />}
        </Section>

        {/* «Ключевые преимущества» з abroad (хвиля B, розділ 3, п. 1а): Anadolu – з чотирма підзаголовками. */}
        {advantages && (
          <Section tone="white" width="read" id="preimushchestva">
            <h2 className="text-[24px] lg:text-[28px] font-bold text-ink leading-tight">{advantages.title}</h2>
            {advantages.groups.length === 1 && !advantages.groups[0].title ? (
              <CheckList items={[...advantages.groups[0].items]} />
            ) : (
              <div className="mt-5 grid gap-4">
                {advantages.groups.map((g) => (
                  <InfoCard key={g.title} title={g.title ?? ''}>
                    <CheckList items={[...g.items]} />
                  </InfoCard>
                ))}
              </div>
            )}
          </Section>
        )}

        {programs.length > 0 && (
          <Section tone="muted" id="programmy">
            <div className="flex flex-col gap-4 max-w-[1000px]">
              {programs.map((p) => (
                <ProgramBlock key={p.id} program={p} multi={multi} sourceCta={sourceCta} loc={loc} />
              ))}
            </div>
          </Section>
        )}

        <Section tone="white" width="read" id="kak-prohodit">
          <h2 className="text-[24px] lg:text-[28px] font-bold text-ink leading-tight">{c.howTitle}</h2>
          <StageScale
            items={c.howSteps.map((s) => [
              s.num,
              <span key={s.num}>
                <span className="font-semibold">{s.name}.</span> {s.text}
              </span>,
            ])}
          />
        </Section>

        {/* GEO-блок: клініка, Стамбул, адреса філій з бази. Затвердженого тексту GEO для /turkey* немає – лише ці дані (розділ 3, п. 5). */}
        <GeoBlock tone="muted" paragraphs={[`${clinic.name}, ${loc.geoCity}`]} addresses={branches.map((b) => loc.branchAddress(b).address)} />

        <Section tone="white" width="read" id="forma">
          <h2 className="text-[24px] lg:text-[28px] font-bold text-ink leading-tight">{c.formTitle}</h2>
          <div className="mt-5 max-w-sm">
            <BookCta sourceCta={`${sourceCta}_form`} label={loc.bookCtaLabel} />
          </div>
        </Section>
      </main>
      <SiteFooter city={null} lang={lang} />
      <BookingFlow
        programs={programs}
        branches={branches.map((b) => ({ id: b.id, address_ua: b.address_ua, metro_ua: b.metro_ua, ...loc.branchAddress(b) }))}
        clinicId={clinic.id}
        clinicSlug={clinic.slug}
        city={TURKEY_CITY}
        labels={loc.bookingLabels}
        currency={loc.currency as Currency}
        policyHref={loc.policyHref}
        programNames={Object.fromEntries(programs.map((p) => [p.slug, loc.programName(p)]))}
      />
    </div>
  );
}
