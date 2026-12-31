import type { Metadata } from 'next';
import { cache } from 'react';
import { notFound } from 'next/navigation';
import Link from 'next/link';
import { fetchClinicOffers, type ClinicOffer, type OfferBranch } from '@/lib/programs/clinic-offer';
import { priceDateNotice } from '@/lib/programs/type5a';
import AccordionSection from '@/components/shared/AccordionSection';
import InfoFrame from '@/components/shared/InfoFrame';
import CrossAgeNav from '@/components/shared/CrossAgeNav';
import { ageClinicSlugsFor, getCheckupCity, type CheckupCity } from '@/lib/cities/checkup-cities';
import BookingFlow, { BookCta } from '@/components/city/BookingFlow';
import Header from '@/components/frame/Header';
import { otherClinicFaqForCount, HERO_DISCLAIMER, programsItemListLd } from '@/lib/programs/age-page-shared';
import { AGE_PAGE_REVIEWERS, ageReviewerLd, ageReviewerText } from '@/lib/cities/hub-reviewers';
import MyPlan from '@/components/plan/MyPlan';
import SiteFooter from '@/components/frame/SiteFooter';
import AgeProgramsZone, { MAX_AGE_CARDS, visitsMeta, type AgeZoneCard } from '@/components/city/AgeProgramsZone';
import { catalogHref, clinicZoneTexts } from '@/lib/content/age-page-texts';
import { countForAge, fetchGenderCatalog, noProgramsForAge } from '@/lib/programs/catalog';
import { fetchMyPlan } from '@/lib/plan/data';
import { ageTx, type Tx } from '@/lib/i18n/age-ru';
import { BOOKING_FLOW_LABELS_RU } from '@/lib/i18n/booking-ru';
import { agePageAlternates, agePagePath, branchWordFor, cityForLang, genderHubPath, HUB_UI, hubPath, reviewerForLang, ruSlugOf, type HubLang } from '@/lib/i18n/hub-ui';
import { INDEX_ROBOTS } from '@/lib/seo/robots';

// Вікова сторінка міста – чернетка SPRINT-KHARKIV-v0, каркас 5.2 (12 блоків).
// Контент: content/kharkiv/male-vid-50-rokiv.md (v0) дослівно; файл згенеровано з того самого джерела, що й MD.
// Програма, ціна, дата ціни, склад, філії – тільки з Supabase (fetchClinicOffers):
// platform_program_offers → checkup_programs (program_type = 'clinic') → onclinic-kharkiv.
// Hero, «Двері», GEO, автор – верстка в сторінці (рішення спринту, без нових спільних компонентів).
// Рецензент – спільний для вікових сторінок (REVIEWER, рішення Ігоря 28.11): рядок «Медичний рецензент» у блоці автора;
// reviewedBy у JSON-LD – лише коли є дата перегляду.
// Склад програми може бути порожнім у даних (program_services) – тоді складу в блоці 4 немає.
// Р61, PLATFORM-LINE 1.2.5 §6.1: план і програму клініки не зіставляємо – без мосту і без блоку «Що варто додати».

// Шаблон сторінки: revalidate і адреса задаються в {місто}/page.tsx (тонка обгортка, scripts/cities/new-city-pages.mjs).

// Рецензент вікових сторінок – спільний для всіх міст (lib/cities/hub-reviewers.ts, рішення Ігоря 28.11).
const REVIEWER = AGE_PAGE_REVIEWERS.male;

const PLATFORM_PROGRAM = 'male-checkup-vid-50';
const SOURCE_CTA_BASE = 'age_page_male_vid_50';
// SEO-STANDARD р.4, Тип 5a. X (мінімальна ціна програм клініки для сторінки) – з Supabase у generateMetadata.
const titleFor = (city: CheckupCity, tx: Tx) => tx`Чекап для чоловіків після 50 років: які обстеження проходити, програми в ${city.loc} | check-up.in.ua`;
const DESCRIPTION_BASE = "Які обстеження потрібні чоловікам після 50 років. 5 цілей скринінгу.";
const UPDATED_ISO = '2026-09-23';
const UPDATED_LABEL = '23.09.2026';

const BORDER = '1px solid #e8edf3';
const BG_GRAY = '#f8fafc';
const BG_WHITE = '#ffffff';
const P = 'text-gray-700 leading-relaxed mt-4';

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
  const PAGE_PATH = agePagePath('male', 'vid-50-rokiv', city, lang);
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
  const description = x ? `${tx(DESCRIPTION_BASE)} ${tx`Програми в ${city.loc} від ${fmt(x)} грн.`}` : tx(DESCRIPTION_BASE);
  return {
    title: { absolute: TITLE },
    description,
    robots: INDEX_ROBOTS,
    alternates: agePageAlternates('male', 'vid-50-rokiv', city, lang),
    openGraph: { title: TITLE, description, url: PAGE_URL, type: 'website' },
  };
}

/* Джерела: [n] у тексті → пункт n */
const SOURCES: string[] = [
  "МОЗ України. Наказ №1368 від 05.08.2024: порядки скринінгу і ранньої діагностики раку молочної залози, раку шийки матки і колоректального раку.",
  "USPSTF. Prostate Cancer: Screening.",
  "Mayo Clinic Family Health Book, 5th Edition.",
  "USPSTF. Prediabetes and Type 2 Diabetes: Screening, 2021. Дорослі 35–70 років з надлишковою вагою або ожирінням, кожні 3 роки.",
];

const FAQ: { q: string; a: string }[] = [
  { q: "Чи потрібна колоноскопія, якщо нічого не турбує?", a: "Для скринінгу після 50 спочатку роблять тест калу на приховану кров раз на 2 роки. Колоноскопію призначають, якщо тест позитивний, протягом 1–2 місяців." },
  { q: "Чи потрібен аналіз PSA після 50?", a: "Автоматично – ні. Урологи Mayo Clinic підтримують щорічний аналіз з 50, USPSTF пропонує вирішувати щодо нього у 55–69 років разом з лікарем. Після 75, за Mayo Clinic, достатньо щорічного пальцевого огляду. Докладніше – на сторінці про аналіз PSA." },
  { q: "Чи потрібна денситометрія чоловікам?", a: "Для чоловіків без скарг доказів користі скринінгу остеопорозу недостатньо: USPSTF у 2025 році не дала рекомендації ні за, ні проти. Серед чоловіків 65 років і старше остеопороз мають 5,7 відсотка. Чи потрібна перевірка вам, вирішує лікар." },
  { q: "Чи потрібно перевіряти щитоподібну залозу?", a: "Популяційного скринінгу щитоподібної залози немає. USPSTF вважає доказів недостатньо, щоб перевіряти людей без скарг, а серед можливої шкоди називає хибнопозитивні результати, гіпердіагностику і надлікування. Перевірку вважають виправданою в старшому віці, при цукровому діабеті 1 типу, синдромі Дауна і після променевої терапії на ділянку голови і шиї. Чи потрібна вона вам, вирішує лікар." },
  { q: "Чи можна пройти перелік не в цій клініці?", a: "Так. Перелік складений за клінічними настановами, а не за прайсом клініки, і його можна пройти в будь-якому закладі. Запис до клініки-партнера на цій сторінці – зручність, а не умова." },
];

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
  return <p className="text-xs font-semibold uppercase tracking-[0.12em] text-[#005485] mb-6">{children}</p>;
}

function H2({ children, id }: { children: React.ReactNode; id?: string }) {
  return (
    <h2 id={id} className="font-bold text-[#0b1a24] scroll-mt-24" style={{ fontSize: 'clamp(22px, 3vw, 30px)', lineHeight: 1.25 }}>
      {children}
    </h2>
  );
}

function Section({ bg, eyebrow, children }: { bg: string; eyebrow: string; children: React.ReactNode }) {
  return (
    <section style={{ backgroundColor: bg, borderTop: BORDER }}>
      <div className="max-w-[1200px] mx-auto px-6 lg:px-14 py-14">
        <div className="max-w-3xl">
          <Eyebrow>{eyebrow}</Eyebrow>
          {children}
        </div>
      </div>
    </section>
  );
}

export default async function MaleAgeVid50CityPage({ citySlug, lang = 'uk' }: { citySlug: string; lang?: HubLang }) {
  const { city, tx, PAGE_PATH, PAGE_URL, SOURCE_CTA } = pageCity(citySlug, lang);
  const reviewer = reviewerForLang(REVIEWER, lang);
  const clinicsData = await clinicsOffers(city, lang);
  const faqBase = FAQ.map((f) => ({ q: tx(f.q), a: tx(f.a) }));
  const { clinic, branches, offers } = clinicsData[0];
  const offer = offers[0] ?? null;
  // Похідні однієї програми клініки: перша клініка – як і раніше; інші клініки (city.ageClinicSlugs) – картки в зоні програм.
  const derive = (offer: ClinicOffer | null) => {
    const program = offer?.program ?? null;
    const composition = offer?.composition ?? null;
    const items = composition?.items ?? [];
    const hasComposition = items.length > 0;

    // «Що входить» (age-page-zones v0.6 §4.1): повний склад групами – консультації, аналізи, обстеження.
    const groups = [
      { title: tx('Консультації'), names: items.filter((i) => i.serviceType === 'consultation').map((i) => i.name) },
      { title: tx('Аналізи'), names: items.filter((i) => i.serviceType === 'lab').map((i) => i.name) },
      { title: tx('Обстеження'), names: items.filter((i) => i.serviceType === 'instrumental').map((i) => i.name) },
    ].filter((g) => g.names.length > 0);

    const notice = program?.price_date ? priceDateNotice(program.price_date, lang) : undefined;
    return { program, composition, items, hasComposition, groups, notice };
  };
  const { program, composition } = derive(offer);
  // Картки зони програм: перша клініка – її перша програма, або всі її програми, коли city.ageAllClinicOffers
  // (Ігор 15.12, Львів); інші клініки (city.ageClinicSlugs) – усі їхні програми. Разом – до MAX_AGE_CARDS.
  const cards = clinicsData.flatMap((d, di) =>
    (di === 0 && !(city.ageAllClinicOffers && d.offers.length > 0) ? [d.offers[0] ?? null] : d.offers).map((o, oi) => ({
      ...derive(o),
      clinic: d.clinic,
      branches: d.branches,
      firstOfClinic: oi === 0,
      key: `${d.clinic?.slug ?? 'clinic'}-${o?.program.slug ?? 'none'}`,
    })),
  ).slice(0, city.ageCardsUnlimited ? undefined : MAX_AGE_CARDS);
  const multiClinic = clinicsData.length > 1;

  // Картка програми видима, коли є програма, клініка і склад; від цього – якір «Програми клінік», ItemList.
  const showPrograms = Boolean(program && clinic && composition);

  // Картки списку програм (age-page-zones v0.7.1 §4.1): видимі – коли є програма, клініка і склад; порядок – як у cards.
  const zoneCards: AgeZoneCard[] = cards.flatMap((c) =>
    c.program && c.clinic && c.composition
      ? [{
          key: c.key, program: c.program, clinic: c.clinic, branches: c.branches, composition: c.composition,
          meta: visitsMeta(c.composition, [], HUB_UI[lang].program),
          note: c.hasComposition ? null : tx('Склад програми на сайті поки не опублікований. Чи входять у неї обстеження з переліку вище, уточніть у клініці під час запису.'),
          notice: c.notice,
        }]
      : [],
  );
  // Ігор 28.12: 2+ клініки серед показаних карток – інше формулювання питання «не в цій клініці».
  const faq = otherClinicFaqForCount(faqBase, new Set(zoneCards.map((c) => c.clinic.slug)).size, lang);
  // Тексти зони програм – ключ 6c_clinic_zone у .md; ключа немає – тексту немає (lib/content/age-page-texts.ts).
  // Каталог програм клінік хабу статі (gender-hub v0.1; НОРМАТИВ 26.11): посилання «Усі програми для … →» з фільтром за віком
  // (#age=…) – лише для пар «стать + місто», де каталог є. {n} – програми каталогу для цього віку (catalog_more – понад 3, інакше catalog_all).
  const catalog = await fetchGenderCatalog(city, 'male');
  const catalogCount = countForAge(catalog, 'vid-50-rokiv');
  // Каталог міста є, але програм саме для цього віку немає (рішення «3А» 23.12): без заголовка програм і «зараз недоступні».
  const noAgePrograms = zoneCards.length === 0 && (await noProgramsForAge(city, 'male', 'vid-50-rokiv'));
  const zoneTexts = clinicZoneTexts(city, 'male', 'vid-50-rokiv', catalogCount, lang);
  const catalogLabel = city.ageCardsUnlimited || catalogCount > 3 ? zoneTexts.catalogMore : zoneTexts.catalogAll;
  const catalogLink =
    catalog.programs.length > 0 && catalogLabel
      ? { href: catalogHref('male', 'vid-50-rokiv', city, lang), label: catalogLabel, filterAge: 'vid-50-rokiv', programsCount: catalogCount, note: city.ageCardsUnlimited ? zoneTexts.catalogNote : null }
      : null;
  // Закріплена панель вікової сторінки – лише панель плану (MyPlanClient): відступ під футером, коли вона є на сторінці.
  const planData = await fetchMyPlan('male', 'vid-50-rokiv', city, lang);
  const planPanel = Boolean(planData && planData.clinics.length > 0);

  const jsonLd: object[] = [
    {
      '@context': 'https://schema.org',
      '@type': 'MedicalWebPage',
      name: tx`Чекап для чоловіків після 50 років – що перевіряти і де пройти в ${city.loc}`,
      url: PAGE_URL,
      dateModified: UPDATED_ISO,
      ...(lang === 'ru' ? { inLanguage: 'ru' } : {}),
      ...ageReviewerLd(reviewer),
    },
    {
      '@context': 'https://schema.org',
      '@type': 'BreadcrumbList',
      itemListElement: [
        { '@type': 'ListItem', position: 1, name: 'check-up.in.ua', item: 'https://check-up.in.ua' },
        { '@type': 'ListItem', position: 2, name: city.name, item: `https://check-up.in.ua${hubPath(city, lang)}` },
        { '@type': 'ListItem', position: 3, name: tx('Чоловікам'), item: `https://check-up.in.ua${genderHubPath('male', city, lang)}` },
        { '@type': 'ListItem', position: 4, name: tx("Після 50 років"), item: PAGE_URL },
      ],
    },
    {
      '@context': 'https://schema.org',
      '@type': 'FAQPage',
      mainEntity: faq.map((f) => ({ '@type': 'Question', name: f.q, acceptedAnswer: { '@type': 'Answer', text: f.a } })),
    },
  ];
  // Аудит Ужгорода S1 №3: Offer на рівні сторінки заборонено. Як на жіночих вікових – ItemList програм,
  // ціна з датою лише всередині елемента програми (SEO-STANDARD р.5, тип 5a).
  const programsLd = programsItemListLd({
    listName: tx`Доступні програми в ${city.loc}`,
    programsUrl: `${PAGE_URL}#programs`,
    city: city.name,
    clinic,
    // v0.6 п. 6: ItemList – лише з видимих карток; Offer – лише з видимою ціною.
    programs: [
      ...(showPrograms && program ? [program] : []),
      ...cards.slice(1).flatMap((c) => (c.program && c.clinic && c.composition ? [{ ...c.program, clinic: c.clinic }] : [])),
    ],
  });
  if (programsLd) jsonLd.push(programsLd);

  return (
    <>
      {/* Аудит Ужгорода S1 №1: шапка міста, активний пункт «Чоловікам». */}
      <Header city={city.slug} section="male" lang={lang} />
      <main className="text-[#0b1a24]" lang={lang === 'ru' ? 'ru' : undefined}>
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />

        {/* 1. Hero – без ціни */}
        <section style={{ backgroundColor: BG_GRAY }}>
          <div className="max-w-[1200px] mx-auto px-6 lg:px-14 py-14">
            <div className="max-w-3xl">
              <nav aria-label="Breadcrumb" className="text-xs text-gray-500 mb-8">
                <Link href="/" className="hover:underline">check-up.in.ua</Link>
                <span className="mx-1.5">/</span>
                <Link href={hubPath(city, lang)} className="hover:underline">{city.name}</Link>
                <span className="mx-1.5">/</span>
                <Link href={genderHubPath('male', city, lang)} className="hover:underline">{tx('Чоловікам')}</Link>
                <span className="mx-1.5">/</span>
                <span className="text-gray-700">{tx('Після 50 років')}</span>
              </nav>
              <p className="text-xs font-semibold uppercase tracking-[0.12em] text-[#005485] mb-6">{tx('Чоловічий чекап · ')}{city.name}</p>
              <h1
                className="font-bold leading-tight mb-6"
                style={{ fontFamily: "'Source Serif 4', Georgia, serif", fontSize: 'clamp(32px, 5.5vw, 56px)' }}
              >
                {tx('Чекап для чоловіків після 50 років – що перевіряти і де пройти в ')}{city.loc}
              </h1>
              <p className="text-lg text-gray-700 leading-relaxed mt-2">{tx('Сторінка для чоловіків після 50 років без скарг. Спочатку перелік за клінічними настановами, потім готова програма клініки в ')}{city.loc}{tx(' і що до неї додати.')}</p>
              {/* Hero без якорів (age-page-zones v0.7.1 §2, ui-kit §5.6). */}
              {/* Аудит Ужгорода S1 №2: медичне застереження під лідом, ui-kit §5.3. */}
              <p className="text-sm text-gray-600 leading-relaxed mt-4">{tx(HERO_DISCLAIMER)}</p>
            </div>
          </div>
        </section>

        {/* 2. Що вам потрібно в цьому віці – не залежить від партнера */}
        <Section bg={BG_WHITE} eyebrow={tx("За клінічними настановами")}>
          <H2 id="shcho-potribno">{tx('Що вам потрібно в цьому віці')}</H2>
          <p className={P}>{tx('Після 50 до переліку додається скринінг колоректального раку')}<S n={[1]} />{tx(', а аналіз PSA стає темою для розмови з лікарем')}<S n={[2, 3]} />.</p>
          <h3 className="text-lg font-semibold text-[#0b1a24] mt-8">{tx('Колоректальний рак')}</h3>
          <p className={P}>{tx('З 50 років тест калу на приховану кров або фекальний імунохімічний тест (ФІТ) роблять раз на 2 роки')}<S n={[1]} />{tx('. Позитивний результат означає колоноскопію протягом 1–2 місяців і консультацію проктолога або онколога')}<S n={[1]} />.</p>
          <h3 className="text-lg font-semibold text-[#0b1a24] mt-8">{tx('Простата: аналіз PSA')}</h3>
          <p className={P}>{tx('Аналіз PSA – не автоматичний пункт чекапу, а рішення, яке ухвалюють разом з лікарем. USPSTF пропонує його як спільне рішення пацієнта і лікаря у 55–69 років')}<S n={[2]} />{tx('. Урологи Mayo Clinic підтримують щорічний аналіз з 50 років, визнаючи недосконалість тесту, а після 75 вважають достатнім щорічний пальцевий огляд')}<S n={[3]} />.</p>
          <p className={P}>{tx('Через повільний розвиток раку передміхурової залози аналіз може вести до зайвих операцій чи опромінення при формах, які не спричинили б проблем')}<S n={[3]} />.</p>
          <p className="mt-3 text-sm"><Link href="/ukr/screening/psa" className="font-semibold text-[#005485] hover:underline">{tx('Докладніше про аналіз PSA →')}</Link></p>
          <h3 className="text-lg font-semibold text-[#0b1a24] mt-8">{tx('Артеріальний тиск')}</h3>
          <p className={P}>{tx('Від 40 років тиск вимірюють щороку')}<S n={[3]} />{tx('. Це вимірювання на прийомі, окремого аналізу для нього не потрібно.')}</p>
          <h3 className="text-lg font-semibold text-[#0b1a24] mt-8">{tx('Холестерин')}</h3>
          <p className={P}>{tx('Якщо показники в нормі, холестерин повторюють раз на 4–6 років від першого вимірювання у 20 років')}<S n={[3]} />.</p>
          <h3 className="text-lg font-semibold text-[#0b1a24] mt-8">{tx('Цукровий діабет 2 типу')}</h3>
          <p className={P}>{tx('До 70 років чоловікам із надлишковою вагою або ожирінням, тобто з індексом маси тіла 25 і більше, скринінг переддіабету і діабету 2 типу роблять раз на 3 роки')}<S n={[4]} />.</p>
        </Section>


        {/* «Мій план обстеження» – docs/ux/specs/2026-11-my-plan.md v0.7 §0: перед програмами клінік (age-page-zones v0.9.2 §2: «Які обстеження» → «Мій план» → програми); дані з бази, блоку немає без Базового плану. */}
        <MyPlan gender="male" seg="vid-50-rokiv" city={city} lang={lang} />

        {/* Зона програм (age-page-zones v0.6 §2, рядок 6): блоки 4–8; #programs-zone – межа зони для закріпленої панелі (§6). */}
        <div id="programs-zone">
        {/* 4. Програми клінік (age-page-zones v0.7.1 §4.1): одна картка на програму з рядком клініки, без окремих блоків
            «Контакти» і «Як це проходить» – адреси, графік, візити і підготовка в картці. H2 – як був. */}
        <section style={{ backgroundColor: BG_WHITE, borderTop: BORDER }}>
          <div className="max-w-[1200px] mx-auto px-6 lg:px-14 py-14">
            {!noAgePrograms && (
            <div className="max-w-3xl">
              <Eyebrow>{multiClinic ? tx('Програми клінік') : tx('Програма клініки')}</Eyebrow>
              {zoneTexts.h2 ? <H2 id="programs">{zoneTexts.h2}</H2> : <div id="programs" className="scroll-mt-16" />}
              {zoneTexts.sub && <p className="mt-3 text-[17px] leading-relaxed text-gray-600">{zoneTexts.sub}</p>}
            </div>
            )}
            <div className="mt-6">
              <AgeProgramsZone lang={lang} banks={city.clinicBanks} maxCards={city.ageCardsUnlimited ? null : MAX_AGE_CARDS} cards={zoneCards} cityLoc={city.loc} sourceCta={SOURCE_CTA} nature={zoneTexts.nature} catalogLink={catalogLink}>
                {zoneCards.length === 0 && !noAgePrograms ? (
                  <p className={P}>{tx('Дані про програму клініки зараз недоступні. Перелік вище можна пройти в будь-якій клініці.')}</p>
                ) : (
                  <div className="mt-2 max-w-3xl text-[13px] text-gray-500 leading-relaxed space-y-2">
                    <p>{tx('Перелік на цій сторінці – орієнтир, а не призначення. Повний перелік обстежень визначає лікар за результатами огляду і розмови з вами.')}</p>
                    {!noAgePrograms && <p>{tx('Програма дає лікарю ширшу картину, ніж окремий аналіз: висновок він робить за сукупністю показників.')}</p>}
                  </div>
                )}
              </AgeProgramsZone>
            </div>
          </div>
        </section>

        {/* 6. Якщо готова не підходить */}
        {!noAgePrograms && (
        <Section bg={BG_GRAY} eyebrow={tx("Інший шлях")}>
          <H2 id="inshyi-shliakh">{tx('Якщо готова програма не підходить')}</H2>
          <div className="mt-6">
            <InfoFrame>
              <p>{tx('Перелік з блоку «Що вам потрібно в цьому віці» можна пройти в будь-якій клініці. Він складений за клінічними настановами, а не за прайсом, тому придатний як основа: з його результатами лікар робить висновок і, якщо потрібно, призначає персональні обстеження.')}</p>
            </InfoFrame>
          </div>
        </Section>
        )}

        </div>

        {/* 3. Що залежить від вашої історії – після зони клініки, перед FAQ (задача НОРМАТИВ 05.11, п. 1) */}
        <Section bg={BG_GRAY} eyebrow={tx("Ваша історія")}>
          <H2 id="istoriia">{tx('Що залежить від вашої історії')}</H2>
          <p className={P}>{tx('Перелік вище розрахований на чоловіка без скарг і без особливої історії. Він змінюється, якщо:')}</p>
          <h3 className="text-lg font-semibold text-[#0b1a24] mt-8">{tx('Фактори ризику колоректального раку')}</h3>
          <p className={P}>{tx('Скринінг починають з 40 років і роблять щороку, а не раз на 2 роки')}<S n={[1]} />{tx('. Які фактори ризику є саме у вас, оцінює лікар.')}</p>
        </Section>

        {/* 9. FAQ – нативний <details>, відповіді в DOM */}
        <Section bg={BG_WHITE} eyebrow={tx("Питання")}>
          <H2 id="faq">{tx('Часті запитання')}</H2>
          <div className="mt-6 space-y-3">
            {faq.map((f) => (
              <div key={f.q} className="border border-[#e8edf3] rounded-[10px] px-5 py-3">
                <AccordionSection summary={f.q}>
                  <p className="text-[14px] text-gray-700 leading-relaxed">{f.a}</p>
                </AccordionSection>
              </div>
            ))}
          </div>
        </Section>

        {/* 10. Інші вікові групи і стать */}
        <section style={{ backgroundColor: BG_GRAY, borderTop: BORDER }}>
          <div className="max-w-[1200px] mx-auto px-6 lg:px-14 py-10">
            <div className="max-w-3xl">
              <CrossAgeNav currentHref={PAGE_PATH} citySlug={city.slug} ruSlug={lang === 'ru' ? ruSlugOf(city) : undefined} />
              <p className="text-sm mt-2">
                <Link href={genderHubPath('female', city, lang)} className="text-[#005485] hover:underline">
                  {tx('Чекап для жінок у ')}{city.loc} →
                </Link>
              </p>
            </div>
          </div>
        </section>

        {/* 11. GEO – статичний текст з даних */}
        {clinic && branches.length > 0 && (
          <section style={{ backgroundColor: BG_WHITE, borderTop: BORDER }}>
            <div className="max-w-[1200px] mx-auto px-6 lg:px-14 py-10">
              <div className="max-w-3xl text-[14px] text-gray-600 leading-relaxed">
                <p>
                  {tx('Чекап для чоловіків після 50 років у ')}{city.loc}{tx(' можна пройти в ')}{clinic.name}: {branches.length > 1 ? `${branches.length} ${branchWordFor(branches.length, lang)} – ` : ''}
                  {branches.map((b) => `${b.address_ua}${b.metro_ua ? ` (${b.metro_ua})` : ''}`).join('; ')}.
                  {program ? tx` Програма клініки для цього віку – «${program.name_ua}».` : ''}
                </p>
                {cards
                  .filter((c, gi) => gi > 0 && c.firstOfClinic && c.branches.length > 0)
                  .map((g) => g.clinic && (
                  <p key={g.key} className="mt-3">
                    {tx('Чекап для чоловіків після 50 років у ')}{city.loc}{tx(' можна пройти в ')}{g.clinic.name}: {g.branches.length > 1 ? `${g.branches.length} ${branchWordFor(g.branches.length, lang)} – ` : ''}
                    {g.branches.map((b) => `${b.address_ua}${b.metro_ua ? ` (${b.metro_ua})` : ''}`).join('; ')}.
                    {g.program ? tx` Програма клініки для цього віку – «${g.program.name_ua}».` : ''}
                  </p>
                  ))}
              </div>
            </div>
          </section>
        )}

        {/* 12. Автор – спершу «ми не лікарі»; далі рецензент (спільний для вікових сторінок). */}
        <section style={{ backgroundColor: BG_GRAY, borderTop: BORDER }}>
          <div className="max-w-[1200px] mx-auto px-6 lg:px-14 py-12">
            <div className="max-w-3xl text-xs text-gray-500 leading-relaxed space-y-2">
              <p>
                {tx('Текст підготувала редакція check-up.in.ua; ми не лікарі. Ми знаємо, як складають чекапи зсередини: сервіси для пацієнтів з 2014 року, чекапи з 2019 року.')}
              </p>
              <p>
                {tx('Розкриття: check-up.in.ua отримує комісію від клінік-партнерів за факт запису. Перелік обстежень на цій сторінці складений за клінічними настановами, а не за складом програм партнерів.')}
              </p>
              <p>
                <span className="font-semibold text-gray-600">{tx('Медичний рецензент:')}</span> {ageReviewerText(reviewer)}
              </p>
              <p className="font-semibold text-gray-600 pt-2">{tx('Джерела')}</p>
              <ol className="space-y-1.5 list-none">
                {SOURCES.map((s, i) => (
                  <li key={i} id={`source-${i + 1}`} className="flex gap-2 scroll-mt-24">
                    <span className="font-semibold text-gray-700 shrink-0">{i + 1}.</span>
                    <span>{tx(s)}</span>
                  </li>
                ))}
              </ol>
              <p className="pt-2">{tx('Оновлено: ')}{UPDATED_LABEL}</p>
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
