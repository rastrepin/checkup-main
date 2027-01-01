// Сторінка лікаря-консультанта /ukr/doctors/{slug} – збірка блоків за специфікацією
// checkup-platform docs/ux/specs/2026-12-doctor-consultant.md v0.1, стовпець «Основний домен».
// Порядок блоків фіксований (§1). Немає ключа в .md – немає блоку і пункту меню; порожніх секцій немає.
// Фон секцій – по черзі білий / #f8fafc, починаючи з білого після hero (ui-kit §6.4). Eyebrow перед H2 немає.
// Телефонів, відгуків, рейтингів, «ТОП», посилань на сайти клінік немає (§12).
// Тексти – дослівно з content/doctors/{slug}.md; заголовки H2 – назви блоків зі специфікації §1.
// Структура v2.4 (рішення Ігоря 06.12; є ключ services / consultation / expertise): hero без eyebrow і reassurance →
// плитки послуг → консультація з таблицею форматів → експертиза і підхід → досвід (ключові факти + «Детальніше») →
// питання → запис. Файли без нових ключів (Турова) – стара структура, без змін.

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
import { doctorImageObjects, doctorPhotoCaption, type HeroPhoto } from '@/lib/doctors/photos';
import CredentialsBlock from './CredentialsBlock';
import CareerTimeline from './CareerTimeline';
import ConsultationBlock from './ConsultationBlock';
import ConsultationPrice from './ConsultationPrice';
import LocationCard, { LocationGrid } from './LocationCard';
import DoctorBookingFlow, { DoctorBookCta, type DoctorBookingFormat, type DoctorContact } from './DoctorBookingFlow';
import DoctorStickyCta from './DoctorStickyCta';
import DoctorServiceTiles from './DoctorServiceTiles';
import FormatsTable, { type FormatRow } from './FormatsTable';
import ExpertiseBlock from './ExpertiseBlock';
import { byFormatOrder, readDoctor, type DoctorContent, type DoctorLocation, type TextBlock } from '@/lib/doctors/content';
import { SITE_URL } from '@/lib/seo/approved-routes';
import { DOCTOR_UI, type DoctorLang } from '@/lib/doctors/ui';

/** Канал заявок лікарів-консультантів: рядок clinics.slug (LEADS-TRANSPORT-STANDARD §5, SQL – supabase/sql/). */
export const DOCTORS_LEADS_CLINIC_SLUG = 'doctors-consult';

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
  services: 'z-chym-mozhna-zapysatysia',
  expertise: 'ekspertyza',
};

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

/** «Харків – Медичний центр «Your Family», вул. Кооперативна, 30» – місце прийому одним рядком. */
const placeLine = (l: DoctorLocation) => [l.city, [l.name, l.address].filter(Boolean).join(', ')].filter(Boolean).join(' – ');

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
  leadsClinicSlug = DOCTORS_LEADS_CLINIC_SLUG,
  lang = 'uk',
}: {
  doc: DoctorContent;
  /** Hero 3:4: найбільша ширина + srcset (lib/doctors/photos.ts → doctorHeroPhoto). */
  photo: HeroPhoto;
  /** «Оновлено: …» – дата затвердження тексту (специфікація §9). */
  updatedLabel: string;
  /** Physician.knowsAbout – напрями з видимого eyebrow (SEO-аудит 06.12, п. 4: enum medicalSpecialty не має імунології). */
  knowsAbout?: string[];
  /** Physician.medicalSpecialty – лише значення з переліку schema.org MedicalSpecialty (напр. 'Genetic'). */
  medicalSpecialty?: string;
  /** Канал заявок (clinics.slug). Лікар клініки – slug клініки (MED OK – 'medok', Ігор 21.12); за замовчуванням – doctors-consult. */
  leadsClinicSlug?: string;
  /** Мова сторінки: uk – /ukr/doctors/{slug}, ru – /ru/doctors/{slug} ({slug}.ru.md). */
  lang?: DoctorLang;
}) {
  const t = DOCTOR_UI[lang];
  const CITY_SLUG = t.citySlug;
  const BOOK_LABEL = t.book;
  const DISCLAIMER = t.disclaimer;
  const { front } = doc;
  const url = `${SITE_URL}${t.basePath}/${front.slug}`;
  const v2 = Boolean(doc.services || doc.consultation || doc.expertise);

  const prices = doc.prices ? byFormatOrder(doc.prices, (p) => p.format) : [];
  const locations = doc.locations ? byFormatOrder(doc.locations, (l) => l.city) : [];
  const priceOf = (format: string) => prices.find((p) => p.format === format);
  const priceDates = [...new Set(prices.map((p) => p.date).filter(Boolean))];
  const priceDateLabel = priceDates.length === 1 ? t.pricesOn(priceDates[0]) : undefined;

  // Кілька місць в одному місті (Київ – дві адреси): у формі підпис з назвою місця, id – унікальний.
  const cityCount = (city: string) => locations.filter((x) => x.city === city).length;
  // Заявка клініці – завжди українською: з неукраїнської сторінки беремо ПІБ, місце і послугу з {slug}.md.
  // Пари – за порядком рядків (переклад повторює оригінал); кількість не збігається – іде текст сторінки.
  const ukDoc = lang === 'uk' ? null : readDoctor(front.slug);
  const ukLocations = ukDoc?.locations?.length === locations.length ? ukDoc.locations : null;
  const ukServices = ukDoc?.services?.length === doc.services?.length ? ukDoc?.services : null;
  const leadServices = ukServices && doc.services
    ? Object.fromEntries(doc.services.map((s, i) => [s.name, ukServices[i].name]))
    : undefined;
  const leadAddressOf = (l: DoctorLocation) => {
    const uk = ukLocations?.[doc.locations?.indexOf(l) ?? -1];
    return uk ? placeLine(uk) : undefined;
  };
  const formats: DoctorBookingFormat[] = locations.map((l, i) => {
    const p = priceOf(l.city);
    return {
      id: `${CITY_SLUG[l.city] ?? l.city.toLowerCase()}-${i}`,
      value: CITY_SLUG[l.city] ?? l.city.toLowerCase(),
      label: cityCount(l.city) > 1 && !l.online ? `${l.city} – ${l.name}` : l.city,
      address: placeLine(l),
      leadAddress: leadAddressOf(l),
      price: p ? priceNumber(p.price) : null,
      hint: p ? [p.price, p.duration].filter(Boolean).join(' · ') : undefined,
      ...(!l.online && l.address ? { street: l.address } : {}),
    };
  });

  const hasConsultation = Boolean(doc.consultationOnline?.length || doc.consultationOffline?.length);
  const hasWhere = locations.length > 0 || prices.length > 0;

  // v2.4: таблиця «Формат · Адреса · Ціна · Оплата» – рядок на місце прийому.
  const formatRows: FormatRow[] = locations.map((l) => {
    const p = priceOf(l.city);
    return {
      format: l.city,
      place: l.name,
      address: l.address,
      price: p?.price,
      duration: p?.duration,
      payment: l.online ? t.payAhead : t.payOnVisit,
    };
  });

  // Меню розділів – 5 пунктів (§9); немає блоку – немає пункту.
  const navV2 = [
    doc.services ? { id: ID.services, label: t.nav.services } : null,
    doc.consultation ? { id: ID.consultation, label: t.nav.consultation } : null,
    formatRows.length > 0 ? { id: ID.price, label: t.nav.prices } : null,
    doc.expertise ? { id: ID.expertise, label: t.nav.expertise } : null,
    doc.experienceKey || doc.credentials ? { id: ID.experience, label: t.nav.experience } : null,
  ].filter((x): x is { id: string; label: string } => x !== null);
  const navV1 = [
    doc.reasons ? { id: ID.reasons, label: t.nav.reasons } : null,
    hasConsultation ? { id: ID.consultation, label: t.nav.consultation } : null,
    locations.length > 0 ? { id: ID.where, label: t.nav.where } : null,
    prices.length > 0 ? { id: ID.price, label: t.nav.price } : null,
    doc.faq?.length ? { id: ID.faq, label: t.nav.faq } : null,
  ].filter((x): x is { id: string; label: string } => x !== null);
  const nav = v2 ? navV2 : navV1;

  // Фон секцій по черзі, починаючи з білого (ui-kit §6.4).
  let n = 0;
  const tone = (): 'white' | 'muted' => (n++ % 2 === 0 ? 'white' : 'muted');

  const [authorRole] = (doc.author ?? '').split(t.authorUpdatedRe);

  // Розмітка – лише видимі дані: без телефонів, Review і рейтингів (SEO-INTENT-MAP §4а).
  const PAGE_ID = `${url}#webpage`;
  const photoCaption = doctorPhotoCaption(doc);
  const images = doctorImageObjects(front.slug, url, SITE_URL, photoCaption);
  const jsonLd: object[] = [
    {
      '@context': 'https://schema.org',
      '@type': 'ProfilePage',
      '@id': PAGE_ID,
      url,
      name: front.title,
      description: front.description,
      inLanguage: t.htmlLang,
      mainEntity: { '@id': `${url}#physician` },
      ...(images ? { primaryImageOfPage: { '@id': images.primaryId } } : {}),
      breadcrumb: { '@id': `${url}#breadcrumb` },
    },
    {
      '@context': 'https://schema.org',
      '@type': 'Physician',
      '@id': `${url}#physician`,
      name: front.h1,
      url,
      // Норма «Фото лікаря» §3: масив ImageObject 1:1, 4:3, 16:9; без похідних – одне фото, як було.
      image: images ? images.images : `${SITE_URL}${photo.src}`,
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
                name: /^онлайн$/i.test(p.format) ? t.onlineConsultation : t.consultationIn(p.format),
                price: priceNumber(p.price),
                priceCurrency: 'UAH',
                ...(p.duration ? { description: t.consultationFor(p.duration) } : {}),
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
        { '@type': 'ListItem', position: 1, name: 'check-up.in.ua', item: `${SITE_URL}${t.homePath}` },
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
      <Header city={null} tone="light" lang={lang} />
      <main lang={t.htmlLang} className="text-ink">
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />

        {/* 2. Hero */}
        <DoctorHero
          breadcrumbs={
            <nav aria-label="Breadcrumb">
              <Link href={t.homePath}>check-up.in.ua</Link>
              <span className="mx-1.5" aria-hidden="true">›</span>
              <span aria-current="page">{front.h1}</span>
            </nav>
          }
          eyebrow={v2 || front.subtitle ? undefined : front.eyebrow}
          h1={front.h1}
          subtitle={v2 ? front.subtitle : (front.subtitle ?? front.formats)}
          meta={v2 ? front.hero_meta : front.subtitle ? front.formats : undefined}
          lead={doc.lead ? <p>{doc.lead}</p> : undefined}
          leadChars={doc.lead?.length}
          cta={<DoctorBookCta sourceCta="doctor_hero" label={BOOK_LABEL} className="w-full lg:w-auto" />}
          reassurance={doc.reassurance}
          disclaimer={DISCLAIMER}
          photo={{ ...photo, alt: photoCaption }}
        />

        {/* 3. Меню розділів */}
        {nav.length > 0 && (
          <div id={ID.nav} className="scroll-mt-0">
            <InPageNav items={nav} />
          </div>
        )}

        {v2 && (
          <>
            {/* v2.4 · З чим можна записатися – плитки відкривають заявку з послугою */}
            {doc.services && (
              <Section tone={tone()} id={ID.services}>
                <div className="max-w-[720px]">
                  <H2>{t.h.services}</H2>
                </div>
                <DoctorServiceTiles items={doc.services} actionLabel={t.bookShort} />
              </Section>
            )}

            {/* v2.4 · Як проходить консультація + таблиця форматів */}
            {(doc.consultation || formatRows.length > 0) && (
              <Section tone={tone()} id={ID.consultation}>
                <div className="max-w-[720px]">
                  <H2>{t.h.consultation}</H2>
                  {doc.consultation && <ConsultationBlock online={doc.consultation} onlineTitle="" />}
                </div>
                {formatRows.length > 0 && (
                  <div id={ID.price} className="mt-[var(--space-block)] scroll-mt-20">
                    <h3 className="text-[19px] font-bold text-ink leading-snug">{t.h.formats}</h3>
                    <FormatsTable
                      rows={formatRows}
                      head={t.tableHead}
                      notes={[
                        ...(priceDateLabel ? [priceDateLabel.charAt(0).toUpperCase() + priceDateLabel.slice(1)] : []),
                        t.dateByAssistant,
                      ]}
                    />
                  </div>
                )}
                {doc.prepareLine && (
                  <p className="mt-[var(--space-block)] max-w-[720px] flex gap-3 items-start text-ink leading-relaxed">
                    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" className="shrink-0 mt-[3px] text-link">
                      <path d="M5 12l5 5 9-10" />
                    </svg>
                    <span>{doc.prepareLine}</span>
                  </p>
                )}
              </Section>
            )}

            {/* v2.4 · Експертиза і підхід */}
            {(doc.expertise || doc.principles) && (
              <Section tone={tone()} id={ID.expertise}>
                <div className="max-w-[720px]">
                  <H2>{t.h.expertise}</H2>
                </div>
                {doc.expertise && <ExpertiseBlock items={doc.expertise} givesLabel={t.givesLabel} />}
                {doc.principles && (
                  <div className="mt-[var(--space-block)] max-w-[960px]">
                    <h3 className="text-[19px] font-bold text-ink leading-snug">{t.h.howWorks}</h3>
                    <CheckList items={doc.principles} />
                  </div>
                )}
              </Section>
            )}

            {/* v2.4 · Досвід: ключові факти видно, решта – «Детальніше» (уся в HTML) */}
            {(doc.experienceKey || doc.experienceMore || doc.credentials || doc.career) && (
              <Section tone={tone()} id={ID.experience} width="read">
                <H2>{t.h.experience}</H2>
                {doc.experienceKey && <CheckList items={doc.experienceKey} />}
                {(doc.experienceMore || doc.credentials || doc.career) && (
                  <div className="mt-[var(--space-block)] [&>.acc]:border-b [&>.acc]:border-section-border">
                    <Accordion summary={t.h.experienceMore}>
                      {doc.experienceMore?.map((b, i) => (
                        <Block key={i} b={b} className={i > 0 ? 'mt-4' : ''} />
                      ))}
                      {doc.credentials && <CredentialsBlock items={doc.credentials} title={t.h.credentials} visible={doc.credentials.length} moreLabel={t.moreLabel} />}
                      {doc.career && (
                        <div className="mt-[var(--space-block)]">
                          <h3 className="text-[17px] font-semibold text-ink leading-snug">{t.h.career}</h3>
                          <CareerTimeline items={doc.career} />
                        </div>
                      )}
                    </Accordion>
                  </div>
                )}
              </Section>
            )}
          </>
        )}

        {/* 4. З чим звертаються */}
        {!v2 && doc.reasons && (
          <Section tone={tone()} id={ID.reasons} width="read">
            <H2>{t.h.reasons}</H2>
            <CheckList items={doc.reasons} />
            {doc.reasonsNote && <p className={`${P} mt-5`}>{doc.reasonsNote}</p>}
          </Section>
        )}

        {/* 5. Підхід */}
        {!v2 && doc.approach && (
          <Section tone={tone()} id={ID.approach} width="read">
            <H2>{t.h.approach}</H2>
            {doc.approach.map((b, i) => (
              <Block key={i} b={b} className="mt-4" />
            ))}
          </Section>
        )}

        {/* 6. Досвід і спеціалізація */}
        {!v2 && (doc.experience || doc.credentials) && (
          <Section tone={tone()} id={ID.experience} width="read">
            <H2>{t.h.experience}</H2>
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
            {doc.credentials && <CredentialsBlock items={doc.credentials} moreLabel={t.moreLabel} />}
          </Section>
        )}

        {/* 7. Професійний шлях */}
        {!v2 && doc.career && (
          <Section tone={tone()} id={ID.career} width="read">
            <H2>{t.h.career}</H2>
            <CareerTimeline items={doc.career} />
          </Section>
        )}

        {/* 8. Як проходить консультація */}
        {!v2 && hasConsultation && (
          <Section tone={tone()} id={ID.consultation} width="read">
            <H2>{t.h.consultation}</H2>
            <ConsultationBlock online={doc.consultationOnline} offline={doc.consultationOffline} onlineTitle={t.onlineTitle} offlineTitle={t.offlineTitle} />
          </Section>
        )}

        {/* 9. Що підготувати */}
        {!v2 && doc.prepare && (
          <Section tone={tone()} id={ID.prepare} width="read">
            <H2>{t.h.prepare}</H2>
            <CheckList items={doc.prepare} />
            {doc.prepareNote && <p className={`${P} mt-5`}>{doc.prepareNote}</p>}
          </Section>
        )}

        {/* 10–11. Коли і де приймає + ціна першим рядком (§6) */}
        {!v2 && hasWhere && (
          <Section tone={tone()} id={locations.length > 0 ? ID.where : undefined}>
            <div className="max-w-[720px]">
              <H2>{t.h.where}</H2>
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
                      noDaysLabel={t.dateByAssistant}
                      duration={p?.duration ? t.consultationFor(p.duration) : undefined}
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
            <H2>{v2 ? t.h.faqV2 : t.h.faqV1}</H2>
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
          h2={t.h.cta}
          text={doc.cta ? <p>{doc.cta}</p> : undefined}
          cta={<DoctorBookCta sourceCta="doctor_cta_banner" label={BOOK_LABEL} className="w-full sm:w-auto" />}
          caption={v2 ? front.hero_meta : doc.reassurance}
        />

        {/* 14. Автор і дата (без рецензента, CM §13) */}
        <Section tone={tone()} width="read">
          <div className="space-y-2 text-text-secondary">
            {authorRole && <p className="text-[15px]">{authorRole.charAt(0).toUpperCase() + authorRole.slice(1)}</p>}
            <p className="text-[13px]">{t.updated}: {updatedLabel}</p>
            <p className="text-sm">{DISCLAIMER}.</p>
          </div>
        </Section>
      </main>
      <SiteFooter city={null} stickyPad lang={lang} />
      <DoctorStickyCta bookLabel={t.bookShort} navLabel={t.nav.contents} revealAfterId="hero" hideWhenVisibleId={ID.cta} navId={nav.length > 0 ? ID.nav : undefined} />
      <DoctorBookingFlow
        doctorName={front.h1}
        leadDoctorName={ukDoc?.front.h1}
        leadServices={leadServices}
        clinicSlug={leadsClinicSlug}
        formats={formats}
        // v2.6+: пише асистент лікаря – у месенджер або дзвонить, як обере пацієнт.
        {...(v2
          ? { contactOptions: ['telegram', 'viber', 'call'] as DoctorContact[], labels: { ...t.booking, ...t.bookingV2 } }
          : { labels: t.booking })}
      />
    </>
  );
}
