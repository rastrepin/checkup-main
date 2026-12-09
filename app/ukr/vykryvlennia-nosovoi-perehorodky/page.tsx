import type { Metadata } from 'next';
import Link from 'next/link';
import Header from '@/components/frame/Header';
import Hero from '@/components/frame/Hero';
import { ButtonLink } from '@/components/frame/Button';
import Accordion from '@/components/frame/Accordion';
import ZoneHeader from '@/components/frame/ZoneHeader';
import { Lead, CheckList } from '@/components/frame/TextBlocks';
import InPageNav from '@/components/shared/InPageNav';
import StickyMobileCta from '@/components/program-page/StickyMobileCta';
import OffersArea from '@/components/hub-diagnosis/OffersArea';
import SiteFooter from '@/components/frame/SiteFooter';
import { fetchSeptumOffers } from '@/lib/hub/septum-offers';
import {
  CITY_LABELS,
  CITY_ORDER,
  EMERGENCY_NOTE,
  GEO_BLOCKS,
  HUB_URL,
  OFFERS_ANCHOR,
} from '@/lib/hub/septum-content';
import { INDEX_ROBOTS } from '@/lib/seo/robots';

// Хаб діагнозу платформи (тип 1): викривлення носової перегородки.
// Контент: aggregator/hub-vykryvlennia-nosovoi-perehorodky.md v0.2.1 (KB оркестратора) дослівно. Примітки «> …» не рендеряться.
// Каркас – як у хабах пролапсу і міоми. Інформаційна частина – без імен лікарів і клінік, без цін.
// Опубліковано 06.12.2026 (рішення Ігоря): index, адреса в approved-routes.json і sitemap-next.xml.
// Рядок рецензента і reviewedBy – лише після письмової згоди лікаря (REVIEWED_ISO нижче).

export const revalidate = 3600;

const BORDER = '1px solid var(--section-border)';
const BG_GRAY = 'var(--bg-muted)';
const BG_WHITE = '#ffffff';
// Дати оновити в день релізу (дата публікації і дата останньої зміни видимого тексту).
const PUBLISHED_ISO = '2026-12-06';
const UPDATED_ISO = '2026-12-06';
const PUBLISHED_LABEL = '06.12.2026';
const UPDATED_LABEL = '06.12.2026';

const TITLE = 'Викривлення носової перегородки: симптоми і лікування';
const H1 = 'Викривлення носової перегородки';
const DESCRIPTION =
  'Чому важко дихати носом, коли викривлення перегородки лікують спреями, а коли потрібна септопластика. Як проходить огляд і де оперують.';

// Рецензент (кандидат, MD v0.2): Яремчук О. Г. (Symbiotyka). Рядок рецензента і reviewedBy вмикаються лише після
// письмової згоди лікаря: тоді REVIEWED_ISO = дата фактичної рецензії. Доти – null.
const REVIEWER_SLUG = 'yaremchuk-oleh';
const REVIEWER_URL = 'https://symbiotyka.check-up.in.ua/lviv/doctors/yaremchuk-oleh';
const REVIEWED_ISO: string | null = null;
const REVIEWER_DISCLOSURE = 'Рецензент сторінки є одним із лікарів, до яких можна записатися через неї.';

const lcFirst = (s: string) => s.charAt(0).toLowerCase() + s.slice(1);

export const metadata: Metadata = {
  title: { absolute: TITLE },
  description: DESCRIPTION,
  robots: INDEX_ROBOTS,
  alternates: { canonical: HUB_URL },
  openGraph: { title: TITLE, description: DESCRIPTION, url: HUB_URL, type: 'website' },
  twitter: { card: 'summary', title: TITLE, description: DESCRIPTION },
};

/* Джерела. Номер n = маркер [n] у тексті. МОЗ – першим рядком. */
const SOURCES: { text: string; url: string | null }[] = [
  {
    text: 'Уніфікований клінічний протокол первинної та спеціалізованої медичної допомоги «Хронічний риносинусит», наказ МОЗ України №1793 від 13.10.2023',
    url: 'https://moz.gov.ua/uploads/10/50496-dn_1793_13102023_dod_2.pdf',
  },
  {
    text: 'Han JK, Stringer SP, Rosenfeld RM, et al. Clinical Consensus Statement: Septoplasty with or without Inferior Turbinate Reduction. Otolaryngol Head Neck Surg. 2015;153(5):708–720',
    url: 'https://doi.org/10.1177/0194599815606435',
  },
  {
    text: 'van Egmond MMHT, Rovers MM, Hannink G, et al. Septoplasty with or without concurrent turbinate surgery versus non-surgical management for nasal obstruction in adults with a deviated septum: a pragmatic, randomised controlled trial. Lancet. 2019;394(10195):314–321',
    url: 'https://doi.org/10.1016/S0140-6736(19)30354-X',
  },
];
const SOURCES_MORE: { text: string; url: string | null }[] = [
  { text: "Mayo Clinic Family Health Book, П'яте видання, розділ 20 «Ear, Nose and Throat»", url: null },
  {
    text: 'Mayo Clinic. Deviated septum: Diagnosis and treatment',
    url: 'https://www.mayoclinic.org/diseases-conditions/deviated-septum/diagnosis-treatment/drc-20351716',
  },
  { text: 'NHS. Septoplasty; Nosebleed; Decongestants', url: null },
];

/** Маркер джерела [n]: веде на пункт списку «Джерела». */
function S({ n }: { n: number }) {
  return (
    <a href={`#source-${n}`} data-source-ref className="text-link hover:underline whitespace-nowrap">
      [{n}]
    </a>
  );
}

const OPEN_SOURCES_SCRIPT = `(function(){if(window.__hubSourcesRef)return;window.__hubSourcesRef=true;document.addEventListener('click',function(e){var a=e.target&&e.target.closest&&e.target.closest('a[data-source-ref]');if(!a)return;var t=document.querySelector(a.getAttribute('href'));var d=t&&t.closest('details');if(d)d.open=true;});})();`;

/* Часті запитання (розділ 8). */
type Part = string | { s: number };
const FAQ: { q: string; a: Part[] }[] = [
  {
    q: 'Чи можна вирівняти перегородку без операції?',
    a: ['Ні. Ліки знімають набряк слизової, і дихати стає легше, але перегородка лишається такою самою. Вирівняти її можна лише операцією.'],
  },
  {
    q: 'З якого віку роблять септопластику?',
    a: [
      'Зазвичай після того, як ніс перестав рости, тобто в старших підлітків і дорослих. Дітям операцію роблять рідко, лише якщо дихати дуже важко. Вікові межі в кожній клініці свої, їх указано в картці клініки.',
    ],
  },
  {
    q: 'Чи зміниться форма носа після септопластики?',
    a: ['Ні. Септопластика змінює лише перегородку всередині носа. Якщо ви хочете змінити і форму носа, скажіть про це лікарю: це інша операція.'],
  },
  {
    q: 'Скільки триває відновлення після септопластики?',
    a: ['До звичних справ зазвичай повертаються за 1–2 тижні. Від важкого спорту відмовляються довше. Точні строки лікар називає після операції.'],
  },
  {
    q: 'Чи може викривлення повернутися після операції?',
    a: ['Рідко. Іноді перегородка трохи зміщується знову, наприклад після нової травми. Якщо закладеність повернулася, покажіться ЛОР-лікарю.'],
  },
];

const faqPlain = (a: Part[]) => a.map((p) => (typeof p === 'string' ? p : `[${p.s}]`)).join('');

function H2({ children }: { children: React.ReactNode }) {
  return (
    <h2 className="font-bold text-ink [text-wrap:balance]" style={{ fontSize: 'clamp(24px, 3vw, 32px)', lineHeight: 1.2 }}>
      {children}
    </h2>
  );
}

function Section({ bg, wide = false, id, children }: { bg: string; wide?: boolean; id?: string; children: React.ReactNode }) {
  return (
    <section id={id} className="scroll-mt-16" style={{ backgroundColor: bg, borderTop: BORDER }}>
      <div className="max-w-[1200px] mx-auto px-[var(--space-gutter)] py-[var(--space-section)]">
        <div className={wide ? '' : 'max-w-3xl'}>{children}</div>
      </div>
    </section>
  );
}

function Ul({ items }: { items: React.ReactNode[] }) {
  return (
    <ul className="mt-4 space-y-2 list-disc pl-6 text-text-secondary leading-relaxed marker:text-link">
      {items.map((it, i) => (
        <li key={i}>{it}</li>
      ))}
    </ul>
  );
}

const P = 'text-text-secondary leading-relaxed mt-4';

const ID = { symptoms: 'symptomy', treatment: 'likuvannia', faq: 'pytannia' };
const NAV = [
  { id: ID.symptoms, label: 'Симптоми' },
  { id: ID.treatment, label: 'Лікування' },
  { id: OFFERS_ANCHOR, label: 'Клініки' },
  { id: ID.faq, label: 'Питання' },
];

function SourceLink({ s }: { s: { text: string; url: string | null } }) {
  return s.url ? (
    <a href={s.url} target="_blank" rel="noopener" className="text-link underline hover:no-underline">
      {s.text}
    </a>
  ) : (
    <span>{s.text}</span>
  );
}

export default async function SeptumHubPage() {
  const offers = await fetchSeptumOffers();
  const reviewer = REVIEWED_ISO ? offers.find((o) => o.doctorSlug === REVIEWER_SLUG) ?? null : null;

  const PAGE_ID = `${HUB_URL}#webpage`;
  const BREADCRUMB_ID = `${HUB_URL}#breadcrumb`;
  const FAQ_ID = `${HUB_URL}#faq`;
  // Лише метод з оферами (MD, розділ 9).
  const TREATMENTS = ['Септопластика'];

  const jsonLd: object[] = [
    {
      '@context': 'https://schema.org',
      '@type': 'MedicalWebPage',
      '@id': PAGE_ID,
      name: H1,
      url: HUB_URL,
      author: { '@type': 'Person', name: 'Ігор Растрепін', jobTitle: 'засновник check-up.in.ua' },
      publisher: {
        '@type': 'Organization',
        '@id': 'https://check-up.in.ua/#organization',
        name: 'check-up.in.ua',
        url: 'https://check-up.in.ua',
      },
      breadcrumb: { '@id': BREADCRUMB_ID },
      mainEntity: {
        '@type': 'MedicalCondition',
        name: 'Викривлення носової перегородки',
        alternateName: ['Скривлення носової перегородки', 'Девіація носової перегородки'],
        code: { '@type': 'MedicalCode', codingSystem: 'ICD-10', codeValue: 'J34.2' },
        relevantSpecialty: 'https://schema.org/Otolaryngologic',
        possibleTreatment: TREATMENTS.map((name) => ({ '@type': 'MedicalProcedure', name })),
      },
      datePublished: PUBLISHED_ISO,
      dateModified: UPDATED_ISO,
      ...(reviewer && REVIEWED_ISO
        ? {
            lastReviewed: REVIEWED_ISO,
            reviewedBy: {
              '@type': 'Physician',
              name: reviewer.fullName,
              url: REVIEWER_URL,
              medicalSpecialty: 'https://schema.org/Otolaryngologic',
            },
          }
        : {}),
    },
    {
      '@context': 'https://schema.org',
      '@type': 'FAQPage',
      '@id': FAQ_ID,
      isPartOf: { '@id': PAGE_ID },
      mainEntity: FAQ.map((f) => ({
        '@type': 'Question',
        name: f.q,
        acceptedAnswer: { '@type': 'Answer', text: faqPlain(f.a) },
      })),
    },
    {
      '@context': 'https://schema.org',
      '@type': 'BreadcrumbList',
      '@id': BREADCRUMB_ID,
      itemListElement: [
        { '@type': 'ListItem', position: 1, name: 'check-up.in.ua', item: 'https://check-up.in.ua' },
        { '@type': 'ListItem', position: 2, name: 'Викривлення носової перегородки', item: HUB_URL },
      ],
    },
  ];

  return (
    <>
      <Header city={null} tone="light" />
      <main className="text-ink">
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
        <script dangerouslySetInnerHTML={{ __html: OPEN_SOURCES_SCRIPT }} />

        {/* 1. Hero */}
        <Hero
          tone="light"
          breadcrumbs={
            <nav aria-label="Breadcrumb">
              <Link href="/" className="hover:underline">
                check-up.in.ua
              </Link>
              <span className="mx-1.5">/</span>
              <span aria-current="page">Викривлення носової перегородки</span>
            </nav>
          }
          eyebrow="ЛОР · НІС"
          h1Size="clamp(30px, 4.6vw, 52px)"
          h1={<>{H1}</>}
          lead={
            <p>
              Носова перегородка – це стінка з хряща і кістки, яка ділить ніс на дві половини. У більшості людей вона
              трохи нерівна, і це нормально. Лікування потрібне, лише якщо викривлення заважає дихати. Почніть з огляду в
              отоларинголога (ЛОР-лікаря). Лікар з&apos;ясує причину закладеності і скаже, чи допоможуть ліки.
            </p>
          }
          cta={
            <ButtonLink href={`#${OFFERS_ANCHOR}`} variant="structural" size="lg">
              Обрати клініку
            </ButtonLink>
          }
        />

        <InPageNav items={NAV} />

        {/* 2. Симптоми */}
        <Section bg={BG_WHITE} id={ID.symptoms}>
          <H2>Симптоми викривлення носової перегородки</H2>
          <Lead>Невелике викривлення зазвичай не відчувається. Коли воно звужує носовий хід, з&apos;являються такі ознаки:</Lead>
          <CheckList
            items={[
              'ніс постійно закладений, частіше з одного боку;',
              'важко дихати носом під час фізичного навантаження;',
              'уві сні ви дихаєте ротом або хропите;',
              'зранку сухо в роті;',
              'часто повертаються синусити;',
              'бувають носові кровотечі з одного боку;',
              'гірше відчуваєте запахи.',
            ]}
          />
          <p className={P}>
            Схожі відчуття бувають при нежиті, алергії, поліпах у носі чи збільшених носових раковинах. Причину визначає
            лише огляд.
          </p>
          <p className={P}>Викривлення буває вродженим або виникає після травми носа, іноді давньої і непомітної.</p>
          {/* «Коли звернутися терміново» – CalloutBlock urgent (ui-kit §6.8), як у хабі пролапсу */}
          <div className="mt-[var(--space-block)] bg-[var(--danger-bg)] border-[1.5px] border-[var(--danger)] rounded-[var(--radius-lg)] p-[var(--space-card)]">
            <h3 className="flex items-center gap-2.5 text-[18px] font-bold text-[var(--danger-text)] leading-snug">
              <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" className="shrink-0 text-[var(--danger)]">
                <path d="M12 3l9.5 17h-19z" />
                <path d="M12 10v4.5M12 17.5h.01" />
              </svg>
              Коли звернутися терміново
            </h3>
            <p className="text-text-secondary leading-relaxed mt-3">Зверніться до лікаря того ж дня, якщо:</p>
            <Ul
              items={[
                "після удару ніс сильно набряк, став кривим або в ньому з'явився сильний біль;",
                'носова кровотеча не зупиняється довше ніж 10–15 хвилин, навіть якщо притискати ніс.',
              ]}
            />
          </div>
        </Section>

        {/* 3. Огляд і діагностика */}
        <Section bg={BG_GRAY}>
          <H2>Огляд і діагностика</H2>
          <Lead>
            Лікар розпитає, з якого боку закладений ніс, як давно і чи були травми. Запитає, які спреї ви вже пробували і
            чи допомогли вони.
          </Lead>
          <p className={P}>
            Потім лікар оглядає ніс зсередини зі світлом і розширювачем. Часто роблять ендоскопію: тонкою трубкою з камерою
            оглядають глибші відділи носа. Це триває кілька хвилин, слизову перед тим знеболюють спреєм.
          </p>
          <p className={P}>
            Комп&apos;ютерну томографію (КТ) призначають не всім. Її роблять, якщо є підозра на синусит або перед
            операцією, коли лікар планує її обсяг.
          </p>
        </Section>

        {/* 4. Лікування без операції */}
        <Section bg={BG_WHITE} id={ID.treatment}>
          <H2>Лікування без операції</H2>
          <Lead>
            Ліки не вирівнюють перегородку. Але вони можуть зняти набряк слизової, і тоді дихати стає легше. Лікар може
            запропонувати:
          </Lead>
          <Ul
            items={[
              'гормональний спрей для носа курсом;',
              'промивання носа сольовим розчином;',
              'лікування алергії, якщо вона є.',
            ]}
          />
          <p className={P}>
            Якщо разом з викривленням є хронічний синусит, гормональний спрей і промивання – основа лікування <S n={1} />.
          </p>
          <p className={P}>
            Судинозвужувальні краплі знімають закладеність лише на кілька годин. Користуватися ними можна лише кілька днів
            поспіль. Якщо довше, закладеність може посилитися. Скажіть лікарю, якщо ви вже звикли до таких крапель.
          </p>
          <p className={P}>Якщо ліки не допомагають, а закладеність заважає жити, лікар обговорить операцію.</p>
        </Section>

        {/* 5. Септопластика */}
        <Section bg={BG_GRAY}>
          <H2>Операція: септопластика</H2>
          <Lead>Септопластика – це операція, під час якої вирівнюють носову перегородку. Її розглядають, якщо:</Lead>
          <Ul
            items={[
              'викривлення помітне на огляді;',
              'закладеність заважає дихати і спати;',
              <>
                ліки не допомогли <S n={2} />.
              </>,
            ]}
          />
          <p className={P}>
            Операцію роблять через ніздрі, розрізів на обличчі немає. Зазвичай під загальною анестезією. Форма носа після
            септопластики не змінюється. Змінити і форму можна іншою операцією, септоринопластикою.
          </p>
          <p className={P}>
            У дослідженні з дорослими, яким заважала закладеність, після септопластики дихати носом стало легше, ніж після
            лікування лише ліками <S n={3} />.
          </p>
          <p className={P}>
            Складність операції залежить від того, наскільки і де викривлена перегородка. Тому клініки можуть ділити
            септопластику на ступені складності. Ступінь визначає лікар на консультації.
          </p>
          <h3 className="text-[19px] font-bold text-ink leading-snug mt-[var(--space-block)]">Відновлення</h3>
          <p className={P}>
            Перші дні ніс може бути закладеним через набряк і тампони або шини. Лікар скаже, коли можна повертатися до
            роботи і спорту. Повне загоєння триває кілька тижнів.
          </p>
        </Section>

        {/* 6. Де оперують + GEO-блоки */}
        <ZoneHeader
          id={OFFERS_ANCHOR}
          eyebrow="Клініки"
          title="Де оперують викривлення носової перегородки"
          sub="Клініки, які виконують септопластику. Оберіть своє місто і запишіться на консультацію ЛОР-хірурга."
        />
        <div className="bg-[var(--zone-program-bg)]">
          <div className="flow-root max-w-[1200px] mx-auto px-[var(--space-gutter)] pb-[var(--space-section)]">
            <OffersArea
              offers={offers}
              hub="septum"
              cityOrder={CITY_ORDER}
              cityLabels={CITY_LABELS}
              emergencyNote={EMERGENCY_NOTE}
            />

            {/* 7. Як підготуватися до консультації – продовження зони клінік */}
            <div className="max-w-3xl mt-[var(--space-block)] bg-[var(--teal-soft)] rounded-[var(--radius-lg)] p-[var(--space-card)]" role="note">
              <h2 className="text-[18px] font-bold text-ink leading-snug">Як підготуватися до консультації</h2>
              <p className="text-text-secondary leading-relaxed mt-2">
                Візьміть висновки попередніх оглядів і знімки КТ, якщо вони є, а також список ліків і спреїв. Згадайте, чи
                були травми носа. Запитайте лікаря:
              </p>
              <Ul
                items={[
                  'чи саме перегородка заважає дихати, чи є інші причини;',
                  'чи можна спробувати лікування без операції;',
                  'чи потрібна КТ;',
                  'скільки триває відновлення і коли можна повертатися до роботи.',
                ]}
              />
              <p className="text-text-secondary leading-relaxed mt-3">
                Підготовку, вид анестезії і вартість операції лікар пояснить на консультації. Детальніше про операцію
                написано на сторінках у картках вище.
              </p>
            </div>

            <div className="max-w-3xl mt-[var(--space-block)] pt-[var(--space-block)] border-t border-section-border space-y-6">
              {GEO_BLOCKS.map((g) => (
                <div key={g.city}>
                  <h3 className="text-[16px] font-bold text-ink leading-snug">{g.title}</h3>
                  <p className="text-[15px] text-text-secondary leading-relaxed mt-2">{g.text}</p>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* 8. Часті запитання */}
        <Section bg={BG_WHITE} id={ID.faq}>
          <H2>Часті запитання</H2>
          <div className="mt-[var(--space-block)] [&>.acc:last-child]:border-b [&>.acc:last-child]:border-section-border">
            {FAQ.map((f) => (
              <Accordion key={f.q} as="h3" summary={f.q}>
                <p className="text-[15px]">{f.a.map((p, i) => (typeof p === 'string' ? p : <S key={i} n={p.s} />))}</p>
              </Accordion>
            ))}
          </div>
        </Section>

        {/* 9. Автор, рецензент, джерела */}
        <section style={{ backgroundColor: BG_GRAY, borderTop: BORDER }}>
          <div className="max-w-[1200px] mx-auto px-[var(--space-gutter)] py-[var(--space-section)]">
            <div className="max-w-3xl text-text-secondary leading-relaxed space-y-3">
              <p className="text-[15px]">
                <span className="font-semibold text-ink">Автор:</span> Ігор Растрепін, засновник check-up.in.ua
              </p>
              {reviewer && (
                <>
                  <p className="text-[15px]">
                    <span className="font-semibold text-ink">Медичний рецензент:</span> {reviewer.fullName}
                    {reviewer.level ? `, ${lcFirst(reviewer.level)}` : ''}
                  </p>
                  <p className="text-sm text-text-secondary">{REVIEWER_DISCLOSURE}</p>
                </>
              )}
              <p className="text-[13px] text-text-secondary">
                Опубліковано: {PUBLISHED_LABEL} · Оновлено: {UPDATED_LABEL}
              </p>
              <p className="text-sm text-text-secondary">
                check-up.in.ua є медичним маркетплейсом. Ми отримуємо комісію від клінік і лікарів-партнерів. Це не впливає
                на медичний зміст сторінки.
              </p>
              <p className="text-sm text-text-secondary">
                Уніфікованого клінічного протоколу МОЗ України з лікування викривлення носової перегородки немає. Сторінка
                спирається на Уніфікований клінічний протокол «Хронічний риносинусит», затверджений наказом МОЗ України від
                13.10.2023 №1793, і на міжнародні настанови та дослідження.
              </p>
              <p className="text-sm text-text-secondary">
                Сторінка є інформаційним матеріалом і не замінює консультацію лікаря. Спосіб лікування визначають після
                огляду.
              </p>
              <Accordion summary="Джерела" size="sm" className="mt-3">
                <div className="text-sm text-text-secondary leading-relaxed space-y-3">
                  <p>Рекомендації на цій сторінці базуються на:</p>
                  <ol className="space-y-3 list-none">
                    {SOURCES.map((s, i) => (
                      <li key={s.text} id={`source-${i + 1}`} className="flex gap-3 scroll-mt-24">
                        <span className="font-semibold text-ink shrink-0">{i + 1}.</span>
                        <SourceLink s={s} />
                      </li>
                    ))}
                  </ol>
                  <p className="font-semibold text-ink pt-2">Також використано</p>
                  <ul className="space-y-2 list-none">
                    {SOURCES_MORE.map((s) => (
                      <li key={s.text}>
                        <SourceLink s={s} />
                      </li>
                    ))}
                  </ul>
                </div>
              </Accordion>
            </div>
          </div>
        </section>
      </main>
      <SiteFooter city={null} stickyPad />
      <StickyMobileCta browseOnly revealAfterId="hero" zoneId={OFFERS_ANCHOR} labels={{ browse: 'Обрати клініку' }} />
    </>
  );
}
