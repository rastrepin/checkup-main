// Сторінка лікаря-консультанта /ukr/doctors/{slug} – збірка блоків за специфікацією
// checkup-platform docs/ux/specs/2026-12-doctor-consultant.md v0.1, стовпець «Основний домен».
// Порядок блоків фіксований (§1). Немає ключа в .md – немає блоку і пункту меню; порожніх секцій немає.
// Фон секцій – по черзі білий / #f8fafc, починаючи з білого після hero (ui-kit §6.4). Eyebrow перед H2 немає.
// Телефонів, відгуків, рейтингів, «ТОП», посилань на сайти клінік немає (§12).
// Тексти – дослівно з content/doctors/{slug}.md; заголовки H2 – назви блоків зі специфікації §1.

import Link from 'next/link';
import Header from '@/components/frame/Header';
import Section from '@/components/frame/Section';
import CtaBanner from '@/components/frame/CtaBanner';
import Accordion from '@/components/frame/Accordion';
import ClampMobile from '@/components/frame/ClampMobile';
import { CheckList } from '@/components/frame/TextBlocks';
import SiteFooter from '@/components/frame/SiteFooter';
import InPageNav from '@/components/shared/InPageNav';
import DoctorHero from './DoctorHero';
import CredentialsBlock from './CredentialsBlock';
import CareerTimeline from './CareerTimeline';
import ConsultationBlock from './ConsultationBlock';
import ConsultationPrice from './ConsultationPrice';
import LocationCard, { LocationGrid } from './LocationCard';
import DoctorBookingFlow, { DoctorBookCta, type DoctorBookingFormat } from './DoctorBookingFlow';
import DoctorStickyCta from './DoctorStickyCta';
import { byFormatOrder, type DoctorContent, type TextBlock } from '@/lib/doctors/content';
import { SITE_URL } from '@/lib/seo/approved-routes';

/** Канал заявок лікарів-консультантів: рядок clinics.slug (LEADS-TRANSPORT-STANDARD §5, SQL – supabase/sql/). */
export const DOCTORS_LEADS_CLINIC_SLUG = 'doctors-consult';

/** Формат прийому → leads.city. */
const CITY_SLUG: Record<string, string> = { Київ: 'kyiv', Харків: 'kharkiv', Онлайн: 'online' };

const ID = {
  nav: 'zmist',
  reasons: 'z-chym-zvertaiutsia',
  approach: 'pidkhid',
  experience: 'dosvid',
  career: 'shliakh',
  consultation: 'konsultatsiia',
  prepare: 'pidhotuvaty',
  where: 'koly-i-de',
  price: 'tsina',
  faq: 'pytannia',
  cta: 'zapys',
};

const BOOK_LABEL = 'Записатися на консультацію';
const DISCLAIMER = 'Інформаційний матеріал – не замінює консультацію лікаря';

function H2({ id, children }: { id?: string; children: React.ReactNode }) {
  return (
    <h2 id={id} className="font-bold text-ink [text-wrap:balance]" style={{ fontSize: 'clamp(24px, 3vw, 32px)', lineHeight: 1.2 }}>
      {children}
    </h2>
  );
}

const P = 'text-text-secondary leading-relaxed';

/** Абзац або список з текстового ключа .md. clamped – список ховається разом з абзацами ClampMobile (mobile, до «Читати далі»). */
function Block({ b, className = '', clamped = false }: { b: TextBlock; className?: string; clamped?: boolean }) {
  if (typeof b === 'string') return <p className={`${P} ${className}`}>{b}</p>;
  return (
    <ul
      className={`${className} space-y-2 list-disc pl-6 text-text-secondary leading-relaxed marker:text-link ${
        clamped ? 'max-lg:[.clamp-mobile:not([data-open])_&]:hidden' : ''
      }`}
    >
      {b.map((it) => (
        <li key={it}>{it}</li>
      ))}
    </ul>
  );
}

/** «1 500 грн» → 1500; не число – null. */
const priceNumber = (s: string) => {
  const n = Number(s.replace(/[^\d]/g, ''));
  return Number.isFinite(n) && n > 0 ? n : null;
};

export default function DoctorConsultantPage({
  doc,
  photo,
  updatedLabel,
  knowsAbout,
  medicalSpecialty,
}: {
  doc: DoctorContent;
  photo: { src: string; width: number; height: number };
  /** «Оновлено: …» – дата затвердження тексту (специфікація §9). */
  updatedLabel: string;
  /** Physician.knowsAbout – напрями з видимого eyebrow (SEO-аудит 06.12, п. 4: enum medicalSpecialty не має імунології). */
  knowsAbout?: string[];
  /** Physician.medicalSpecialty – лише значення з переліку schema.org MedicalSpecialty (напр. 'Genetic'). */
  medicalSpecialty?: string;
}) {
  const { front } = doc;
  const url = `${SITE_URL}/ukr/doctors/${front.slug}`;
  const specialty = front.eyebrow?.split('·')[0]?.trim().toLowerCase();

  const prices = doc.prices ? byFormatOrder(doc.prices, (p) => p.format) : [];
  const locations = doc.locations ? byFormatOrder(doc.locations, (l) => l.city) : [];
  const priceOf = (format: string) => prices.find((p) => p.format === format);
  const priceDates = [...new Set(prices.map((p) => p.date).filter(Boolean))];
  const priceDateLabel = priceDates.length === 1 ? `ціни на ${priceDates[0]}` : undefined;

  // Кілька місць в одному місті (Київ – дві адреси): у формі підпис з назвою місця, id – унікальний.
  const cityCount = (city: string) => locations.filter((x) => x.city === city).length;
  const formats: DoctorBookingFormat[] = locations.map((l, i) => {
    const p = priceOf(l.city);
    return {
      id: `${CITY_SLUG[l.city] ?? l.city.toLowerCase()}-${i}`,
      value: CITY_SLUG[l.city] ?? l.city.toLowerCase(),
      label: cityCount(l.city) > 1 && !l.online ? `${l.city} – ${l.name}` : l.city,
      address: [l.city, [l.name, l.address].filter(Boolean).join(', ')].filter(Boolean).join(' – '),
      price: p ? priceNumber(p.price) : null,
      hint: p ? [p.price, p.duration].filter(Boolean).join(' · ') : undefined,
    };
  });

  const hasConsultation = Boolean(doc.consultationOnline?.length || doc.consultationOffline?.length);
  const hasWhere = locations.length > 0 || prices.length > 0;

  // Меню розділів – 5 пунктів (§9); немає блоку – немає пункту.
  const nav = [
    doc.reasons ? { id: ID.reasons, label: 'З чим звертаються' } : null,
    hasConsultation ? { id: ID.consultation, label: 'Консультація' } : null,
    locations.length > 0 ? { id: ID.where, label: 'Коли і де' } : null,
    prices.length > 0 ? { id: ID.price, label: 'Ціна' } : null,
    doc.faq?.length ? { id: ID.faq, label: 'Питання' } : null,
  ].filter((x): x is { id: string; label: string } => x !== null);

  // Фон секцій по черзі, починаючи з білого (ui-kit §6.4).
  let n = 0;
  const tone = (): 'white' | 'muted' => (n++ % 2 === 0 ? 'white' : 'muted');

  const [authorRole] = (doc.author ?? '').split(/\s*·\s*Оновлено:/);

  // Розмітка – лише видимі дані: без телефонів, Review і рейтингів (SEO-INTENT-MAP §4а).
  const PAGE_ID = `${url}#webpage`;
  const jsonLd: object[] = [
    {
      '@context': 'https://schema.org',
      '@type': 'ProfilePage',
      '@id': PAGE_ID,
      url,
      name: front.title,
      description: front.description,
      inLanguage: 'uk',
      mainEntity: { '@id': `${url}#physician` },
      breadcrumb: { '@id': `${url}#breadcrumb` },
    },
    {
      '@context': 'https://schema.org',
      '@type': 'Physician',
      '@id': `${url}#physician`,
      name: front.h1,
      url,
      image: `${SITE_URL}${photo.src}`,
      ...(doc.lead ? { description: doc.lead } : {}),
      ...(medicalSpecialty ? { medicalSpecialty: `https://schema.org/${medicalSpecialty}` } : {}),
      ...(knowsAbout?.length ? { knowsAbout } : {}),
      // Ціни – лише видимі рядки блоку «Ціна» (числові), без рейтингів і відгуків.
      ...(prices.some((p) => priceNumber(p.price) !== null)
        ? {
            makesOffer: prices
              .filter((p) => priceNumber(p.price) !== null)
              .map((p) => ({
                '@type': 'Offer',
                name: /^онлайн$/i.test(p.format) ? 'Онлайн-консультація' : `Консультація – ${p.format}`,
                price: priceNumber(p.price),
                priceCurrency: 'UAH',
                ...(p.duration ? { description: `Консультація ${p.duration}` } : {}),
                url: `${url}#${ID.price}`,
              })),
          }
        : {}),
      ...(locations.some((l) => !l.online)
        ? {
            location: locations
              .filter((l) => !l.online)
              .map((l) => ({
                '@type': 'MedicalClinic',
                name: l.name,
                address: {
                  '@type': 'PostalAddress',
                  ...(l.address ? { streetAddress: l.address } : {}),
                  addressLocality: l.city,
                  addressCountry: 'UA',
                },
              })),
          }
        : {}),
    },
    {
      '@context': 'https://schema.org',
      '@type': 'BreadcrumbList',
      '@id': `${url}#breadcrumb`,
      itemListElement: [
        { '@type': 'ListItem', position: 1, name: 'check-up.in.ua', item: `${SITE_URL}/ukr` },
        { '@type': 'ListItem', position: 2, name: front.h1, item: url },
      ],
    },
    ...(doc.faq?.length
      ? [
          {
            '@context': 'https://schema.org',
            '@type': 'FAQPage',
            '@id': `${url}#faq`,
            isPartOf: { '@id': PAGE_ID },
            mainEntity: doc.faq.map((f) => ({ '@type': 'Question', name: f.q, acceptedAnswer: { '@type': 'Answer', text: f.a } })),
          },
        ]
      : []),
  ];

  return (
    <>
      <Header city={null} tone="light" />
      <main className="text-ink">
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />

        {/* 2. Hero */}
        <DoctorHero
          breadcrumbs={
            <nav aria-label="Breadcrumb">
              <Link href="/ukr">check-up.in.ua</Link>
              <span className="mx-1.5" aria-hidden="true">›</span>
              <span aria-current="page">{front.h1}</span>
            </nav>
          }
          eyebrow={front.eyebrow}
          h1={front.h1}
          subtitle={front.formats}
          lead={doc.lead ? <p>{doc.lead}</p> : undefined}
          cta={<DoctorBookCta sourceCta="doctor_hero" label={BOOK_LABEL} className="w-full sm:w-auto" />}
          reassurance={doc.reassurance}
          disclaimer={DISCLAIMER}
          photo={{ ...photo, alt: specialty ? `${front.h1} – ${specialty}` : front.h1 }}
        />

        {/* 3. Меню розділів */}
        {nav.length > 0 && (
          <div id={ID.nav} className="scroll-mt-0">
            <InPageNav items={nav} />
          </div>
        )}

        {/* 4. З чим звертаються */}
        {doc.reasons && (
          <Section tone={tone()} id={ID.reasons} width="read">
            <H2>З чим звертаються</H2>
            <CheckList items={doc.reasons} />
            {doc.reasonsNote && <p className={`${P} mt-5`}>{doc.reasonsNote}</p>}
          </Section>
        )}

        {/* 5. Підхід */}
        {doc.approach && (
          <Section tone={tone()} id={ID.approach} width="read">
            <H2>Підхід</H2>
            {doc.approach.map((b, i) => (
              <Block key={i} b={b} className="mt-4" />
            ))}
          </Section>
        )}

        {/* 6. Досвід і спеціалізація */}
        {(doc.experience || doc.credentials) && (
          <Section tone={tone()} id={ID.experience} width="read">
            <H2>Досвід і спеціалізація</H2>
            {doc.experience && (
              <>
                <Block b={doc.experience[0]} className="mt-4" />
                {doc.experience.length > 1 && (
                  <div className="mt-4">
                    <ClampMobile>
                      {doc.experience.slice(1).map((b, i) => (
                        <Block key={i} b={b} className={i > 0 ? 'mt-4' : ''} clamped />
                      ))}
                    </ClampMobile>
                  </div>
                )}
              </>
            )}
            {doc.credentials && <CredentialsBlock items={doc.credentials} />}
          </Section>
        )}

        {/* 7. Професійний шлях */}
        {doc.career && (
          <Section tone={tone()} id={ID.career} width="read">
            <H2>Професійний шлях</H2>
            <CareerTimeline items={doc.career} />
          </Section>
        )}

        {/* 8. Як проходить консультація */}
        {hasConsultation && (
          <Section tone={tone()} id={ID.consultation} width="read">
            <H2>Як проходить консультація</H2>
            <ConsultationBlock online={doc.consultationOnline} offline={doc.consultationOffline} />
          </Section>
        )}

        {/* 9. Що підготувати */}
        {doc.prepare && (
          <Section tone={tone()} id={ID.prepare} width="read">
            <H2>Що підготувати</H2>
            <CheckList items={doc.prepare} />
            {doc.prepareNote && <p className={`${P} mt-5`}>{doc.prepareNote}</p>}
          </Section>
        )}

        {/* 10–11. Коли і де приймає + ціна першим рядком (§6) */}
        {hasWhere && (
          <Section tone={tone()} id={locations.length > 0 ? ID.where : undefined}>
            <div className="max-w-[720px]">
              <H2>Коли і де приймає</H2>
              {prices.length > 0 && (
                <div id={ID.price} className="mt-[var(--space-heading)] scroll-mt-20">
                  <ConsultationPrice
                    rows={prices.map((p) => ({ format: p.format, price: p.price, duration: p.duration }))}
                    dateLabel={priceDateLabel}
                  />
                </div>
              )}
            </div>
            {locations.length > 0 && (
              <LocationGrid>
                {locations.map((l, i) => {
                  const p = priceOf(l.city);
                  return (
                    <LocationCard
                      key={`${l.city}-${i}`}
                      title={l.city}
                      name={l.name}
                      address={l.address}
                      noDaysLabel="Дату узгоджує менеджер після заявки"
                      duration={p?.duration ? `Консультація ${p.duration}` : undefined}
                    />
                  );
                })}
              </LocationGrid>
            )}
          </Section>
        )}

        {/* 12. Як потрапити на прийом */}
        {doc.faq && doc.faq.length > 0 && (
          <Section tone={tone()} id={ID.faq} width="read">
            <H2>Як потрапити на прийом</H2>
            <div className="mt-[var(--space-block)] [&>.acc:last-child]:border-b [&>.acc:last-child]:border-section-border">
              {doc.faq.map((f) => (
                <Accordion key={f.q} as="h3" summary={f.q}>
                  <p className="text-[15px]">{f.a}</p>
                </Accordion>
              ))}
            </div>
          </Section>
        )}

        {/* 13. Запис */}
        <CtaBanner
          id={ID.cta}
          tone={tone()}
          h2="Записатися на консультацію"
          text={doc.cta ? <p>{doc.cta}</p> : undefined}
          cta={<DoctorBookCta sourceCta="doctor_cta_banner" label={BOOK_LABEL} className="w-full sm:w-auto" />}
          caption={doc.reassurance}
        />

        {/* 14. Автор і дата (без рецензента, CM §13) */}
        <Section tone={tone()} width="read">
          <div className="space-y-2 text-text-secondary">
            {authorRole && <p className="text-[15px]">{authorRole.charAt(0).toUpperCase() + authorRole.slice(1)}</p>}
            <p className="text-[13px]">Оновлено: {updatedLabel}</p>
            <p className="text-sm">{DISCLAIMER}.</p>
          </div>
        </Section>
      </main>
      <SiteFooter city={null} stickyPad />
      <DoctorStickyCta revealAfterId="hero" hideWhenVisibleId={ID.cta} navId={nav.length > 0 ? ID.nav : undefined} />
      <DoctorBookingFlow doctorName={front.h1} clinicSlug={DOCTORS_LEADS_CLINIC_SLUG} formats={formats} />
    </>
  );
}
