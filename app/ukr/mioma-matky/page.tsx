import type { Metadata } from 'next';
import Link from 'next/link';
import Header from '@/components/frame/Header';
import Hero from '@/components/frame/Hero';
import { ButtonLink } from '@/components/frame/Button';
import Accordion from '@/components/frame/Accordion';
import ZoneHeader from '@/components/frame/ZoneHeader';
import { Lead, CheckList, InfoCard } from '@/components/frame/TextBlocks';
import InPageNav from '@/components/shared/InPageNav';
import StickyMobileCta from '@/components/program-page/StickyMobileCta';
import OffersArea from '@/components/hub-diagnosis/OffersArea';
import SiteFooter from '@/components/frame/SiteFooter';
import { fetchMiomaOffers } from '@/lib/hub/mioma-offers';
import {
  CITY_LABELS,
  CITY_ORDER,
  EMERGENCY_NOTE,
  GEO_BLOCKS,
  HUB_URL,
  OFFERS_ANCHOR,
} from '@/lib/hub/mioma-content';
import { INDEX_ROBOTS } from '@/lib/seo/robots';

// Хаб діагнозу платформи (тип 1): міома матки.
// Контент: aggregator/hub-mioma-matky.md v0.2 (KB оркестратора) дослівно. Примітки «> …» з MD не рендеряться.
// Каркас і компоненти – як у хабі пролапсу (app/ukr/prolaps-tazovykh-orhaniv). Інформаційна частина –
// без імен лікарів і клінік, без цін. Лікарі і посилання на сторінки операцій – лише в зоні лікарів (реєстр).
// Опубліковано 06.12.2026 (рішення Ігоря «публікуємо всі хаби»): index, адреса в approved-routes.json.
// Рядок рецензента – лише після письмової згоди лікаря (REVIEWED_ISO).

export const revalidate = 3600;

const BORDER = '1px solid var(--section-border)';
const BG_GRAY = 'var(--bg-muted)';
const BG_WHITE = '#ffffff';
// Дати оновити в день релізу (дата публікації і дата останньої зміни видимого тексту).
const PUBLISHED_ISO = '2026-12-06';
const UPDATED_ISO = '2026-12-06';
const PUBLISHED_LABEL = '06.12.2026';
const UPDATED_LABEL = '06.12.2026';

const TITLE = 'Міома матки: симптоми, види і лікування';
const H1_MAIN = 'Міома матки';
const H1_EM = '(фіброміома, лейоміома)';
const H1 = `${H1_MAIN} ${H1_EM}`;
const DESCRIPTION =
  'Що таке міома матки, коли досить спостереження, а коли потрібне лікування. Які є методи, як обирають операцію і де лікують.';

// Рецензент (рішення PO 05.12, 4А): Бондарук. Рядок рецензента і reviewedBy вмикаються лише після
// письмової згоди лікаря: тоді REVIEWED_ISO = дата фактичної рецензії. Доти – null.
const REVIEWER_SLUG = 'bondaruk-volodymyr';
const REVIEWER_URL = 'https://bondaruk.com.ua/';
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

/* Джерела. Номер n = маркер [n] у тексті (рішення PO 05.12, 2А: стандарт МОЗ має маркер [1]). */
const SOURCES: { text: string; url: string | null }[] = [
  {
    text: 'Стандарти медичної допомоги «Лейоміома матки», наказ МОЗ України №147 від 25.01.2023',
    url: 'https://moz.gov.ua/uk/decrees/nakaz-moz-ukraini-vid-25012023--147-pro-zatverdzhennja-standartiv-medichnoi-dopomogi-lejomioma-matki',
  },
  {
    text: 'Клінічна настанова «Лейоміома матки», 2022, Реєстр медико-технологічних документів ДЕЦ МОЗ (dec.gov.ua)',
    url: null,
  },
];
const SOURCES_MORE: { text: string; url: string | null }[] = [
  { text: "Mayo Clinic Family Health Book, П'яте видання, розділ 33 «Women's Health», підрозділ «Uterine fibroids»", url: null },
  {
    text: 'Mayo Clinic. Uterine fibroids: Diagnosis and treatment',
    url: 'https://www.mayoclinic.org/diseases-conditions/uterine-fibroids/diagnosis-treatment/drc-20354294',
  },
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

/* Часті запитання (розділ 9). */
type Part = string | { s: number };
const FAQ: { q: string; a: Part[] }[] = [
  {
    q: 'Чи може міома переродитися в рак?',
    a: [
      'Дуже рідко. Якщо на УЗД є ознаки, що викликають сумнів, лікар призначить МРТ і, за потреби, консультацію онколога ',
      { s: 1 },
      '.',
    ],
  },
  {
    q: 'Якого розміру міому оперують?',
    a: [
      'Рішення залежить не лише від розміру. Лікар враховує симптоми, кількість і розташування вузлів, ваш вік і плани на вагітність. Невеликий вузол у порожнині матки іноді видаляють раніше, ніж великий у стінці, який не турбує.',
    ],
  },
  {
    q: 'Чи можна завагітніти з міомою?',
    a: [
      'Так, багато жінок вагітніють з міомою. Але вузли можуть ускладнювати зачаття і виношування. Якщо ви плануєте вагітність, обговоріть з гінекологом, чи варто щось робити з вузлами до неї.',
    ],
  },
  {
    q: 'Чи зникне міома після менопаузи?',
    a: [
      'Зазвичай після менопаузи вузли зменшуються і перестають турбувати. Якщо вузол росте після менопаузи, зверніться до лікаря.',
    ],
  },
  {
    q: 'Чи повернеться міома після операції?',
    a: ["Після міомектомії нові вузли можуть з'явитися з часом. Після гістеректомії міома не повертається."],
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
const P0 = 'text-text-secondary leading-relaxed';

const ID = { symptoms: 'symptomy', treatment: 'likuvannia', faq: 'pytannia' };
const NAV = [
  { id: ID.symptoms, label: 'Симптоми' },
  { id: ID.treatment, label: 'Лікування' },
  { id: OFFERS_ANCHOR, label: 'Лікарі' },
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

export default async function MiomaHubPage() {
  const offers = await fetchMiomaOffers();
  const reviewer = REVIEWED_ISO ? offers.find((o) => o.doctorSlug === REVIEWER_SLUG) ?? null : null;

  const PAGE_ID = `${HUB_URL}#webpage`;
  const BREADCRUMB_ID = `${HUB_URL}#breadcrumb`;
  const FAQ_ID = `${HUB_URL}#faq`;
  // Лише методи з оферами (MD, розділ 10).
  const TREATMENTS = ['Гістероскопічна міомектомія', 'Лапароскопічна міомектомія', 'Гістеректомія'];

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
        name: 'Лейоміома матки',
        alternateName: ['Міома матки', 'Фіброміома матки'],
        code: { '@type': 'MedicalCode', codingSystem: 'ICD-10', codeValue: 'D25' },
        relevantSpecialty: 'https://schema.org/Gynecologic',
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
              medicalSpecialty: 'https://schema.org/Gynecologic',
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
        { '@type': 'ListItem', position: 2, name: 'Міома матки', item: HUB_URL },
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
              <span aria-current="page">Міома матки</span>
            </nav>
          }
          eyebrow="ГІНЕКОЛОГІЯ"
          h1Size="clamp(30px, 4.6vw, 52px)"
          h1={<>{H1_MAIN} <em className="italic font-semibold text-[var(--hero-decor-light)]">{H1_EM}</em></>}
          lead={
            <p>
              Міома – це доброякісний вузол із м&apos;язової тканини матки. Це не рак. Міома дуже поширена: до 50 років її
              знаходять у 70–80 % жінок <S n={1} />. Часто вона нічим не турбує і не потребує лікування. Почніть з огляду
              і УЗД у гінеколога. Лікар скаже, чи варто лише спостерігати, чи час обговорити лікування.
            </p>
          }
          cta={
            <ButtonLink href={`#${OFFERS_ANCHOR}`} variant="structural" size="lg">
              Обрати лікаря
            </ButtonLink>
          }
        />

        <InPageNav items={NAV} />

        {/* 2. Симптоми */}
        <Section bg={BG_WHITE} id={ID.symptoms}>
          <H2>Симптоми міоми матки</H2>
          <Lead>Невеликі вузли часто нічим не турбують. Зверніться до гінеколога, якщо помітили:</Lead>
          <CheckList
            items={[
              'рясні, тривалі або нерегулярні місячні;',
              'слабкість і втому через анемію після рясних місячних;',
              'болючі місячні;',
              'біль унизу живота або в попереку;',
              'біль під час статевого акту;',
              'проблеми із зачаттям або виношуванням вагітності.',
            ]}
          />
          <p className={P}>
            Великі вузли можуть тиснути на сечовий міхур і кишківник. Тоді частіше хочеться в туалет, бувають закрепи і
            здуття.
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
            <p className="text-text-secondary leading-relaxed mt-3">Зверніться до лікаря того ж дня, якщо:</p>
            <Ul items={["раптом з'явився сильний біль унизу живота;", 'кровотеча дуже сильна і не зменшується.']} />
            <p className="text-text-secondary leading-relaxed mt-3">
              Рідко вузол на ніжці перекручується, і в ньому порушується кровообіг. Це потребує швидкої допомоги.
            </p>
          </div>
        </Section>

        {/* 3. Види міоми */}
        <Section bg={BG_GRAY}>
          <H2>Види міоми: де розташований вузол</H2>
          <Lead>Лікар описує міому за тим, де розташований вузол. Від цього залежать симптоми і спосіб лікування.</Lead>
          <Ul
            items={[
              'субмукозна: вузол виступає в порожнину матки. Навіть невеликий може спричиняти рясні місячні і заважати вагітності;',
              'інтрамуральна: вузол росте в стінці матки;',
              'субсерозна: вузол росте назовні, з боку черевної порожнини. Він може бути на ніжці;',
              'змішана: вузол займає кілька шарів стінки.',
            ]}
          />
          <p className={P}>
            На УЗД лікарі використовують міжнародну класифікацію FIGO. У висновку тип вузла позначають цифрою від 0 до 8.
          </p>
        </Section>

        {/* 4. Діагностика */}
        <Section bg={BG_WHITE}>
          <H2>Як підтверджують міому</H2>
          <Lead>
            Міому часто знаходять під час звичайного огляду в гінеколога. Щоб уточнити розмір, кількість і розташування
            вузлів, лікар призначає обстеження:
          </Lead>
          <Ul
            items={[
              'УЗД органів малого таза: основний метод. Його роблять через піхву або через живіт;',
              'МРТ: якщо вузлів багато або картина на УЗД неясна;',
              'гістероскопію: лікар оглядає порожнину матки тонкою камерою, якщо вузол може виступати в порожнину;',
              'загальний аналіз крові: щоб перевірити, чи немає анемії.',
            ]}
          />
        </Section>

        {/* 5. Чи треба лікувати */}
        <Section bg={BG_GRAY}>
          <H2>Коли міому лише спостерігають</H2>
          <Lead>
            Якщо міома не дає симптомів, лікар зазвичай пропонує спостереження. Ви приходите на огляд і УЗД за графіком,
            який визначить лікар. Зазвичай вузли ростуть повільно. Після менопаузи вони найчастіше зменшуються і
            перестають турбувати.
          </Lead>
          <p className={P}>Лікування обговорюють, якщо:</p>
          <Ul
            items={[
              'є рясні місячні, анемія, біль або тиск на сусідні органи;',
              'ви плануєте вагітність, а вузол може їй заважати;',
              'вузол швидко росте.',
            ]}
          />
          <p className={P}>
            Спосіб лікування обирають разом з вами. Лікар враховує розмір, кількість і розташування вузлів, ваш вік і те,
            чи хочете ви зберегти можливість завагітніти.
          </p>
        </Section>

        {/* 6. Методи лікування */}
        <Section bg={BG_WHITE} wide id={ID.treatment}>
          <div className="max-w-3xl">
            <H2>Як лікують міому матки</H2>
          </div>
          <div className="mt-[var(--space-block)] grid gap-[var(--space-grid)] lg:grid-cols-2">
            <InfoCard title="Ліки">
              <p className={P0}>
                Ліки допомагають, коли головна проблема – рясні місячні або біль. Одні зменшують кровотечу, інші знімають
                біль. Гормональна спіраль і деякі гормональні таблетки роблять місячні менш рясними. Є ліки, які
                тимчасово зменшують вузли. Їх приймають обмежений час, часто як підготовку до операції <S n={1} />.
              </p>
            </InfoCard>
            <InfoCard title="Гістероскопічна міомектомія">
              <p className={P0}>
                Вузол, що виступає в порожнину матки, видаляють через шийку матки, без розрізів. Для таких вузлів це метод
                першого вибору, особливо якщо ви плануєте вагітність <S n={1} />.
              </p>
            </InfoCard>
            <InfoCard title="Лапароскопічна міомектомія">
              <p className={P0}>
                Вузли в стінці матки або назовні видаляють через кілька невеликих проколів на животі. Матку зберігають.
                Порівняно з відкритою операцією менша крововтрата, менше болю і швидше відновлення <S n={1} />.
              </p>
            </InfoCard>
            <InfoCard title="Відкрита міомектомія">
              <p className={P0}>Якщо вузлів багато, вони дуже великі або глибокі, хірург може видалити їх через розріз на животі.</p>
            </InfoCard>
            <InfoCard title="Емболізація маткових артерій і фокусований ультразвук">
              <p className={P0}>
                Під час емболізації лікар перекриває судини, що живлять вузли, і вони зменшуються. Фокусований ультразвук
                під контролем МРТ руйнує вузол без розрізів <S n={1} />.
              </p>
            </InfoCard>
            <InfoCard title="Гістеректомія">
              <p className={P0}>
                Це видалення матки. Її пропонують, якщо жінка не планує вагітність і не хоче зберігати матку, а також після
                менопаузи <S n={1} />. Це єдиний спосіб, після якого міома точно не повернеться. Після гістеректомії
                завагітніти неможливо. Яєчники часто можна зберегти, тоді менопауза не настає раніше.
              </p>
            </InfoCard>
          </div>
          <div className="max-w-3xl">
            <h3 className="text-[19px] font-bold text-ink leading-snug mt-[var(--space-block)]">Після міомектомії</h3>
            <p className={P}>
              Після будь-якої міомектомії з часом можуть з&apos;явитися нові вузли. Якщо ви плануєте вагітність, після
              лапароскопічної або відкритої міомектомії її радять планувати не раніше ніж через 6 місяців <S n={1} />.
            </p>
          </div>
        </Section>

        {/* 7. Де лікують + GEO-блоки */}
        <ZoneHeader
          id={OFFERS_ANCHOR}
          eyebrow="Лікарі"
          title="Де лікують міому матки"
          sub="Лікарі і клініки, які оперують міому. Оберіть своє місто і запишіться на консультацію."
        />
        <div className="bg-[var(--zone-program-bg)]">
          <div className="flow-root max-w-[1200px] mx-auto px-[var(--space-gutter)] pb-[var(--space-section)]">
            <OffersArea
              offers={offers}
              hub="mioma"
              cityOrder={CITY_ORDER}
              cityLabels={CITY_LABELS}
              emergencyNote={EMERGENCY_NOTE}
            />

            {/* 8. Як підготуватися до консультації – продовження зони лікарів */}
            <div className="max-w-3xl mt-[var(--space-block)] bg-[var(--teal-soft)] rounded-[var(--radius-lg)] p-[var(--space-card)]" role="note">
              <h2 className="text-[18px] font-bold text-ink leading-snug">Як підготуватися до консультації</h2>
              <p className="text-text-secondary leading-relaxed mt-2">
                Візьміть висновки УЗД і інших обстежень, якщо вони є, і список ліків, які приймаєте. Запишіть, що вас
                турбує і як довго. Запитайте лікаря:
              </p>
              <Ul
                items={[
                  'скільки вузлів, якого вони розміру і де розташовані;',
                  'чи можна лише спостерігати;',
                  'які є варіанти лікування без операції;',
                  'як лікування вплине на можливість завагітніти.',
                ]}
              />
              <p className="text-text-secondary leading-relaxed mt-3">
                Строки, підготовку і вартість операції лікар пояснить на консультації. Детальніше про кожну операцію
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

        {/* 9. Часті запитання */}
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

        {/* 10. Автор, рецензент, джерела */}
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
                Сторінка спирається на Стандарти медичної допомоги «Лейоміома матки», затверджені наказом МОЗ України від
                25.01.2023 №147. Їх розроблено на основі клінічної настанови «Лейоміома матки» (2022) і міжнародних
                настанов.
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
      <StickyMobileCta browseOnly revealAfterId="hero" zoneId={OFFERS_ANCHOR} labels={{ browse: 'Обрати лікаря' }} />
    </>
  );
}
