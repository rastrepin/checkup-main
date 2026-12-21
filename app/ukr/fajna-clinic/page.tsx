import type { Metadata } from 'next';
import Header from '@/components/frame/Header';
import Hero from '@/components/frame/Hero';
import Section from '@/components/frame/Section';
import GeoBlock from '@/components/frame/GeoBlock';
import CtaBanner from '@/components/frame/CtaBanner';
import SiteFooter from '@/components/frame/SiteFooter';
import { Lead, StageScale } from '@/components/frame/TextBlocks';
import BookingFlow, { BookCta } from '@/components/city/BookingFlow';
import StickyMobileCta from '@/components/program-page/StickyMobileCta';
import { ButtonLink } from '@/components/frame/Button';
import Image from 'next/image';
import ClinicGallery from '@/components/clinic/ClinicGallery';
import ClinicBranchCard from '@/components/clinic/ClinicBranchCard';
import ClinicFounder from '@/components/clinic/ClinicFounder';
import ClinicProgramCard from '@/components/clinic/ClinicProgramCard';
import { ClinicSectionHeading, ClinicParagraphs, ClinicQuote, ClinicInfoGrid } from '@/components/clinic/ClinicText';
import { formatPrice } from '@/lib/format/price';
import ClinicDoctorsBySpecialty from '@/components/clinic/ClinicDoctorsBySpecialty';
import { loadCheckupBranches } from '@/lib/clinics/checkup-branches';
import { readClinic, readClinicData } from '@/lib/clinics/content';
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

export default async function Page() {
  const bookingBranches = await loadCheckupBranches(CLINIC_ID);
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
          <ClinicSectionHeading>{S.about.title}</ClinicSectionHeading>
          <Lead>{S.about.paragraphs[0]}</Lead>
          <p className="mt-4 text-[14px] text-text-secondary">{S.about.paragraphs[1]}</p>
        </Section>

        {gallery.length > 0 && S.gallery && (
          <Section tone="white" id="prostir">
            <ClinicSectionHeading>{S.gallery.title}</ClinicSectionHeading>
            <ClinicGallery photos={gallery.slice(1)} initial={6} moreLabel={(n) => `Показати ще ${n} фото`} />
          </Section>
        )}

        <Section tone="muted" id="filii">
          <ClinicSectionHeading>{S.branches.title}</ClinicSectionHeading>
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
          <ClinicSectionHeading>{mission.title}</ClinicSectionHeading>
          <ClinicFounder
            name={founderName}
            role={founderRole.join(', ')}
            photo={data.founder ? { src: data.founder.photo, w: data.founder.w, h: data.founder.h } : undefined}
            paragraphs={mission.paragraphs}
          />
        </Section>

        <Section tone="muted" id="prohramy">
          <ClinicSectionHeading>{S.programs.title}</ClinicSectionHeading>
          <div className="mt-[var(--space-block)] grid gap-[var(--space-grid)] md:grid-cols-2 xl:grid-cols-3">
            {data.programs.map((p) => (
              <ClinicProgramCard
                key={p.uid}
                title={p.title}
                intro={p.blocks.find((b): b is { text: string[] } => 'text' in b)?.text[0]}
                points={p.blocks.find((b): b is { list: string[] } => 'list' in b)?.list ?? []}
                price={p.price}
                priceOld={p.price_old}
                programSlug={programSlug(p.uid)}
                url={p.url}
              />
            ))}
          </div>
        </Section>

        <Section tone="white" id="likari">
          <ClinicSectionHeading>{S.doctors.title}</ClinicSectionHeading>
          <div className="max-w-[720px]">
            <ClinicParagraphs items={S.doctors.paragraphs} />
          </div>
          <ClinicDoctorsBySpecialty doctors={data.doctors} price={(n) => formatPrice(n)} />
        </Section>

        <Section tone="muted" id="diahnostyka">
          <div className="max-w-[720px]">
            <ClinicSectionHeading>{S.diagnostics.title}</ClinicSectionHeading>
            <ClinicParagraphs items={S.diagnostics.paragraphs} />
            <ClinicQuote text={S.diagnostics.quote?.text} author={S.diagnostics.quote?.author} />
          </div>
          <ClinicInfoGrid items={S.diagnostics.items} />
        </Section>

        <Section tone="white" id="servis">
          <ClinicSectionHeading>{S.service.title}</ClinicSectionHeading>
          <ClinicInfoGrid items={S.service.items} />
          <div className="max-w-[720px]">
            <ClinicQuote text={S.service.quote?.text} author={S.service.quote?.author} />
          </div>
        </Section>

        <Section tone="muted" id="materynstvo">
          <div className="max-w-[720px]">
            <ClinicSectionHeading>{S.maternity.title}</ClinicSectionHeading>
            <ClinicQuote text={S.maternity.quote?.text} author={S.maternity.quote?.author} />
          </div>
          <ClinicInfoGrid items={S.maternity.items} />
        </Section>

        <Section tone="white" width="read" id="yak-prokhodyt">
          <ClinicSectionHeading>{S.steps.title}</ClinicSectionHeading>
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
      <BookingFlow programs={bookingPrograms} branches={bookingBranches} clinicId={CLINIC_ID} clinicSlug={CLINIC_SLUG} city={CITY} />
    </div>
  );
}
