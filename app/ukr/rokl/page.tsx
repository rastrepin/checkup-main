import type { Metadata } from 'next';
import Header from '@/components/frame/Header';
import Hero from '@/components/frame/Hero';
import Section from '@/components/frame/Section';
import GeoBlock from '@/components/frame/GeoBlock';
import CtaBanner from '@/components/frame/CtaBanner';
import SiteFooter from '@/components/frame/SiteFooter';
import { ButtonLink } from '@/components/frame/Button';
import { InfoCard, Lead, StageScale } from '@/components/frame/TextBlocks';
import BookingFlow, { BookCta } from '@/components/city/BookingFlow';
import ClinicBranchCard from '@/components/clinic/ClinicBranchCard';
import ClinicFounder from '@/components/clinic/ClinicFounder';
import { readClinic, readClinicData, type ClinicSection } from '@/lib/clinics/content';
import { SITE_URL } from '@/lib/seo/approved-routes';
import { INDEX_ROBOTS } from '@/lib/seo/robots';

// Сторінка клініки на основному домені: РОКЛ ім. Ю. Семенюка, Рівне (за зразком Файної клініки, app/ukr/fajna-clinic).
// Крок 1 (правило двох кроків, Ігор 06.12): тексти Tilda дослівно – content/clinics/rokl.md;
// картки 4 програм і 13 лікарів – знімок каталогів Tilda 12.12 (content/clinics/rokl.data.json).
// Сторінки програм і лікарів лишаються на Tilda за своїми адресами /ukr/rokl/tproduct/…, картки ведуть туди.
// Запис – BookingFlow без програми: заявка з clinic_slug rokl → платформа (Telegram немає; пошта – checkup-platform PR #320).
// Перемикання = адреса /ukr/rokl в approved-routes.json; до того – чернетка (?drafts=1 на прев'ю).

const SLUG = 'rokl';
const URL = `${SITE_URL}/ukr/${SLUG}`;
const CITY = 'rivne';
const BOOK = 'Записатися';

const c = readClinic(SLUG);
const data = readClinicData(SLUG);
const S = c.sections;
const CLINIC_SLUG = c.front.clinic_slug;
const CLINIC_ID = '33ea09e3-14b3-433a-b95d-5cc1ecfef10e';

export const metadata: Metadata = {
  title: { absolute: c.front.title },
  description: c.front.description,
  robots: INDEX_ROBOTS,
  alternates: { canonical: URL },
  openGraph: { title: c.front.title, description: c.front.description, url: URL, locale: 'uk_UA', type: 'website' },
};

const price = (n: number) => `${n.toLocaleString('uk-UA').replace(/ /g, ' ')} грн`;

function H2({ children, id }: { children: React.ReactNode; id?: string }) {
  return (
    <h2 id={id} className="text-[24px] lg:text-[28px] font-bold text-ink leading-tight">
      {children}
    </h2>
  );
}

function Paragraphs({ items }: { items: string[] }) {
  return (
    <>
      {items.map((p) => (
        <p key={p} className="mt-4 text-text-secondary leading-relaxed">
          {p}
        </p>
      ))}
    </>
  );
}

function ItemsGrid({ sec, cols = 2 }: { sec: ClinicSection; cols?: 2 | 3 }) {
  return (
    <div className={`mt-[var(--space-block)] grid gap-[var(--space-grid)] md:grid-cols-2 ${cols === 3 ? 'xl:grid-cols-3' : ''}`}>
      {sec.items.map((it) => (
        <InfoCard key={it.title} title={it.title}>
          {it.paragraphs.map((p) => (
            <p key={p} className="text-[15px] text-text-secondary leading-relaxed">
              {p}
            </p>
          ))}
          {it.list.length > 0 && (
            <ul className="mt-3 list-disc pl-5 space-y-1 text-[15px] text-text-secondary leading-relaxed">
              {it.list.map((l) => (
                <li key={l}>{l}</li>
              ))}
            </ul>
          )}
        </InfoCard>
      ))}
    </div>
  );
}

export default function Page() {
  const hero = S.hero;
  const branch = S.branches.items[0];
  const mission = S.mission;
  const [directorName, ...directorRole] = (mission.quote?.author ?? '').split(', ');

  const jsonLd = {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'Hospital',
        '@id': `${URL}#clinic`,
        name: branch.title,
        url: URL,
        description: c.front.description,
        address: { '@type': 'PostalAddress', streetAddress: 'вул. Київська, 78-г', addressLocality: 'Рівне', addressCountry: 'UA' },
        openingHours: 'Mo-Fr 08:00-18:00',
      },
      {
        '@type': 'BreadcrumbList',
        itemListElement: [
          { '@type': 'ListItem', position: 1, name: 'Check-up в Рівному', item: `${SITE_URL}/ukr/rivne` },
          { '@type': 'ListItem', position: 2, name: hero.title, item: URL },
        ],
      },
    ],
  };

  return (
    <div>
      <Header city={null} tone="dark" />
      <main className="text-ink">
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
        <Hero
          tone="dark"
          breadcrumbs={
            <nav aria-label="Breadcrumb">
              <a href="/ukr/rivne">Check-up в Рівному</a>
              <span className="mx-1.5">/</span>
              <span aria-current="page">{hero.title}</span>
            </nav>
          }
          eyebrow="Клініка в Рівному"
          h1={hero.title}
          h1Tail={hero.paragraphs[0]}
          lead={hero.paragraphs[1]}
          cta={<BookCta sourceCta="clinic_hero" label={BOOK} variant="hero" className="w-full lg:w-auto" />}
        />

        <Section tone="white" width="read" id="pro-likarniu">
          <H2>{S.about.title}</H2>
          <Lead>{S.about.paragraphs[0]}</Lead>
          <Paragraphs items={S.about.paragraphs.slice(1, -1)} />
          <p className="mt-4 text-[14px] text-text-secondary">{S.about.paragraphs[S.about.paragraphs.length - 1]}</p>
        </Section>

        <Section tone="muted" id="lokatsiia">
          <H2>{S.branches.title}</H2>
          <div className="mt-[var(--space-block)] grid gap-[var(--space-grid)] md:grid-cols-2">
            <ClinicBranchCard title={branch.title} address={branch.fields['адреса']} hours={branch.fields['графік']} details={[]} />
          </div>
        </Section>

        <Section tone="white" width="read" id="dyrektor">
          <H2>{mission.title}</H2>
          <ClinicFounder name={directorName} role={directorRole.join(', ')} paragraphs={mission.paragraphs} />
        </Section>

        <Section tone="muted" id="prohramy">
          <H2>{S.programs.title}</H2>
          <div className="max-w-[720px]">
            <Paragraphs items={S.programs.paragraphs} />
          </div>
          <div className="mt-[var(--space-block)] grid gap-[var(--space-grid)] md:grid-cols-2">
            {data.programs.map((p) => {
              const intro = p.blocks.find((b): b is { text: string[] } => 'text' in b)?.text[0];
              const list = p.blocks.find((b): b is { list: string[] } => 'list' in b)?.list ?? [];
              return (
                <article key={p.uid} className="flex flex-col bg-white border-[1.5px] border-[var(--border)] rounded-[var(--radius-lg)] p-[var(--space-card)]">
                  <h3 className="text-[19px] font-bold text-ink leading-snug">{p.title}</h3>
                  {intro && <p className="mt-2 text-[15px] text-text-secondary leading-relaxed">{intro}</p>}
                  {list.length > 0 && (
                    <ul className="mt-3 list-disc pl-5 space-y-1 text-[15px] text-text-secondary leading-relaxed">
                      {list.slice(0, 4).map((l) => (
                        <li key={l}>{l}</li>
                      ))}
                    </ul>
                  )}
                  <div className="mt-auto pt-5">
                    <p className="font-serif text-[20px] font-bold text-ink leading-tight">{price(p.price)}</p>
                    <ButtonLink href={p.url} variant="secondary" size="md" fullWidth className="mt-3">
                      Детальніше про програму
                    </ButtonLink>
                  </div>
                </article>
              );
            })}
          </div>
        </Section>

        <Section tone="white" id="likari">
          <H2>{S.doctors.title}</H2>
          <div className="max-w-[720px]">
            <Paragraphs items={S.doctors.paragraphs} />
            {S.doctors.list.length > 0 && (
              <ul className="mt-4 list-disc pl-5 space-y-1 text-text-secondary leading-relaxed">
                {S.doctors.list.map((l) => (
                  <li key={l}>{l}</li>
                ))}
              </ul>
            )}
          </div>
          <div className="mt-[var(--space-block)] grid gap-[var(--space-grid)] sm:grid-cols-2 lg:grid-cols-3">
            {data.doctors.map((d) => (
              <article key={d.uid} className="flex flex-col bg-white border border-[var(--border)] rounded-[var(--radius-lg)] overflow-hidden">
                {d.photo && (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img src={d.photo} alt={d.name} loading="lazy" className="w-full aspect-[4/3] object-cover object-top bg-bg-muted" />
                )}
                <div className="flex flex-col flex-1 p-[var(--space-card)]">
                  <h3 className="text-[17px] font-semibold text-ink leading-snug">{d.name}</h3>
                  <p className="mt-1 text-[15px] text-text-secondary leading-snug">{d.roles.join(' · ')}</p>
                  {d.experience && <p className="mt-2 text-[14px] text-text-secondary leading-snug">{d.experience}</p>}
                  <div className="mt-auto pt-4">
                    {d.price ? (
                      <p className="text-[15px] text-ink">
                        Консультація <span className="font-semibold">{price(d.price)}</span>
                      </p>
                    ) : null}
                    <a href={d.url} className="mt-2 inline-block text-[15px] text-link underline underline-offset-[3px]">
                      Про лікаря
                    </a>
                  </div>
                </div>
              </article>
            ))}
          </div>
        </Section>

        <Section tone="muted" id="diahnostyka">
          <div className="max-w-[720px]">
            <H2>{S.diagnostics.title}</H2>
            <Paragraphs items={S.diagnostics.paragraphs} />
          </div>
          <ItemsGrid sec={S.diagnostics} cols={3} />
        </Section>

        <Section tone="white" width="read" id="profilaktyka">
          <H2>{S.team.title}</H2>
          {S.team.items.map((it) => (
            <ClinicFounder key={it.title} name={it.title} role={it.fields['посада']} paragraphs={it.paragraphs} />
          ))}
        </Section>

        <Section tone="muted" width="read" id="yak-prokhodyt">
          <H2>{S.steps.title}</H2>
          <StageScale
            items={S.steps.items.map((it, i) => [
              String(i + 1),
              <span key={it.title}>
                <span className="font-semibold">{it.title}.</span> {it.paragraphs.join(' ')}
              </span>,
            ])}
          />
        </Section>

        <GeoBlock tone="white" paragraphs={[`${branch.title}, Рівне`]} addresses={[branch.fields['адреса']]} />

        <CtaBanner id="zapys" h2={S.form.title} cta={<BookCta sourceCta="clinic_form" label={BOOK} className="w-full sm:w-auto" />} />
      </main>
      <SiteFooter city={null} />
      <BookingFlow programs={[]} branches={[]} clinicId={CLINIC_ID} clinicSlug={CLINIC_SLUG} city={CITY} />
    </div>
  );
}
