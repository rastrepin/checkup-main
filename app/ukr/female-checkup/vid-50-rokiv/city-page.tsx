import type { Metadata } from 'next';
import { cache } from 'react';
import { notFound } from 'next/navigation';
import Link from 'next/link';
import { fetchClinicOffers, type ClinicOffer, type OfferBranch, type OfferClinic } from '@/lib/programs/clinic-offer';
import { priceDateNotice } from '@/lib/programs/type5a';
import CrossAgeNav from '@/components/shared/CrossAgeNav';
import { ageClinicSlugsFor, getCheckupCity, type CheckupCity } from '@/lib/cities/checkup-cities';
import InPageNav, { type InPageNavItem } from '@/components/shared/InPageNav';
import Header from '@/components/frame/Header'
import Hero from '@/components/frame/Hero'
import ZoneHeader from '@/components/frame/ZoneHeader'
import ClampMobile from '@/components/frame/ClampMobile'
import Accordion from '@/components/frame/Accordion'
import AccordionMobile from '@/components/frame/AccordionMobile'
import BookingFlow, { BookCta } from '@/components/city/BookingFlow';
import {
  pageDatesText,
  ANY_CLINIC_TEXT,
  DISCLOSURE_TEXT_NO_REVIEWER,
  DISCLOSURE_TITLE,
  DOCTOR_DECIDES_TEXT,
  EDITORIAL_TEXT_V2,
  FIRST_VISIT_TEXT,
  SECOND_VISIT_TEXT_V2,
  faqOtherClinic,
  otherClinicFaqForCount,
  geoText,
  hoursDash,
  preparationItems,
  programsItemListLd,
  programAgeSentence,
  programAgeShort,
  visitsText,
} from '@/lib/programs/age-page-shared';
import { AGE_PAGE_REVIEWERS, ageReviewerLd, ageReviewerText } from '@/lib/cities/hub-reviewers';
import MyPlan from '@/components/plan/MyPlan';
import SiteFooter from '@/components/frame/SiteFooter';
import AgeProgramsZone, { MAX_AGE_CARDS, visitsMeta, type AgeZoneCard } from '@/components/city/AgeProgramsZone';
import { catalogHref, clinicZoneTexts } from '@/lib/content/age-page-texts';
import { countForAge, fetchGenderCatalog, noProgramsForAge } from '@/lib/programs/catalog';
import { fetchMyPlan } from '@/lib/plan/data';
import { ageTx, type Tx } from '@/lib/i18n/age-ru';
import { BOOKING_FLOW_LABELS_RU } from '@/lib/i18n/booking-ru';
import { agePageAlternates, agePagePath, cityForLang, genderHubPath, HUB_UI, hubPath, reviewerForLang, ruSlugOf, type HubLang } from '@/lib/i18n/hub-ui';
import { INDEX_ROBOTS } from '@/lib/seo/robots';

// Вікова сторінка міста – SPRINT-KHARKIV-v0, тип 5a. Шаблон для всіх міст з lib/cities/checkup-cities.ts (конвеєр міграції, 30.10.2026).
// Контент: content/kharkiv/female-vid-50-rokiv.md дослівно.
// Задача Cowork «Нова структура і тексти сторінки після 50» (v2, 24.09.2026) і доповнення з відповідями
// рецензента (цукор після 50 – Стандарт №1300 [7]; ВПЛ раз на 5–10 років і державний мінімум).
// Нова структура вмикається лише тут: сторінки до 30, 30–40 і 40–50 лишаються в попередньому вигляді.
// Програма, ціна, дата ціни, склад, філії – тільки з Supabase (fetchClinicOffers):
// platform_program_offers → checkup_programs (program_type = 'clinic') → onclinic-kharkiv.
// Тексти спільних блоків і правила виводу – lib/programs/age-page-shared.ts; опис складу – lib/programs/composition.ts.

// Шаблон сторінки: revalidate і адреса задаються в {місто}/page.tsx (тонка обгортка, scripts/cities/new-city-pages.mjs).

// Рецензент вікових сторінок – спільний для всіх міст (lib/cities/hub-reviewers.ts, рішення Ігоря 28.11).
const REVIEWER = AGE_PAGE_REVIEWERS.female;

const PLATFORM_PROGRAM = 'female-checkup-vid-50';
const SOURCE_CTA_BASE = 'age_page_female_vid_50';
// SEO-STANDARD р.4, Тип 5a. X (мінімальна ціна програм клініки для сторінки) – з Supabase у generateMetadata.
const titleFor = (city: CheckupCity, tx: Tx) => tx`Чекап для жінок після 50 років: які обстеження проходити, програми в ${city.loc} | check-up.in.ua`;
const DESCRIPTION_BASE = "Після 50 жінкам рекомендують мамографію, аналіз калу на приховану кров, ПАП-тест і перевірку тиску, холестерину й цукру.";
const UPDATED_ISO = '2026-09-29';
// Латка етапу 1, №3: рядок дат (ДД.ММ.РРРР); рецензент – city.reviewer з lib/cities/checkup-cities.ts.
const PUBLISHED_LABEL = ''; // Ігор 13.12 «2б»: лише «Оновлено», без дати публікації шаблону
const UPDATED_LABEL = '29.09.2026';

const TEXT = 'text-[#374151] leading-relaxed';
const P = `${TEXT} mt-4`;
const H3 = 'text-lg font-bold text-[#0b1a24] mt-8 scroll-mt-4 lg:scroll-mt-24';
const LINK = 'text-[#005485] underline hover:no-underline';

const getOffers = cache((clinicSlug: string, lang: HubLang) => fetchClinicOffers([PLATFORM_PROGRAM], clinicSlug, lang));

/** Дані клінік вікової сторінки в порядку показу (city.ageClinicSlugs): лише клініки з програмами;
 *  програм немає ні в кого – дані першої клініки, як для однієї клініки. */
async function clinicsOffers(city: CheckupCity, lang: HubLang) {
  const all = await Promise.all(ageClinicSlugsFor(city).map((slug) => getOffers(slug, lang)));
  const shown = all.filter((d) => d.clinic && d.offers.length > 0);
  return shown.length > 0 ? shown : [all[0]];
}

/** Місто сторінки (lib/cities/checkup-cities.ts) і похідні від нього адреса, мітка CTA і title. */
function pageCity(citySlug: string, lang: HubLang) {
  const base = getCheckupCity(citySlug);
  if (!base || (lang === 'ru' && !base.ruAgePages)) notFound();
  const city = cityForLang(base, lang);
  const tx = ageTx(lang);
  const PAGE_PATH = agePagePath('female', 'vid-50-rokiv', city, lang);
  return {
    city,
    tx,
    PAGE_PATH,
    PAGE_URL: `https://check-up.in.ua${PAGE_PATH}`,
    SOURCE_CTA: `${SOURCE_CTA_BASE}_${city.slug}`,
    TITLE: titleFor(city, tx),
  };
}

/** Мінімальна ціна (price_discount) програм клініки для сторінки; null – даних немає. */
function minPrice(offers: ClinicOffer[]): number | null {
  const prices = offers.map((o) => o.program.price_discount).filter((p) => typeof p === 'number' && p > 0);
  return prices.length > 0 ? Math.min(...prices) : null;
}

export async function cityPageMetadata(citySlug: string, lang: HubLang = 'uk'): Promise<Metadata> {
  const { city, tx, PAGE_URL, TITLE } = pageCity(citySlug, lang);
  const offers = (await clinicsOffers(city, lang)).flatMap((d) => d.offers);
  const x = minPrice(offers);
  const description = x
    ? `${tx(DESCRIPTION_BASE)} ${offers.length === 1 ? tx`Програма в ${city.loc} – ${fmt(x)} грн.` : tx`Програми в ${city.loc} від ${fmt(x)} грн.`}`
    : tx(DESCRIPTION_BASE);
  return {
    title: { absolute: TITLE },
    description,
    robots: INDEX_ROBOTS,
    alternates: agePageAlternates('female', 'vid-50-rokiv', city, lang),
    openGraph: { title: TITLE, description, url: PAGE_URL, type: 'website' },
  };
}

/* Джерела: [n] у тексті → пункт n (нумерація задачі v2, розділ 15.2, і доповнення: [7] – Стандарт №1300). */
const SOURCES: string[] = [
  "МОЗ України. Наказ №1368 від 05.08.2024: порядки скринінгу і ранньої діагностики раку молочної залози, раку шийки матки і колоректального раку.",
  "USPSTF. Osteoporosis to Prevent Fractures: Screening, 2025. Жінки 65 років і старше; жінки до 65 у постменопаузі з підвищеним ризиком перелому.",
  "МОЗ України. Стандарт медичної допомоги «Скринінг раку шийки матки. Ведення пацієнток з аномальними результатами скринінгу та передраковими станами шийки матки», наказ №1057 від 18.06.2024.",
  "Mayo Clinic Family Health Book, 5th Edition.",
  "USPSTF. Prediabetes and Type 2 Diabetes: Screening, 2021. Дорослі 35–70 років з надлишковою вагою або ожирінням, кожні 3 роки.",
  "МОЗ України. Стандарт медичної допомоги «Рак молочної залози», наказ №195 від 03.02.2025.",
  "МОЗ України. Стандарт медичної допомоги «Цукровий діабет 2 типу у дорослих», наказ №1300 від 24.07.2024.",
];

const PAGE_MIN_AGE = 50;

/* Якорі підрозділів блоку 2 (картка з відповіддю в Hero веде на них). */
const ID = {
  list: 'shcho-potribno',
  breast: 'molochni-zalozy',
  colon: 'kolorektalnyi-rak',
  cervix: 'rak-shyiky-matky',
  bones: 'shchilnist-kistok',
  pressure: 'tysk',
  cholesterol: 'kholesteryn',
  diabetes: 'diabet',
  history: 'istoriia',
  programs: 'programs',
  composition: 'sklad-prohramy',
  visits: 'yak-tse-prokhodyt',
  contacts: 'kontakty',
  faq: 'faq',
} as const;

/** FAQ: видимий текст і FAQPage Schema будуються з одного масиву. */
function buildFaq(programName: string | null, lang: HubLang): { q: string; a: string }[] {
  const ageSentence = programAgeSentence(programName, 50, undefined, lang);
  return [
    { q: "Менопауза вже настала. Що змінюється в переліку?", a: "У переліку за віком менопауза впливає лише на денситометрію. Якщо менопауза вже настала і є фактори ризику перелому, її рекомендують і до 65 років. Фактори ризику перелічені в розділі «Що залежить від вашої історії»." },
    { q: "Чи потрібна колоноскопія, якщо нічого не турбує?", a: "За порядком скринінгу МОЗ планова перевірка після 50 починається з аналізу калу на приховану кров раз на 2 роки. Колоноскопію роблять протягом 1–2 місяців, якщо в аналізі знайшли кров." },
    { q: "Чи потрібен ПАП-тест після 65?", a: "Ні, якщо попередні результати були нормальними: два негативні тести на ВПЛ або три нормальні мазки за останні 10 років. Якщо результатів ви не знаєте, скринінг продовжують." },
    faqOtherClinic(),
    ...(ageSentence
      ? [{ q: ageTx(lang)`Чому для жінок після 50 програма «${programName ?? ''}»?`, a: ageSentence }]
      : []),
  ];
}

function fmt(n: number) {
  return n.toLocaleString('uk-UA');
}

function fmtDate(iso: string) {
  const [y, m, d] = iso.slice(0, 10).split('-');
  return `${d}.${m}.${y}`;
}

function S({ n }: { n: number[] }) {
  return (
    <sup className="text-[#005485] whitespace-nowrap">
      {' '}
      [
      {n.map((i, idx) => (
        <span key={i}>
          {idx > 0 && ', '}
          <a href={`#source-${i}`} className="hover:underline">
            {i}
          </a>
        </span>
      ))}
      ]
    </sup>
  );
}

function Eyebrow({ children }: { children: string }) {
  return <p className="text-xs font-bold uppercase tracking-[0.08em] text-[#005485] mb-2">{children}</p>;
}

function H2({ children, id, className = '' }: { children: React.ReactNode; id?: string; className?: string }) {
  return (
    <h2 id={id} className={`font-bold text-[#0b1a24] scroll-mt-4 lg:scroll-mt-24 ${className}`} style={{ fontSize: 'clamp(24px, 3vw, 30px)', lineHeight: 1.25 }}>
      {children}
    </h2>
  );
}

/** Блок основної колонки: білий або сірий фон смуги, розділювач зверху (макет v2). */
// Відступ для переходу за якорем (scroll-mt): з 1024 px – під закріплене меню 1a; на mobile меню не закріплене,
// тому заголовок розділу стає біля верху екрана (25.09.2026).
// Фони смуг (правка Ігоря 26.09.2026): блоки чергують білий і сірий фон; блок-продовження має фон попереднього.
// Сіра смуга на desktop тягнеться на всю ширину екрана, під правою колонкою теж (тінь + clip-path, без зміни розмітки);
// картка програм у правій колонці закріплена (sticky); clip-path робить блоки окремим шаром, тому сайдбар має
// z-10; власного фону не має: над сірою смугою картка лежить на сірому, як і контент ліворуч.
const BAND_GRAY = 'bg-[#f4f6f8] shadow-[0_0_0_100vmax_#f4f6f8] [clip-path:inset(0_-100vmax)]';

function Block({ eyebrow, children, id, gray = false, className = '' }: { eyebrow?: string; children: React.ReactNode; id?: string; gray?: boolean; className?: string }) {
  return (
    <section id={id} className={`px-5 sm:px-6 lg:px-0 py-[var(--space-section)] border-t border-[#eef0f2] -scroll-mt-6 lg:scroll-mt-16 ${gray ? `${BAND_GRAY} band-gray` : 'band-white'} ${className}`}>
      <div className="max-w-3xl">
        {eyebrow && <Eyebrow>{eyebrow}</Eyebrow>}
        {children}
      </div>
    </section>
  );
}

function GroupLabel({ children, className = '' }: { children: string; className?: string }) {
  return <p className={`text-[13px] font-bold uppercase tracking-[0.08em] text-gray-500 ${className}`}>{children}</p>;
}

export default async function FemaleAgeVid50CityPage({ citySlug, lang = 'uk' }: { citySlug: string; lang?: HubLang }) {
  const { city, tx, PAGE_PATH, PAGE_URL, SOURCE_CTA } = pageCity(citySlug, lang);
  const reviewer = reviewerForLang(REVIEWER, lang);
  const clinicsData = await clinicsOffers(city, lang);
  const { clinic, branches, offers } = clinicsData[0];
  const offer = offers[0] ?? null;
  // Похідні однієї програми клініки: перша клініка – як і раніше; інші клініки (city.ageClinicSlugs) – картки в зоні програм.
  const derive = (clinic: OfferClinic | null, offer: ClinicOffer | null) => {
    const program = offer?.program ?? null;
    const composition = offer?.composition ?? null;
    const items = composition?.items ?? [];

    const tests = items.filter((i) => i.serviceType !== 'consultation');
    const instrumentalAll = tests.filter((i) => i.serviceType === 'instrumental').map((i) => i.name);
    const labAll = tests.filter((i) => i.serviceType === 'lab').map((i) => i.name);
    const ageShort = programAgeShort(program?.name_ua, PAGE_MIN_AGE, undefined, lang);
    const FAQ = buildFaq(program?.name_ua ?? null, lang).map((f) => ({ q: tx(f.q), a: tx(f.a) }));
    const preparation = preparationItems(items);
    const visitCount = composition?.visitCount ?? 0;
    const showVisits = Boolean(program && composition && visitCount > 0);

    const notice = program?.price_date ? priceDateNotice(program.price_date, lang) : undefined;
    const showComposition = Boolean(program && clinic && composition);
    return { program, composition, items, tests, instrumentalAll, labAll, ageShort, FAQ, preparation, visitCount, showVisits, notice, showComposition };
  };
  const { program, composition, items, tests, FAQ: FAQ_BASE } = derive(clinic, offer);
  // Картки зони програм: перша клініка – її перша програма, або всі її програми, коли city.ageAllClinicOffers
  // (Ігор 15.12, Львів); інші клініки (city.ageClinicSlugs) – усі їхні програми. Разом – до MAX_AGE_CARDS.
  const cards = clinicsData.flatMap((d, di) =>
    (di === 0 && !(city.ageAllClinicOffers && d.offers.length > 0) ? [d.offers[0] ?? null] : d.offers).map((o, oi) => ({
      ...derive(d.clinic, o),
      clinic: d.clinic,
      branches: d.branches,
      firstOfClinic: oi === 0,
      key: `${d.clinic?.slug ?? 'clinic'}-${o?.program.slug ?? 'none'}`,
    })),
  ).slice(0, city.ageCardsUnlimited ? undefined : MAX_AGE_CARDS);
  const multiClinic = clinicsData.length > 1;

  const showPrograms = Boolean(program && clinic && composition);

  // Картки списку програм (age-page-zones v0.7.1 §4.1): видимі – коли є програма, клініка і склад; порядок – як у cards.
  const zoneCards: AgeZoneCard[] = cards.flatMap((c) =>
    c.program && c.clinic && c.composition
      ? [{ key: c.key, program: c.program, clinic: c.clinic, branches: c.branches, composition: c.composition, meta: visitsMeta(c.composition, [], HUB_UI[lang].program), note: c.ageShort, notice: c.notice }]
      : [],
  );
  // Ігор 28.12: 2+ клініки серед показаних карток – інше формулювання питання «не в цій клініці».
  const FAQ = otherClinicFaqForCount(FAQ_BASE, new Set(zoneCards.map((c) => c.clinic.slug)).size, lang);
  // Тексти зони програм – ключ 6c_clinic_zone у .md; ключа немає – тексту немає (lib/content/age-page-texts.ts).
  // Каталог програм клінік хабу статі (gender-hub v0.1; НОРМАТИВ 26.11): посилання «Усі програми для … →» з фільтром за віком
  // (#age=…) – лише для пар «стать + місто», де каталог є. {n} – програми каталогу для цього віку (catalog_more – понад 3, інакше catalog_all).
  const catalog = await fetchGenderCatalog(city, 'female');
  const catalogCount = countForAge(catalog, 'vid-50-rokiv');
  // Каталог міста є, але програм саме для цього віку немає (рішення «3А» 23.12): без заголовка програм і «зараз недоступні».
  const noAgePrograms = zoneCards.length === 0 && (await noProgramsForAge(city, 'female', 'vid-50-rokiv'));
  const zoneTexts = clinicZoneTexts(city, 'female', 'vid-50-rokiv', catalogCount, lang);
  const catalogLabel = city.ageCardsUnlimited || catalogCount > 3 ? zoneTexts.catalogMore : zoneTexts.catalogAll;
  const catalogLink =
    catalog.programs.length > 0 && catalogLabel
      ? { href: catalogHref('female', 'vid-50-rokiv', city, lang), label: catalogLabel, filterAge: 'vid-50-rokiv', programsCount: catalogCount, note: city.ageCardsUnlimited ? zoneTexts.catalogNote : null }
      : null;
  // Закріплена панель вікової сторінки – лише панель плану (MyPlanClient): відступ під футером, коли вона є на сторінці.
  const planData = await fetchMyPlan('female', 'vid-50-rokiv', city, lang);
  const planPanel = Boolean(planData && planData.clinics.length > 0);

  const navItems: InPageNavItem[] = [
    { id: ID.list, label: tx('Що перевірити') },
    { id: 'plan', label: tx('Мій план') },
    ...(noAgePrograms ? [] : [{ id: ID.programs, label: tx('Програми клінік') }]),
    { id: ID.faq, label: tx('Питання') },
  ];

  const jsonLd: object[] = [
    {
      '@context': 'https://schema.org',
      '@type': 'MedicalWebPage',
      name: tx`Чекап для жінок після 50 років – що перевіряти і де пройти в ${city.loc}`,
      url: PAGE_URL,
      dateModified: UPDATED_ISO,
      ...(lang === 'ru' ? { inLanguage: 'ru' } : {}),
      // reviewedBy і lastReviewed – лише коли в рецензента вікових сторінок є дата перегляду (порожня – як на хабах).
      ...ageReviewerLd(reviewer),
    },
    {
      '@context': 'https://schema.org',
      '@type': 'BreadcrumbList',
      itemListElement: [
        { '@type': 'ListItem', position: 1, name: 'check-up.in.ua', item: 'https://check-up.in.ua' },
        { '@type': 'ListItem', position: 2, name: city.name, item: `https://check-up.in.ua${hubPath(city, lang)}` },
        { '@type': 'ListItem', position: 3, name: tx('Жінкам'), item: `https://check-up.in.ua${genderHubPath('female', city, lang)}` },
        { '@type': 'ListItem', position: 4, name: tx("Після 50 років"), item: PAGE_URL },
      ],
    },
    {
      '@context': 'https://schema.org',
      '@type': 'FAQPage',
      mainEntity: FAQ.map((f) => ({ '@type': 'Question', name: f.q, acceptedAnswer: { '@type': 'Answer', text: f.a } })),
    },
  ];
  // SEO-STANDARD р.5 (тип 5a): ItemList програм блоку 1b; ціна з датою – лише всередині елемента програми.
  const programsLd = programsItemListLd({
    listName: tx`Доступні програми в ${city.loc}`,
    programsUrl: `${PAGE_URL}#${ID.programs}`,
    city: city.name,
    clinic,
    // v0.6 п. 6: ItemList – лише з видимих карток (картка є, коли є програма, клініка і склад); Offer – лише з видимою ціною.
    programs: [
      ...(program && clinic && composition ? [program] : []),
      ...cards.slice(1).flatMap((c) => (c.program && c.clinic && c.composition ? [{ ...c.program, clinic: c.clinic }] : [])),
    ],
  });
  if (programsLd) jsonLd.push(programsLd);

  return (
    <>
      <Header city={city.slug} section="female" tone="dark" lang={lang} />
      <main className="text-[#0b1a24]" lang={lang === 'ru' ? 'ru' : undefined}>
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />

        {/* 1. Hero – без ціни */}
        <Hero
          tone="dark"
          breadcrumbs={
            <nav aria-label="Breadcrumb">
                <Link href="/" className="hover:underline">check-up.in.ua</Link>
                <span className="mx-1.5">/</span>
                <Link href={hubPath(city, lang)} className="hover:underline">{city.name}</Link>
                <span className="mx-1.5">/</span>
                <Link href={genderHubPath('female', city, lang)} className="hover:underline">{tx('Жінкам')}</Link>
                <span className="mx-1.5">/</span>
                <span aria-current="page">{tx('Після 50 років')}</span>
              </nav>
          }
          kicker={tx("Вам понад 50 і нічого не турбує – ця сторінка для вас")}
          h1Size="clamp(30px, 5vw, 56px)"
          h1={tx("Чекап для жінок після 50 років")}
          h1Tail={tx`що перевіряти і де пройти в ${city.loc}`}
          /* Hero без якорів (age-page-zones v0.7.1 §2, ui-kit §5.6): якорі – лише меню розділів (InPageNav). */
          reassurance={
            <p className="flex items-center gap-2">
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#04b5ba" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" className="shrink-0">
                  <path d="M12 3l7 3v6c0 4.5-3 7.5-7 9-4-1.5-7-4.5-7-9V6z" />
                  <path d="M9 12l2 2 4-4" />
                </svg>
                <span>{tx('Інформаційний матеріал. Свій план обстеження обговоріть з лікарем.')}</span>
              </p>
          }
        />

        {/* 1a. Внутрішнє меню: «Що перевірити» → «Мій план» → «Програми клінік» → «Питання» (задача НОРМАТИВ 06.11, п. 1). */}
        <InPageNav items={navItems} label={tx('Зміст сторінки')} />

        {/* ЗОНА РЕКОМЕНДАЦІЙ (макет зон 20.10): рекомендації для всіх. Права колонка порожня. */}
        <div className="max-w-[1200px] mx-auto lg:px-14 lg:grid lg:grid-cols-[minmax(0,1fr)_320px] lg:gap-x-12">
          <div className="min-w-0">
            {/* 2. Які обстеження рекомендують жінкам після 50 – не залежить від партнера */}
            <Block eyebrow={tx("За клінічними настановами")} id={ID.list}>
              <H2>{tx('Які обстеження рекомендують жінкам після 50')}</H2>
              <h3 id={ID.breast} className={H3}>{tx('Молочні залози')}</h3>
              <ClampMobile more={tx('Читати далі')}>
              <p className={P}>{tx('У 50–69 років мамографію роблять кожні 2 роки всім жінкам, навіть якщо факторів ризику немає')}<S n={[1]} />{tx('. Що робити після 69, описано на сторінці «')}<Link href="/ukr/screening/mamografiia" className={LINK}>{tx('Мамографія: що показує і коли потрібна')}</Link>».</p>
              <p className={P}>{tx("Якщо з'явилося ущільнення в грудях чи під пахвою, зміни шкіри, втягнення соска або виділення із соска, до лікаря звертаються одразу, не чекаючи планової мамографії")}<S n={[1]} />.</p>
              </ClampMobile>
              <h3 id={ID.colon} className={H3}>{tx('Колоректальний рак')}</h3>
              <ClampMobile more={tx('Читати далі')}>
              <p className={P}>{tx('З 50 до 75 років раз на 2 роки роблять аналіз калу на приховану кров або фекальний імунохімічний тест (ФІТ)')}<S n={[1]} />{tx('. Якщо цикл ще є, тест не здають під час менструації: краще зачекати кілька днів після її завершення, інакше аналіз може показати кров, якої в кишці немає.')}</p>
              <p className={P}>{tx('Якщо кров знайшли, протягом 1–2 місяців потрібні колоноскопія (огляд кишки зсередини тонкою гнучкою трубкою з камерою) і консультація проктолога або онколога')}<S n={[1]} />{tx(". Кров у калі не обов'язково означає рак: частіше її причиною бувають поліпи, геморой або тріщина заднього проходу. Колоноскопія показує точну причину.")}</p>
              <p className={P}>{tx("Після 75 років планову перевірку припиняють. Чи потрібне обстеження далі, ви вирішуєте разом із лікарем, з огляду на стан здоров'я і фактори ризику")}<S n={[1]} />.</p>
              </ClampMobile>
              <h3 id={ID.cervix} className={H3}>{tx('Рак шийки матки')}</h3>
              <ClampMobile more={tx('Читати далі')}>
              <p className={P}>{tx('До 65 років роблять мазок на клітини шийки матки (ПАП-тест) раз на 3 роки або тест на вірус папіломи людини (ВПЛ) раз на 5–10 років: інтервал ви обираєте разом із гінекологом')}<S n={[3]} />{tx('. Після 65 скринінг припиняють, якщо попередні результати були нормальними')}<S n={[3]} />{tx('. Державний порядок скринінгу передбачає мінімум: тест раз на 10 років до 55 років')}<S n={[1]} />{tx('. Детальніше на сторінці «')}<Link href="/ukr/screening/pap-test" className={LINK}>{tx('ПАП-тест: що показує і коли потрібен')}</Link>».</p>
              </ClampMobile>
              <h3 id={ID.bones} className={H3}>{tx('Щільність кісток')}</h3>
              <ClampMobile more={tx('Читати далі')}>
              <p className={P}>{tx('З 65 років рекомендують денситометрію: вимірювання щільності кісток на рентгенівському апараті з низькою дозою опромінення (метод DXA)')}<S n={[2]} />{tx('. Остеопороз, тобто підвищену крихкість кісток, має приблизно кожна четверта жінка 65 років і старше')}<S n={[2]} />{tx('. До 65 її роблять, якщо менопауза вже настала і є фактори ризику перелому: вони перелічені в розділі «')}<a href={`#${ID.history}`} className={LINK}>{tx('Що залежить від вашої історії')}</a>».</p>
              </ClampMobile>
              <h3 id={ID.pressure} className={H3}>{tx('Артеріальний тиск')}</h3>
              <ClampMobile more={tx('Читати далі')}>
              <p className={P}>{tx('Після 50 тиск вимірюють щороку')}<S n={[4]} />{tx('. Для цього достатньо вимірювання на прийомі, окремий аналіз не потрібен.')}</p>
              </ClampMobile>
              <h3 id={ID.cholesterol} className={H3}>{tx('Холестерин')}</h3>
              <ClampMobile more={tx('Читати далі')}>
              <p className={P}>{tx('Ліпідограма, тобто аналіз крові на холестерин і його фракції, показує, чи не підвищений ризик для серця і судин. Якщо ви її ще не здавали, аналіз варто зробити зараз. Якщо попередній результат був у нормі, його повторюють раз на 4–6 років')}<S n={[4]} />{tx('. Якщо результат відхиляється від норми, разом із лікарем ви визначаєте, коли повторити аналіз і що робити далі, з огляду на ваш загальний ризик.')}</p>
              </ClampMobile>
              <h3 id={ID.diabetes} className={H3}>{tx('Цукровий діабет 2 типу')}</h3>
              <ClampMobile more={tx('Читати далі')}>
              <p className={P}>{tx('Після 50 рівень цукру в крові рекомендують перевіряти всім, навіть за нормальної ваги: якщо результат у нормі, аналіз повторюють щонайменше раз на 3 роки')}<S n={[7]} />{tx('. Перевіряють аналізом крові на глюкозу натще або на глікований гемоглобін (HbA1c, середній рівень цукру за останні 2–3 місяці)')}<S n={[5]} />{tx('. Аналіз показує діабет 2 типу і переддіабет: стан, коли рівень цукру вже вищий за норму, але ще не досягає рівня діабету.')}</p>
              <p className={P}>{tx('Особливо важливо не пропускати аналіз, якщо є надлишкова вага (індекс маси тіла 25 і більше), діабет 2 типу був у батьків, братів чи сестер, під час вагітності був гестаційний діабет або є синдром полікістозних яєчників')}<S n={[5]} />.</p>
              </ClampMobile>
            </Block>
          </div>
        </div>


        {/* «Мій план обстеження» – docs/ux/specs/2026-11-my-plan.md v0.7 §0: перед програмами клінік (age-page-zones v0.9.2 §2: «Які обстеження» → «Мій план» → програми); дані з бази, блоку немає без Базового плану. */}
        <MyPlan gender="female" seg="vid-50-rokiv" city={city} lang={lang} />

        {/* ЗОНА ПРОГРАМИ (макет v2, 21.10; рішення Ігоря 1А 2А): локація – один раз на клініку, над її програмами;
            програма – картка: перший шар для рішення, решта – акордеон; ціна і запис – у картці. Сайдбара немає.
            Кілька програм – кілька ProgramCard одна під одною (зараз у даних одна програма клініки на сторінку). */}
        {/* Зона програм (age-page-zones v0.6 §2, рядок 6): H2 «Програми клінік в {місті}», одна клініка – «Програма {клініка}».
            #programs-zone – межа зони для закріпленої панелі (§6). */}
        <div id="programs-zone">
        {!noAgePrograms && program && clinic && (zoneTexts.h2 ? (
          <ZoneHeader
            id={ID.programs}
            eyebrow={multiClinic ? tx('Програми клінік') : tx('Програма клініки')}
            title={zoneTexts.h2}
            sub={zoneTexts.sub ?? undefined}
          />
        ) : (
          <div id={ID.programs} className="scroll-mt-16" />
        ))}
        <div className="bg-[var(--zone-program-bg)]">
          <div className="max-w-[1200px] mx-auto px-5 sm:px-6 lg:px-14 pt-8 lg:pt-12 pb-[var(--space-section)]">
            <AgeProgramsZone lang={lang} banks={city.clinicBanks} maxCards={city.ageCardsUnlimited ? null : MAX_AGE_CARDS} cards={zoneCards} cityLoc={city.loc} sourceCta={SOURCE_CTA} nature={zoneTexts.nature} catalogLink={catalogLink}>
              {zoneCards.length === 0 && !noAgePrograms && (
                <p className={TEXT}>{tx('Дані про програму клініки зараз недоступні. Перелік обстежень із цієї сторінки можна пройти в будь-якій клініці.')}</p>
              )}
              <div className="max-w-3xl mt-4 bg-[var(--teal-soft)] rounded-[var(--radius-lg)] p-4" role="note">
                <p className="text-ink leading-relaxed">{tx(DOCTOR_DECIDES_TEXT)}</p>
                <p className="text-[15px] text-text-secondary leading-relaxed mt-2">{tx(ANY_CLINIC_TEXT)}</p>
              </div>
            </AgeProgramsZone>
          </div>
        </div>

        </div>

        <div className="max-w-[1200px] mx-auto lg:px-14 lg:grid lg:grid-cols-[minmax(0,1fr)_320px] lg:gap-x-12">
          <div className="min-w-0">
            {/* 2b. Що залежить від вашої історії – після зони клініки, перед FAQ (задача НОРМАТИВ 05.11, п. 1) */}
            <Block eyebrow={tx("Ваша історія")} id={ID.history}>
              <H2>{tx('Що залежить від вашої історії')}</H2>
              <p className={P}>{tx('Перелік вище розрахований на жінку без скарг і без особливої історії. Він змінюється, якщо:')}</p>
              <AccordionMobile title={<>{tx('Підтверджена мутація BRCA1 або BRCA2')}</>}>
                <p className={P}>{tx('Якщо у вас підтверджено мутацію в генах BRCA1 або BRCA2 (спадкова зміна, що підвищує ризик раку молочної залози), основним стандартом обстеження в Україні є щорічна МРТ молочних залоз із контрастною речовиною разом із мамографією')}<S n={[6]} />{tx('. Індивідуальну програму спостереження і профілактики ви узгоджуєте з онкологом-мамологом і лікарем-генетиком.')}</p>
              </AccordionMobile>
              <AccordionMobile title={<>{tx('Фактори ризику колоректального раку')}</>}>
                <p className={P}>{tx('Якщо є фактори ризику колоректального раку, аналіз калу на приховану кров або ФІТ роблять щороку')}<S n={[1]} />{tx('. До факторів ризику належать')}<S n={[1]} />:</p>
                <ul className={`mt-3 list-disc pl-5 space-y-1 ${TEXT}`}>
                  <li>{tx('колоректальний рак або поліпи кишечника в близьких родичів;')}</li>
                  <li>{tx('поліпи кишечника, знайдені у вас раніше;')}</li>
                  <li>{tx('запальні захворювання кишечника: хвороба Крона або виразковий коліт;')}</li>
                  <li>{tx('спадкові синдроми, зокрема сімейний аденоматозний поліпоз.')}</li>
                </ul>
                <p className={P}>{tx('Чи є у вас інші фактори ризику, ви оцінюєте разом із лікарем.')}</p>
              </AccordionMobile>
              <AccordionMobile title={<>{tx('Невідомі результати попередніх ПАП-тестів')}</>}>
                <p className={P}>{tx('Якщо вам більше 65 і ви не знаєте результатів попередніх мазків, скринінг продовжують, доки не буде двох негативних тестів на ВПЛ або трьох нормальних мазків за останні 10 років')}<S n={[3]} />.</p>
              </AccordionMobile>
              <AccordionMobile title={<>{tx('ВІЛ або інший стан, що пригнічує імунітет')}</>}>
                <p className={P}>{tx('Графік скринінгу інший: ПАП-тест або тест на ВПЛ роблять кожні 5 років')}<S n={[1]} />{tx(', і з віком скринінг не припиняють')}<S n={[3]} />.</p>
              </AccordionMobile>
              <AccordionMobile title={<>{tx('Менопауза і фактори ризику перелому')}</>}>
                <p className={P}>{tx('Якщо менопауза вже настала, денситометрію рекомендують і до 65 років за таких факторів ризику перелому')}<S n={[2]} />:</p>
                <ul className={`mt-3 list-disc pl-5 space-y-1 ${TEXT}`}>
                  <li>{tx('низька маса тіла;')}</li>
                  <li>{tx('перелом стегна в батька чи матері;')}</li>
                  <li>{tx('куріння;')}</li>
                  <li>{tx('надмірне вживання алкоголю.')}</li>
                </ul>
              </AccordionMobile>
            </Block>
          </div>
        </div>

        <div className="max-w-[1200px] mx-auto lg:px-14 lg:grid lg:grid-cols-[minmax(0,1fr)_320px] lg:gap-x-12">
          <div className="min-w-0">
            {/* 8. FAQ – нативний <details>, відповіді в DOM */}
            <Block eyebrow={tx("Питання")} id={ID.faq}>
              <H2>{tx('Часті запитання')}</H2>
              <div className="mt-6 [&>.acc:last-child]:border-b [&>.acc:last-child]:border-section-border">
                {FAQ.map((f) => (
                  <Accordion key={f.q} as="h3" summary={f.q}>
                    <p className="text-[15px]">{f.a}</p>
                  </Accordion>
                ))}
              </div>
            </Block>
          </div>
        </div>

        {/* Другорядна інформація (правка Ігоря 26.09.2026): окрема смуга на всю ширину, поза колонками –
            картка програм сюди вже не заходить. Нижній відступ під закріплену кнопку запису на mobile – під футером
            (SiteFooter stickyPad, HEADER-SPEC v1.2 10.3). */}
        <section aria-label={tx("Додаткова інформація")} className="bg-[#e9edf1] border-t border-[#dde2e8]">
          <div className="max-w-[1200px] mx-auto lg:px-14">
            {/* 8a. Інші вікові групи */}
            <div className="px-5 sm:px-6 lg:px-0 pt-10 pb-8">
              <div className="max-w-3xl">
                <CrossAgeNav currentHref={PAGE_PATH} citySlug={city.slug} ruSlug={lang === 'ru' ? ruSlugOf(city) : undefined} typographicDash />
                <p className="text-[15px] mt-2">
                  <Link href={genderHubPath('male', city, lang)} className="font-semibold text-[#005485] hover:underline">
                    {tx('Чекап для чоловіків у ')}{city.loc} →
                  </Link>
                </p>
              </div>
            </div>

            {/* 9. GEO – статичний текст з даних */}
            {clinic && branches.length > 0 && (
              <div className="mx-5 sm:mx-6 lg:mx-0 lg:max-w-3xl px-5 sm:px-6 py-6 bg-white rounded-[12px]">
                <p className="max-w-3xl text-sm text-[#4a5a6b] leading-relaxed">
                  {geoText({
                    lang,
                    cityIn: tx`у ${city.loc}`,
                    subject: tx('Чекап для жінок після 50 років'),
                    clinicName: clinic.name,
                    branches,
                    programName: program?.name_ua,
                  })}
                  {cards
                    .filter((g, gi) => gi > 0 && g.firstOfClinic && g.clinic && g.branches.length > 0)
                    .map((g) => g.clinic && ` ${geoText({
                    lang,
                    cityIn: tx`у ${city.loc}`,
                    subject: tx('Чекап для жінок після 50 років'),
                    clinicName: g.clinic.name,
                    branches: g.branches,
                    programName: g.program?.name_ua,
                  })}`)}
                </p>
              </div>
            )}

            {/* 10. Автор, рецензент, розкриття, джерела */}
            <div className="px-5 sm:px-6 lg:px-0 pt-8 pb-12">
              <div className="max-w-3xl text-[#374151] leading-relaxed space-y-3">
                <p className="text-[#0b1a24]">{tx(EDITORIAL_TEXT_V2)}</p>
                <p className="text-[15px]">
                  <span className="font-semibold text-[#0b1a24]">{tx('Медичний рецензент:')}</span> {ageReviewerText(reviewer)}
                </p>
                <GroupLabel className="pt-2">{tx(DISCLOSURE_TITLE)}</GroupLabel>
                <p className="text-sm text-gray-500">{tx(DISCLOSURE_TEXT_NO_REVIEWER)}</p>
                <p className="font-bold text-[#0b1a24] pt-2">{tx('Джерела')}</p>
                <ol className="space-y-1.5 list-none text-sm">
                  {SOURCES.map((s, i) => (
                    <li key={i} id={`source-${i + 1}`} className="flex gap-2 scroll-mt-4 lg:scroll-mt-24">
                      <span className="font-semibold text-gray-700 shrink-0">{i + 1}.</span>
                      <span>{tx(s)}</span>
                    </li>
                  ))}
                </ol>
                <p className="text-[13px] text-gray-500 pt-2">{pageDatesText(PUBLISHED_LABEL, UPDATED_LABEL, lang)}</p>
              </div>
            </div>
          </div>
        </section>
      </main>
      <SiteFooter lang={lang} city={city.slug} stickyPad={planPanel} />

      {program && clinic && composition && (
        <BookingFlow
          programs={city.ageAllClinicOffers ? offers.map((o) => o.program) : [program]}
          branches={branches}
          clinicId={clinic.id}
          clinicSlug={clinic.slug}
          city={city.slug}
          labels={lang === 'ru' ? BOOKING_FLOW_LABELS_RU : undefined}
          programsComposition={
            city.ageAllClinicOffers
              ? Object.fromEntries(offers.map((o) => [o.program.slug, o.composition.counts]))
              : { [program.slug]: composition.counts }
          }
        />
      )}
      {/* Інші клініки сторінки: модал запису на клініку, відкривається лише для її програм (BookingFlow). */}
      {clinicsData.slice(1).map((d) =>
        d.clinic && d.offers.length > 0 ? (
          <BookingFlow
            key={d.clinic.slug}
            programs={d.offers.map((o) => o.program)}
            branches={d.branches}
            clinicId={d.clinic.id}
            clinicSlug={d.clinic.slug}
            city={city.slug}
            labels={lang === 'ru' ? BOOKING_FLOW_LABELS_RU : undefined}
            programsComposition={Object.fromEntries(d.offers.map((o) => [o.program.slug, o.composition.counts]))}
          />
        ) : null,
      )}
    </>
  );
}
