import type { Metadata } from 'next';
import Header from '@/components/frame/Header';
import Hero from '@/components/frame/Hero';
import Section from '@/components/frame/Section';
import GeoBlock from '@/components/frame/GeoBlock';
import CtaBanner from '@/components/frame/CtaBanner';
import SiteFooter from '@/components/frame/SiteFooter';
import { InfoCard, Lead, StageScale } from '@/components/frame/TextBlocks';
import BookingFlow, { BookCta } from '@/components/city/BookingFlow';
import StickyMobileCta from '@/components/program-page/StickyMobileCta';
import { ButtonLink } from '@/components/frame/Button';
import Image from 'next/image';
import ClinicGallery from '@/components/clinic/ClinicGallery';
import ClinicBranchCard from '@/components/clinic/ClinicBranchCard';
import ClinicFounder from '@/components/clinic/ClinicFounder';
import { priceDiscount } from '@/lib/programs/price';
import { readClinic, readClinicData, type ClinicQuote, type ClinicSection } from '@/lib/clinics/content';
import { SITE_URL } from '@/lib/seo/approved-routes';
import type { CheckupProgram } from '@/lib/types';
import { INDEX_ROBOTS } from '@/lib/seo/robots';

// Сторінка клініки на основному домені: Файна Клініка, Київ (SEO-INTENT-MAP v4.8 §4б; рішення Ігоря 12.12 – 1А 2А 3А).
// Крок 1 (правило двох кроків): тексти Tilda дослівно – content/clinics/fajna-clinic.md;
// картки 12 програм і 13 лікарів – знімок каталогів Tilda (content/clinics/fajna-clinic.data.json).
// Програми і лікарі лишаються на Tilda за своїми адресами /ukr/fajna-clinic/tproduct/… (approved-routes – точний збіг),
// картки ведуть туди. Запис – BookingFlow без програми: заявка з clinic_slug fayna-klinika (telegram_chat_id порожній →
// контрольний чат, як для інших клінік без чату).
// Перемикання = злиття в main з адресою в approved-routes.json; до того – чернетка (?drafts=1 на прев'ю).

const SLUG = 'fajna-clinic';
const URL = `${SITE_URL}/ukr/${SLUG}`;
const CITY = 'kyiv';
const BOOK = 'Записатися';

const c = readClinic(SLUG);
const data = readClinicData(SLUG);
const S = c.sections;
const CLINIC_SLUG = c.front.clinic_slug;
const CLINIC_ID = '7fa61e08-c794-4997-9b57-6156da47a19a';

export const metadata: Metadata = {
  title: { absolute: c.front.title },
  description: c.front.description,
  robots: INDEX_ROBOTS,
  alternates: { canonical: URL },
  openGraph: { title: c.front.title, description: c.front.description, url: URL, locale: 'uk_UA', type: 'website' },
};

// Програми клініки поки лише в Tilda (у checkup_programs їх немає): для форми запису будуємо мінімальні записи з data.json.
// selected_program_slug у заявці – «fajna-<uid Tilda>», program_name і price – з картки.
const programSlug = (uid: string | number) => `fajna-${uid}`;
const bookingPrograms: CheckupProgram[] = data.programs.map((p, i) => ({
  id: String(p.uid),
  clinic_id: CLINIC_ID,
  slug: programSlug(p.uid),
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
}));
const price = (n: number) => `${n.toLocaleString('uk-UA').replace(/ /g, ' ')} грн`;

function H2({ children, id }: { children: React.ReactNode; id?: string }) {
  return (
    <h2 id={id} className="text-[24px] lg:text-[28px] font-bold text-ink leading-tight">
      {children}
    </h2>
  );
}

function Quote({ q }: { q?: ClinicQuote }) {
  if (!q?.text) return null;
  return (
    <figure className="mt-6 border-l-[3px] border-[var(--border)] pl-5">
      <blockquote className="font-serif text-[18px] leading-[1.6] text-ink italic">
        {q.text}
      </blockquote>
      {q.author && <figcaption className="mt-2 text-[15px] text-text-secondary">{q.author}</figcaption>}
    </figure>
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

function ItemsGrid({ sec }: { sec: ClinicSection }) {
  return (
    <div className="mt-[var(--space-block)] grid gap-[var(--space-grid)] md:grid-cols-2">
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
  const branches = S.branches.items;
  const mission = S.mission;
  const founder = mission.quote?.author;
  const [founderName, ...founderRole] = (founder ?? '').split(', ');
  const gallery = data.gallery ?? [];
  const heroPhoto = gallery[0];

  const jsonLd = {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'MedicalClinic',
        '@id': `${URL}#clinic`,
        name: hero.title,
        url: URL,
        description: c.front.description,
        ...(heroPhoto ? { image: heroPhoto.src.startsWith('/') ? `${SITE_URL}${heroPhoto.src}` : heroPhoto.src } : {}),
        department: branches.map((b) => ({
          '@type': 'MedicalClinic',
          name: b.title,
          address: { '@type': 'PostalAddress', streetAddress: b.fields['адреса'], addressLocality: 'Київ', addressCountry: 'UA' },
          openingHours: 'Mo-Su 07:30-21:00',
        })),
      },
      {
        '@type': 'BreadcrumbList',
        itemListElement: [
          { '@type': 'ListItem', position: 1, name: 'Check-up в Києві', item: `${SITE_URL}/ukr/kiev` },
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
          id="hero"
          tone="dark"
          breadcrumbs={
            <nav aria-label="Breadcrumb">
              <a href="/ukr/kiev">Check-up в Києві</a>
              <span className="mx-1.5">/</span>
              <span aria-current="page">{hero.title}</span>
            </nav>
          }
          eyebrow="Клініка в Києві"
          h1={hero.title}
          h1Tail={hero.paragraphs[0]}
          lead={hero.paragraphs[1]}
          cta={<ButtonLink href="#prohramy" variant="hero" size="lg" className="w-full lg:w-auto">Обрати програму</ButtonLink>}
          aside={
            heroPhoto && (
              <Image
                src={heroPhoto.src}
                alt={heroPhoto.alt}
                width={heroPhoto.w}
                height={heroPhoto.h}
                priority
                sizes="(min-width: 1024px) 520px, 100vw"
                className="hidden lg:block w-full h-auto rounded-[var(--radius-lg)]"
              />
            )
          }
        />

        <Section tone="white" width="read" id="pro-kliniku">
          <H2>{S.about.title}</H2>
          <Lead>{S.about.paragraphs[0]}</Lead>
          <p className="mt-4 text-[14px] text-text-secondary">{S.about.paragraphs[1]}</p>
        </Section>

        {gallery.length > 0 && S.gallery && (
          <Section tone="white" id="prostir">
            <H2>{S.gallery.title}</H2>
            <ClinicGallery photos={gallery.slice(1)} initial={6} moreLabel={(n) => `Показати ще ${n} фото`} />
          </Section>
        )}

        <Section tone="muted" id="filii">
          <H2>{S.branches.title}</H2>
          <div className="mt-[var(--space-block)] grid gap-[var(--space-grid)] md:grid-cols-2">
            {branches.map((b) => (
              <ClinicBranchCard
                key={b.title}
                title={b.title}
                address={b.fields['адреса']}
                hours={b.fields['графік']}
                photo={data.branch_photos?.[b.title]}
                details={[
                  ...(b.fields['напрямки'] ? [{ label: 'Медичні напрямки', value: b.fields['напрямки'] }] : []),
                  ...(b.fields['діагностика'] ? [{ label: 'Діагностика', value: b.fields['діагностика'] }] : []),
                ]}
              >
                {b.paragraphs.map((p) => (
                  <p key={p} className="mt-3 text-[15px] text-text-secondary leading-relaxed">
                    {p}
                  </p>
                ))}
              </ClinicBranchCard>
            ))}
          </div>
        </Section>

        <Section tone="white" width="read" id="misiia">
          <H2>{mission.title}</H2>
          <ClinicFounder
            name={founderName}
            role={founderRole.join(', ')}
            photo={data.founder ? { src: data.founder.photo, w: data.founder.w, h: data.founder.h } : undefined}
            paragraphs={mission.paragraphs}
          />
        </Section>

        <Section tone="muted" id="prohramy">
          <H2>{S.programs.title}</H2>
          <div className="mt-[var(--space-block)] grid gap-[var(--space-grid)] md:grid-cols-2 xl:grid-cols-3">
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
                    {(() => {
                      // Ціна зі знижкою – ui-kit 6.8: ціна (Source Serif 20/700), закреслена ціна в клініці 14px, бейдж «−N%».
                      const disc = priceDiscount(p.price_old, p.price);
                      return (
                        <p className="flex flex-wrap items-baseline gap-x-2">
                          <span className="font-serif text-[20px] font-bold text-ink leading-tight">
                            {price(p.price)}
                          </span>
                          {disc && (
                            <>
                              <s className="text-[14px] text-text-secondary">
                                <span className="sr-only">Ціна в клініці без знижки: </span>
                                {price(disc.regular)}
                              </s>
                              <span className="text-[13px] font-semibold text-ink bg-bg-subtle rounded-[var(--radius-sm)] px-1.5 py-0.5">−{disc.pct}%</span>
                            </>
                          )}
                        </p>
                      );
                    })()}
                    {/* Запис на програму – secondary-кнопка в картці (програм на сторінці 2+, ui-kit §6.1); форма відкривається з обраною програмою. */}
                    <BookCta programSlug={programSlug(p.uid)} sourceCta="clinic_program" lead={{ entryPoint: 'page' }} label={BOOK} variant="secondary" className="mt-3" />
                    <a href={p.url} className="mt-3 inline-block text-[15px] text-link underline underline-offset-[3px]">
                      Детальніше про програму
                    </a>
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
                  {d.experience && <p className="mt-2 text-[14px] text-text-secondary leading-snug">{d.experience.split('. ')[0].replace(/\.$/, '')}</p>}
                  <div className="mt-auto pt-4">
                    <p className="text-[15px] text-ink">
                      Консультація <span className="font-semibold">{price(d.price)}</span>
                    </p>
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
            <Quote q={S.diagnostics.quote} />
          </div>
          <ItemsGrid sec={S.diagnostics} />
        </Section>

        <Section tone="white" id="servis">
          <H2>{S.service.title}</H2>
          <ItemsGrid sec={S.service} />
          <div className="max-w-[720px]">
            <Quote q={S.service.quote} />
          </div>
        </Section>

        <Section tone="muted" id="materynstvo">
          <div className="max-w-[720px]">
            <H2>{S.maternity.title}</H2>
            <Quote q={S.maternity.quote} />
          </div>
          <ItemsGrid sec={S.maternity} />
        </Section>

        <Section tone="white" width="read" id="yak-prokhodyt">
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

        <GeoBlock tone="muted" paragraphs={[`${hero.title}, Київ`]} addresses={branches.map((b) => `${b.title}: ${b.fields['адреса']}`)} />

        <CtaBanner id="zapys" h2={S.form.title} cta={<BookCta sourceCta="clinic_form" label="Записатися на консультацію" className="w-full sm:w-auto" />} />
      </main>
      <SiteFooter city={null} />
      {/* Закріплена панель на телефоні (ui-kit v1.25 §6.12а): після hero; схована, поки на екрані картки програм або форма. Відкриває форму з вибором програми. */}
      <StickyMobileCta
        programNameShort={`${data.programs.length} програм, ціна від`}
        price={Math.min(...data.programs.map((p) => p.price))}
        sourceCta="clinic_sticky"
        revealAfterId="hero"
        hideWhenVisibleId={['prohramy', 'zapys']}
        labels={{ book: 'Обрати програму' }}
      />
      <BookingFlow programs={bookingPrograms} branches={[]} clinicId={CLINIC_ID} clinicSlug={CLINIC_SLUG} city={CITY} />
    </div>
  );
}
