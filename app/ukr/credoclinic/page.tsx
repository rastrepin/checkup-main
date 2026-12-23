import type { Metadata } from 'next';
import Image from 'next/image';
import Header from '@/components/frame/Header';
import Hero from '@/components/frame/Hero';
import Section from '@/components/frame/Section';
import Accordion from '@/components/frame/Accordion';
import GeoBlock from '@/components/frame/GeoBlock';
import CtaBanner from '@/components/frame/CtaBanner';
import SiteFooter from '@/components/frame/SiteFooter';
import { ButtonLink } from '@/components/frame/Button';
import { countText } from '@/components/frame/ProgramCard';
import BookingFlow, { BookCta } from '@/components/city/BookingFlow';
import DoctorBookingFlow, { type DoctorBookingFormat } from '@/components/doctor/DoctorBookingFlow';
import StickyMobileCta from '@/components/program-page/StickyMobileCta';
import ClinicBranchCard from '@/components/clinic/ClinicBranchCard';
import ClinicProgramList, { type ClinicProgramListItem } from '@/components/clinic/ClinicProgramList';
import ClinicFounder from '@/components/clinic/ClinicFounder';
import ClinicDoctorsBySpecialty, { ClinicDoctorRow } from '@/components/clinic/ClinicDoctorsBySpecialty';
import ClinicForWhom, { type ForWhomGroup } from '@/components/clinic/ClinicForWhom';
import { ClinicSectionHeading, ClinicParagraphs, ClinicInfoGrid } from '@/components/clinic/ClinicText';
import { readClinic, readClinicData, type ClinicProgram } from '@/lib/clinics/content';
import { fetchProgramComposition, type ProgramComposition } from '@/lib/programs/composition';
import { formatPrice } from '@/lib/format/price';
import { db } from '@/lib/supabase';
import { loadCheckupBranches } from '@/lib/clinics/checkup-branches';
import { SITE_URL } from '@/lib/seo/approved-routes';
import { INDEX_ROBOTS } from '@/lib/seo/robots';
import type { CheckupProgram } from '@/lib/types';

// Сторінка клініки на основному домені: Кредоклінік, Ужгород (унікальна сторінка, рішення Ігоря 23.12.2026: 1А 2А 3Б 4А).
// Акцент – вибір «для кого» (ClinicForWhom): лікарі, програми і можливості для обраної людини. Тексти – блок «Для кого»
// сторінки Tilda, content/clinics/credoclinic.md. Програми чекапу за віком – з бази (checkup_programs); цільові, дитячі
// й ведення вагітності – credoclinic.data.json (ціни credoclinic.com.ua, 23.12), у базі їх немає.
// Лікарі – усі з сайту клініки; власні сторінки мають лише лікарі з карток Tilda, решта – «Записатися» з ПІБ у заявці.
// Перемикання = адреса в approved-routes.json; до того – чернетка (?drafts=1 на прев'ю).

export const revalidate = 3600;

const SLUG = 'credoclinic';
const NAME = 'Кредоклінік';
const URL = `${SITE_URL}/ukr/${SLUG}`;
const CITY = 'uzhgorod';

const c = readClinic(SLUG);
const data = readClinicData(SLUG);
const S = c.sections;
const CLINIC_ID = '36fb2086-8cff-48de-a5a3-6fddcc060389';
const FRONT = { src: '/assets/clinics/credoclinic/front.jpg', w: 600, h: 400, alt: 'Кредоклінік на вул. Капушанській, Ужгород' };

const FOUNDER_PHOTOS: Record<string, { src: string; w: number; h: number }> = {
  'Юрій Рубіш': { src: '/assets/clinics/credoclinic/rubish-yurii.webp', w: 260, h: 260 },
  'Наталія Рубіш': { src: '/assets/clinics/credoclinic/rubish-nataliia.webp', w: 300, h: 300 },
};

const DOCTOR_FORMATS: DoctorBookingFormat[] = [{ id: CITY, value: CITY, label: 'Ужгород', address: 'Ужгород – Кредоклінік, вул. Капушанська, 6А', price: null }];

// Ключі panel – ключі розділів .md. «Після 60 років» – спільна панель жінок і чоловіків.
const GROUPS: ForWhomGroup[] = [
  { key: 'w', label: 'Для жінки', options: [{ panel: 'w-do-40', label: 'До 40 років' }, { panel: 'w-vid-40', label: 'Після 40 років' }, { panel: 'pislia-60', label: 'Після 60 років' }] },
  { key: 'm', label: 'Для чоловіка', options: [{ panel: 'm-do-40', label: 'До 40 років' }, { panel: 'm-vid-40', label: 'Після 40 років' }, { panel: 'pislia-60', label: 'Після 60 років' }] },
  { key: 'c', label: 'Для дитини', options: [{ panel: 'dity-0-6', label: '0–6 років' }, { panel: 'dity-7-17', label: '7–17 років' }] },
  { key: 'p', label: 'Для вагітної', options: [{ panel: 'vahitnist', label: 'Ведення вагітності' }] },
];
const PANELS = [...new Set(GROUPS.flatMap((g) => g.options.map((o) => o.panel)))];

export const metadata: Metadata = {
  title: { absolute: c.front.title },
  description: c.front.description,
  robots: INDEX_ROBOTS,
  alternates: { canonical: URL },
  openGraph: {
    title: c.front.title,
    description: c.front.description,
    url: URL,
    locale: 'uk_UA',
    type: 'website',
    images: [{ url: `${SITE_URL}${FRONT.src}`, width: FRONT.w, height: FRONT.h }],
  },
};

interface Row {
  booking: CheckupProgram;
  item: ClinicProgramListItem;
}

const payable = (p: CheckupProgram) => p.price_discount ?? p.price_regular ?? null;

/** «2 консультації · 4 обстеження · 9 аналізів» – лічильники складу з бази, як у каталогах міст. */
function countsLine(c: ProgramComposition): string | undefined {
  const parts = [
    ...(c.counts.consultations > 0 ? [countText(c.counts.consultations, ['консультація', 'консультації', 'консультацій'])] : []),
    ...(c.counts.diagnostics > 0 ? [countText(c.counts.diagnostics, ['обстеження', 'обстеження', 'обстежень'])] : []),
    ...(c.counts.analyses > 0 ? [countText(c.counts.analyses, ['аналіз', 'аналізи', 'аналізів'])] : []),
  ];
  return parts.length ? parts.join(' · ') : undefined;
}

// Перелінковка (SEO): програма → вікова сторінка Ужгорода.
const agePage = (sex: 'female' | 'male', age: string, label: string) => ({ href: `/ukr/${sex}-checkup/${age}/uzhgorod`, label });
const COMPARE: Record<string, { href: string; label: string }> = {
  'zhinky-18-29': agePage('female', 'do-30-rokiv', 'Чекап для жінок до 30 років в Ужгороді'),
  'zhinky-30-39': agePage('female', 'do-40-rokiv', 'Чекап для жінок 30–40 років в Ужгороді'),
  'zhinky-40-49': agePage('female', '40-50-rokiv', 'Чекап для жінок 40–50 років в Ужгороді'),
  'zhinky-50': agePage('female', 'vid-50-rokiv', 'Чекап для жінок від 50 років в Ужгороді'),
  'zhinky-50-rozshyrenyi': agePage('female', 'vid-50-rokiv', 'Чекап для жінок від 50 років в Ужгороді'),
  'choloviky-18-29': agePage('male', 'do-30-rokiv', 'Чекап для чоловіків до 30 років в Ужгороді'),
  'choloviky-30-39': agePage('male', 'do-40-rokiv', 'Чекап для чоловіків 30–40 років в Ужгороді'),
  'choloviky-40-49': agePage('male', '40-50-rokiv', 'Чекап для чоловіків 40–50 років в Ужгороді'),
  'choloviky-50': agePage('male', 'vid-50-rokiv', 'Чекап для чоловіків від 50 років в Ужгороді'),
  'choloviky-50-rozshyrenyi': agePage('male', 'vid-50-rokiv', 'Чекап для чоловіків від 50 років в Ужгороді'),
};

async function programsFromDb(): Promise<Row[]> {
  try {
    const sb = db() as any;
    const { data: rows } = await sb
      .from('checkup_programs')
      .select('*')
      .eq('clinic_id', CLINIC_ID)
      .eq('program_type', 'clinic')
      .eq('is_active', true)
      .order('sort_order', { ascending: true });
    return await Promise.all(
      ((rows ?? []) as CheckupProgram[]).map(async (p) => {
        const comp = await fetchProgramComposition(p.id, { programName: p.name_ua, clinicName: NAME }, p.composition);
        return {
          booking: p,
          item: {
            slug: p.slug,
            title: p.name_ua,
            intro: countsLine(comp),
            points: [comp.consultationsSummary, comp.instrumentalSummary, comp.labSummary].filter(Boolean) as string[],
            price: payable(p),
            priceOld: p.price_discount != null && p.price_regular !== p.price_discount ? p.price_regular : null,
            compare: COMPARE[p.slug] ?? null,
          },
        };
      }),
    );
  } catch {
    return [];
  }
}

/** Програми, яких немає в базі: мінімальний запис для форми з data.json (як на сторінці Файної). */
function rowFromData(p: ClinicProgram, i: number): Row {
  return {
    booking: {
      id: p.uid,
      clinic_id: CLINIC_ID,
      slug: p.uid,
      name_ua: p.group === 'v' ? `Ведення вагітності, ${p.title}` : p.title,
      name_ru: p.title,
      gender: null,
      age_group: null,
      price_regular: p.price_old ?? p.price,
      price_discount: p.price,
      consultations_count: null,
      analyses_count: null,
      diagnostics_count: null,
      composition: {},
      is_specialized: true,
      is_active: true,
      sort_order: 100 + i,
    } as CheckupProgram,
    item: { slug: p.uid, title: p.title, points: p.blocks.flatMap((b) => ('list' in b ? b.list : [])), price: p.price, priceOld: p.price_old ?? null },
  };
}

const doctorByUid = new Map(data.doctors.map((d) => [d.uid, d]));
const SUB = 'text-[17px] font-bold text-ink';

/** Панель «для кого»: вступ, лікарі, програми, коли звертатися, можливості. Програми іншої статі ховає group-data-[who]. */
function SegmentPanel({ id, rows }: { id: string; rows: Map<string, Row> }) {
  const s = S[id];
  const part = (title: string) => s.items.find((i) => i.title === title)?.list ?? [];
  const doctors = part('Лікарі').map((l) => {
    const [uid, note] = l.split(' | ');
    return { doctor: doctorByUid.get(uid), note };
  });
  const items = part('Програми').flatMap((slug) => rows.get(slug)?.item ?? []);
  const forSex = (sex: 'w' | 'm') => items.filter((i) => !i.slug.startsWith(sex === 'w' ? 'choloviky-' : 'zhinky-'));
  const bySex = forSex('w').length !== items.length && forSex('m').length !== items.length;
  return (
    <div className="max-w-[720px]">
      <h3 className="text-[22px] font-bold text-ink leading-tight">{s.title}</h3>
      <ClinicParagraphs items={s.paragraphs} />

      <h4 className={`mt-8 ${SUB}`}>Лікарі</h4>
      <ul className="mt-3 space-y-2">
        {doctors.map(({ doctor, note }) =>
          doctor ? (
            <li key={doctor.uid}>
              <ClinicDoctorRow doctor={doctor} note={note} price={(n) => formatPrice(n)} />
            </li>
          ) : null,
        )}
      </ul>

      {items.length > 0 && (
        <>
          <h4 className={`mt-8 ${SUB}`}>Програми</h4>
          {bySex ? (
            <>
              <div className="group-data-[who=m]/who:hidden [&>div]:mt-3">
                <ClinicProgramList items={forSex('w')} sourceCta="clinic_for_whom" />
              </div>
              <div className="group-data-[who=w]/who:hidden [&>div]:mt-3">
                <ClinicProgramList items={forSex('m')} sourceCta="clinic_for_whom" />
              </div>
            </>
          ) : (
            <div className="[&>div]:mt-3">
              <ClinicProgramList items={items} sourceCta="clinic_for_whom" />
            </div>
          )}
        </>
      )}

      <div className="mt-8 border-b border-section-border">
        <Accordion as="h4" summary="Коли звертатися">
          <ul className="list-disc pl-5 space-y-1">
            {s.list.map((l) => (
              <li key={l}>{l}</li>
            ))}
          </ul>
        </Accordion>
        <Accordion as="h4" summary="Можливості клініки">
          <ul className="list-disc pl-5 space-y-1">
            {part('Можливості').map((l) => (
              <li key={l}>{l}</li>
            ))}
          </ul>
        </Accordion>
      </div>
    </div>
  );
}

export default async function Page() {
  const [bookingBranches, checkups] = await Promise.all([loadCheckupBranches(CLINIC_ID), programsFromDb()]);
  const extra = data.programs.map(rowFromData);
  const targeted = data.programs.flatMap((p, i) => (p.group === 't' ? [extra[i].item] : []));
  const all = [...checkups, ...extra];
  const rows = new Map(all.map((r) => [r.item.slug, r]));
  const listed = [...checkups.map((r) => r.item), ...targeted];
  const prices = listed.map((p) => p.price).filter((n): n is number => n != null);
  const branch = S.branches.items[0];

  const jsonLd = {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'MedicalClinic',
        '@id': `${URL}#clinic`,
        name: NAME,
        url: URL,
        description: c.front.description,
        image: `${SITE_URL}${FRONT.src}`,
        address: { '@type': 'PostalAddress', streetAddress: branch.fields['адреса'], addressLocality: 'Ужгород', addressCountry: 'UA' },
        openingHours: ['Mo-Fr 08:00-19:00', 'Sa 08:00-16:00'],
        hasOfferCatalog: {
          '@type': 'OfferCatalog',
          name: S.programs.title,
          itemListElement: listed
            .filter((p) => p.price != null)
            .map((p) => ({ '@type': 'Offer', itemOffered: { '@type': 'MedicalProcedure', name: p.title }, price: p.price, priceCurrency: 'UAH' })),
        },
      },
      {
        '@type': 'BreadcrumbList',
        itemListElement: [
          { '@type': 'ListItem', position: 1, name: 'Check-up в Ужгороді', item: `${SITE_URL}/ukr/uzhgorod` },
          { '@type': 'ListItem', position: 2, name: NAME, item: URL },
        ],
      },
    ],
  };

  return (
    <div>
      <Header city="uzhgorod" tone="dark" />
      <main className="text-ink">
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
        <Hero
          id="hero"
          tone="dark"
          breadcrumbs={
            <nav aria-label="Breadcrumb">
              <a href="/ukr/uzhgorod">Check-up в Ужгороді</a>
              <span className="mx-1.5">/</span>
              <span aria-current="page">{NAME}</span>
            </nav>
          }
          eyebrow="Клініка в Ужгороді"
          h1={S.hero.title}
          h1Size="clamp(32px, 4.4vw, 54px)"
          lead={S.hero.paragraphs[0]}
          cta={<ButtonLink href="#dlia-koho" variant="hero" size="lg" className="w-full lg:w-auto">Підібрати лікаря і програму</ButtonLink>}
          aside={
            <Image
              src={FRONT.src}
              alt={FRONT.alt}
              width={FRONT.w}
              height={FRONT.h}
              priority
              sizes="(min-width: 1024px) 520px, 100vw"
              className="hidden lg:block w-full h-auto rounded-[var(--radius-lg)]"
            />
          }
        />

        <Section tone="white" id="dlia-koho">
          <div className="max-w-[720px]">
            <ClinicSectionHeading>{S['for-whom'].title}</ClinicSectionHeading>
            <ClinicParagraphs items={S['for-whom'].paragraphs} />
          </div>
          <ClinicForWhom
            clinic={SLUG}
            groups={GROUPS}
            whoLabel={S['for-whom'].title}
            ageLabel="Який вік?"
            panels={PANELS.map((key) => ({ key, node: <SegmentPanel id={key} rows={rows} /> }))}
          />
        </Section>

        <Section tone="muted" width="read" id="prohramy">
          <ClinicSectionHeading>{S.programs.title}</ClinicSectionHeading>
          <ClinicParagraphs items={S.programs.paragraphs} />
          {checkups.length > 0 && <ClinicProgramList items={checkups.map((r) => r.item)} />}
          <p className="mt-10 text-[19px] font-bold text-ink leading-snug">{S.targeted.title}</p>
          <ClinicProgramList items={targeted} />
        </Section>

        <Section tone="white" id="likari">
          <div className="max-w-[720px]">
            <ClinicSectionHeading>{S.doctors.title}</ClinicSectionHeading>
            <ClinicParagraphs items={S.doctors.paragraphs} />
          </div>
          <ClinicDoctorsBySpecialty doctors={data.doctors} price={(n) => formatPrice(n)} />
        </Section>

        <Section tone="muted" id="yak-prokhodyt">
          <ClinicSectionHeading>{S.steps.title}</ClinicSectionHeading>
          <ClinicInfoGrid items={S.steps.items} />
        </Section>

        <Section tone="white" id="obladnannia">
          <ClinicSectionHeading>{S.equipment.title}</ClinicSectionHeading>
          <ClinicInfoGrid items={S.equipment.items} />
        </Section>

        <Section tone="muted" width="read" id="zasnovnyky">
          <ClinicSectionHeading>{S.founders.title}</ClinicSectionHeading>
          {S.founders.items.map((p) => (
            <ClinicFounder key={p.title} name={p.title} role={p.fields['роль']} photo={FOUNDER_PHOTOS[p.title]} paragraphs={p.paragraphs} />
          ))}
        </Section>

        <Section tone="white" width="read" id="filii">
          <ClinicSectionHeading>{S.branches.title}</ClinicSectionHeading>
          <div className="mt-[var(--space-block)]">
            <ClinicBranchCard title={branch.title} address={branch.fields['адреса']} hours={branch.fields['графік']} photo={FRONT}>
              {branch.paragraphs.map((p) => (
                <p key={p} className="mt-3 text-[14px] text-text-secondary leading-relaxed">
                  {p}
                </p>
              ))}
            </ClinicBranchCard>
          </div>
        </Section>

        <GeoBlock tone="muted" paragraphs={[`${NAME}, Ужгород`]} addresses={[branch.fields['адреса']]} />

        <CtaBanner id="zapys" h2={S.form.title} cta={<BookCta sourceCta="clinic_form" label="Записатися" className="w-full sm:w-auto" />} />
      </main>
      <SiteFooter city="uzhgorod" />
      <StickyMobileCta
        programNameShort="Програми, ціна від"
        price={Math.min(...prices)}
        sourceCta="clinic_sticky"
        revealAfterId="hero"
        hideWhenVisibleId={['dlia-koho', 'prohramy', 'zapys']}
        labels={{ book: 'Обрати програму' }}
      />
      <DoctorBookingFlow doctorName={NAME} clinicSlug={c.front.clinic_slug} formats={DOCTOR_FORMATS} contactOptions={['telegram', 'viber', 'call']} labels={{ doctorLabel: 'Клініка', serviceLabel: 'Лікар', successText: "Менеджер сервісу зв'яжеться з вами.", phoneLabel: 'Телефон', messengerLabel: "Спосіб зв'язку" }} />
      <BookingFlow programs={all.map((r) => r.booking)} branches={bookingBranches} clinicId={CLINIC_ID} clinicSlug={c.front.clinic_slug} city={CITY} />
    </div>
  );
}
