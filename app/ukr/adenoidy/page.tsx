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
import { fetchAdenoidyOffers } from '@/lib/hub/adenoidy-offers';
import {
  CITY_LABELS,
  CITY_ORDER,
  EMERGENCY_NOTE,
  GEO_BLOCKS_VISIBLE,
  HUB_URL,
  OFFERS_ANCHOR,
} from '@/lib/hub/adenoidy-content';
import { INDEX_ROBOTS } from '@/lib/seo/robots';

// Хаб діагнозу платформи (тип 1): аденоїди.
// Контент: aggregator/hub-adenoidy.md v0.2 (KB оркестратора) дослівно. Примітки «> …» не рендеряться.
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

const TITLE = 'Аденоїди у дітей і дорослих: симптоми, ступені, лікування';
const H1_MAIN = 'Збільшені аденоїди';
const H1_EM = '(гіпертрофія аденоїдів)';
const H1 = `${H1_MAIN} ${H1_EM}`;
const DESCRIPTION =
  'Як зрозуміти, що заважають аденоїди: дихання ротом, хропіння, отити. Ступені, лікування без операції і коли видаляють. Де оперують дітей і дорослих.';

// Рецензент (кандидат, MD v0.2): Яремчук О. Г. (Symbiotyka, дитяча отоларингологія). Рядок рецензента і reviewedBy вмикаються лише після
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
    text: 'Уніфікований клінічний протокол первинної, вторинної (спеціалізованої) та третинної (високоспеціалізованої) медичної допомоги «Тонзиліт», наказ МОЗ України №639 від 06.04.2021',
    url: 'https://moz.gov.ua/uploads/5/29764-dn_639_06_04_2021_dod.pdf',
  },
  {
    text: 'National Institute for Health and Care Excellence. Otitis media with effusion in under 12s (NG233). London: NICE; 2023',
    url: 'https://www.nice.org.uk/guidance/ng233',
  },
  {
    text: 'Mitchell RB, Archer SM, Ishman SL, et al. Clinical Practice Guideline: Tonsillectomy in Children (Update). Otolaryngol Head Neck Surg. 2019;160(1_suppl):S1–S42',
    url: 'https://doi.org/10.1177/0194599818801757',
  },
  {
    text: 'van den Aardweg MTA, Schilder AGM, Herkert E, Boonacker CWB, Rovers MM. Adenoidectomy for recurrent or chronic nasal symptoms in children. Cochrane Database Syst Rev. 2010;(1):CD008282',
    url: null,
  },
];
const SOURCES_MORE: { text: string; url: string | null }[] = [
  { text: "Mayo Clinic Family Health Book, П'яте видання, розділ 20 «Ear, Nose and Throat»", url: null },
  { text: 'Mayo Clinic. Enlarged adenoids', url: null },
  { text: 'NHS. Adenoids and adenoidectomy; Ear infections', url: null },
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
    q: 'Чи можуть аденоїди зменшитися самі?',
    a: [
      'Так. Аденоїди найбільші в дошкільному віці, а потім зменшуються. У підлітків і дорослих вони зазвичай майже непомітні. Тому, якщо аденоїди не дуже заважають, лікар може запропонувати спостерігати.',
    ],
  },
  {
    q: 'З якого віку видаляють аденоїди?',
    a: ['Чіткої вікової межі немає: рішення залежить від симптомів, а не від віку. Але не кожна клініка оперує дітей. Вік пацієнтів указано в картці клініки.'],
  },
  {
    q: 'Чи виростуть аденоїди знову після операції?',
    a: ['Іноді тканина трохи відростає, частіше в маленьких дітей. Повторна операція потрібна рідко. Якщо симптоми повернулися, покажіться ЛОР-лікарю.'],
  },
  {
    q: 'Яка анестезія під час видалення аденоїдів?',
    a: ['Зазвичай загальна: дитина або дорослий спить і нічого не відчуває. Деталі пояснює анестезіолог перед операцією.'],
  },
  {
    q: 'Чи можна видалити аденоїди без загальної анестезії?',
    a: [
      'Зазвичай ні. Операцію роблять у горлі за носом, і людина має лежати нерухомо. Тому її виконують під загальною анестезією. Якщо вас це хвилює, обговоріть з лікарем і анестезіологом.',
    ],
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

export default async function AdenoidyHubPage() {
  const offers = await fetchAdenoidyOffers();
  const reviewer = REVIEWED_ISO ? offers.find((o) => o.doctorSlug === REVIEWER_SLUG) ?? null : null;

  const PAGE_ID = `${HUB_URL}#webpage`;
  const BREADCRUMB_ID = `${HUB_URL}#breadcrumb`;
  const FAQ_ID = `${HUB_URL}#faq`;
  // Лише метод з оферами (MD, розділ 9).
  const TREATMENTS = ['Аденоїдектомія (аденотомія)'];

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
        name: 'Гіпертрофія аденоїдів',
        alternateName: ['Збільшені аденоїди', 'Аденоїди'],
        code: { '@type': 'MedicalCode', codingSystem: 'ICD-10', codeValue: 'J35.2' },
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
        { '@type': 'ListItem', position: 2, name: 'Аденоїди', item: HUB_URL },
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
              <span aria-current="page">Аденоїди</span>
            </nav>
          }
          eyebrow="ЛОР · ДІТИ І ДОРОСЛІ"
          h1Size="clamp(30px, 4.6vw, 52px)"
          h1={<>{H1_MAIN} <em className="italic font-semibold text-[var(--hero-decor-light)]">{H1_EM}</em></>}
          lead={
            <p>
              Аденоїди – це скупчення лімфоїдної тканини за носом, у верхній частині горла. У дітей вони є в усіх і
              допомагають боротися з інфекціями. Збільшені аденоїди можуть заважати дихати носом, спричиняти хропіння і
              часті отити. З віком вони зменшуються самі, тому видаляють їх не завжди. Почніть з огляду в отоларинголога
              (ЛОР-лікаря).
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
          <H2>Симптоми збільшених аденоїдів</H2>
          <h3 className="text-[19px] font-bold text-ink leading-snug mt-[var(--space-block)]">У дітей</h3>
          <p className={P}>Батьки зазвичай помічають, що дитина:</p>
          <CheckList
            items={[
              'дихає ротом, особливо вночі;',
              'хропе або сопе уві сні;',
              'говорить «в ніс»;',
              'часто має нежить, який довго не минає;',
              'часто хворіє на отит або гірше чує.',
            ]}
          />
          <p className={P}>
            Іноді уві сні дитина робить паузи в диханні, неспокійно спить, а вдень втомлена або неуважна. Скажіть про це
            лікарю: так може проявлятися апное сну, тобто зупинки дихання уві сні.
          </p>
          <h3 className="text-[19px] font-bold text-ink leading-snug mt-[var(--space-block)]">У дорослих</h3>
          <p className={P}>
            У дорослих аденоїди зазвичай маленькі. Якщо вони збільшені, ЛОР-лікар обов&apos;язково з&apos;ясовує причину.
            Симптоми схожі: закладеність носа, хропіння, закладеність вуха.
          </p>
          {/* «Коли звернутися терміново» – CalloutBlock urgent (ui-kit §6.8), як у хабі пролапсу */}
          <div className="mt-[var(--space-block)] bg-[var(--danger-bg)] border-[1.5px] border-[var(--danger)] rounded-[var(--radius-lg)] p-[var(--space-card)]">
            <h3 className="flex items-center gap-2.5 text-[18px] font-bold text-[var(--danger-text)] leading-snug">
              <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" className="shrink-0 text-[var(--danger)]">
                <path d="M12 3l9.5 17h-19z" />
                <path d="M12 10v4.5M12 17.5h.01" />
              </svg>
              Коли звернутися терміново
            </h3>
            <p className="text-text-secondary leading-relaxed mt-3">Зверніться по допомогу того ж дня, якщо:</p>
            <Ul
              items={[
                'дитині важко дихати або синіють губи: викличте швидку допомогу;',
                'висока температура і сильний біль у вусі або з вуха течуть виділення;',
                "за вухом з'явилися набряк і почервоніння.",
              ]}
            />
          </div>
        </Section>

        {/* 3. Огляд і діагностика */}
        <Section bg={BG_GRAY}>
          <H2>Огляд і діагностика</H2>
          <Lead>
            Лікар розпитає про сон, дихання, нежить і отити: як часто і як давно. Корисно записати це заздалегідь, а також
            зняти на відео, як дитина дихає уві сні.
          </Lead>
          <p className={P}>
            Аденоїди не видно під час звичайного огляду горла. Лікар оглядає їх ендоскопом: тонкою трубкою з камерою через
            ніс. Слизову перед тим знеболюють спреєм. Іноді роблять рентген носоглотки.
          </p>
          <p className={P}>
            Якщо дитина часто хворіє на отити або гірше чує, лікар оглядає вуха і може призначити перевірку слуху.
          </p>
          <h3 className="text-[19px] font-bold text-ink leading-snug mt-[var(--space-block)]">Ступені збільшення</h3>
          <p className={P}>
            Лікар оцінює, яку частину проходу за носом перекривають аденоїди. Що більша частина, то вищий ступінь. Але
            ступінь сам по собі не вирішує, чи потрібна операція. Важить, наскільки аденоїди заважають дихати, спати і
            чути.
          </p>
        </Section>

        {/* 4. Спостереження і лікування без операції */}
        <Section bg={BG_WHITE} id={ID.treatment}>
          <H2>Спостереження і лікування без операції</H2>
          <Lead>
            Якщо аденоїди не дуже заважають, лікар може запропонувати спостерігати. З віком вони зменшуються, і симптоми
            часто минають самі.
          </Lead>
          <p className={P}>Щоб полегшити дихання, лікар може призначити:</p>
          <Ul
            items={[
              'гормональний спрей для носа курсом;',
              'промивання носа сольовим розчином;',
              'лікування алергії, якщо вона є.',
            ]}
          />
          <p className={P}>Якщо аденоїди запалені, лікар вирішує, чи потрібен антибіотик.</p>
        </Section>

        {/* 5. Коли видаляють аденоїди */}
        <Section bg={BG_GRAY}>
          <H2>Коли видаляють аденоїди</H2>
          <Lead>Операцію називають аденоїдектомією або аденотомією: це одне й те саме. Її розглядають, якщо:</Lead>
          <Ul
            items={[
              'аденоїди заважають дихати носом і спати;',
              <>
                часто повертаються синусити, а ліки не допомагають <S n={1} />;
              </>,
              <>
                збільшені ще й мигдалики, а уві сні порушується дихання: тоді мигдалики видаляють разом з аденоїдами{' '}
                <S n={2} />;
              </>,
              <>
                дитина часто хворіє на отит або довго погано чує через рідину у вусі <S n={3} />;
              </>,
              'лікування без операції не допомогло.',
            ]}
          />
          <p className={P}>
            Якщо уві сні бувають паузи в диханні, перед операцією іноді призначають дослідження сну (полісомнографію){' '}
            <S n={4} />.
          </p>
          <p className={P}>
            Якщо дитина часто застуджується, але інших проблем немає, видалення аденоїдів допомагає мало <S n={5} />. Таке
            рішення лікар зважує окремо.
          </p>
          <p className={P}>
            Операцію роблять через рот, розрізів немає. Під загальною анестезією, зазвичай близько 30 хвилин. Часто того
            самого дня можна йти додому.
          </p>
          <p className={P}>
            Аденоїди можуть трохи відрости знову, особливо в маленьких дітей. Повторна операція потрібна рідко.
          </p>
        </Section>

        {/* 6. Де оперують + GEO-блоки */}
        <ZoneHeader
          id={OFFERS_ANCHOR}
          eyebrow="Клініки"
          title="Де видаляють аденоїди"
          sub="Клініки, які видаляють аденоїди. Зверніть увагу на вік пацієнтів у картці клініки."
        />
        <div className="bg-[var(--zone-program-bg)]">
          <div className="flow-root max-w-[1200px] mx-auto px-[var(--space-gutter)] pb-[var(--space-section)]">
            <OffersArea
              offers={offers}
              hub="adenoidy"
              cityOrder={CITY_ORDER}
              cityLabels={CITY_LABELS}
              emergencyNote={EMERGENCY_NOTE}
            />

            {/* 7. Як підготуватися до консультації – продовження зони клінік */}
            <div className="max-w-3xl mt-[var(--space-block)] bg-[var(--teal-soft)] rounded-[var(--radius-lg)] p-[var(--space-card)]" role="note">
              <h2 className="text-[18px] font-bold text-ink leading-snug">Як підготуватися до консультації</h2>
              <p className="text-text-secondary leading-relaxed mt-2">
                Візьміть висновки попередніх оглядів, результати перевірки слуху, якщо були, і список ліків. Запишіть, як
                часто бувають нежить і отити. Відео сну дитини допоможе лікарю. Запитайте лікаря:
              </p>
              <Ul
                items={[
                  'чи саме аденоїди заважають дихати;',
                  'чи можна поки спостерігати;',
                  'чи потрібна перевірка слуху або дослідження сну;',
                  'чи потрібно видаляти і мигдалики.',
                ]}
              />
              <p className="text-text-secondary leading-relaxed mt-3">
                Підготовку, аналізи перед операцією і вартість лікар пояснить на консультації. Детальніше про операцію
                написано на сторінках у картках вище.
              </p>
            </div>

            <div className="max-w-3xl mt-[var(--space-block)] pt-[var(--space-block)] border-t border-section-border space-y-6">
              {GEO_BLOCKS_VISIBLE.map((g) => (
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
                Окремого уніфікованого клінічного протоколу МОЗ України з лікування збільшених аденоїдів немає. Сторінка
                спирається на Уніфіковані клінічні протоколи «Хронічний риносинусит» (наказ МОЗ України від 13.10.2023
                №1793) і «Тонзиліт» (наказ МОЗ України від 06.04.2021 №639), а також на міжнародні настанови та
                дослідження.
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
