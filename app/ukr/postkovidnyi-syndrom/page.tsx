import type { Metadata } from 'next';
import Image from 'next/image';
import Link from 'next/link';
import Header from '@/components/frame/Header';
import Hero from '@/components/frame/Hero';
import { ButtonLink } from '@/components/frame/Button';
import Accordion from '@/components/frame/Accordion';
import ZoneHeader from '@/components/frame/ZoneHeader';
import { Lead, CheckList } from '@/components/frame/TextBlocks';
import InPageNav from '@/components/shared/InPageNav';
import StickyMobileCta from '@/components/program-page/StickyMobileCta';
import SiteFooter from '@/components/frame/SiteFooter';

// Хаб діагнозу (SEO-INTENT-MAP v4.9 §3.5): постковідний стан, МКХ-10 U09.9.
// ЗАКРИТЕ ПРЕВ'Ю для показу лікарям (рішення Ігоря 11.12): noindex, nofollow; адреси НЕМАЄ в approved-routes.json і sitemap.
// На продакшні сторінка не існує (middleware віддає Tilda); перегляд – прев'ю Vercel з ?drafts=1.
// Контент: aggregator/hub-postkovidnyi-stan.md v0.1 (крок 1, KB оркестратора) дослівно. Крок 2 – Контент, рецензія лікарів.
// v0.1.1: блок «Що кажуть джерела» (MD §5а).
// Кейси пацієнтів – ГІПОТЕТИЧНІ, лише приклад формату для лікарів; на кожній картці видима позначка. На прод не йдуть.
// Картки лікарів – дані з content/doctors/volianskyi-andrii.md і pinskyi-leonid.md (ціни 12.2026). Заявка – на сторінці лікаря.

const HUB_URL = 'https://check-up.in.ua/ukr/postkovidnyi-syndrom';
const DOCTORS_ANCHOR = 'likari';

const BORDER = '1px solid var(--section-border)';
const BG_GRAY = 'var(--bg-muted)';
const BG_WHITE = '#ffffff';
const UPDATED_LABEL = '11.12.2026';

const TITLE = 'Постковідний синдром: симптоми, обстеження, лікування';
const H1_MAIN = 'Постковідний стан';
const H1_EM = '(постковідний синдром)';
const H1 = `${H1_MAIN} ${H1_EM}`;
const DESCRIPTION =
  'Втома, задишка, «туман у голові» після COVID-19. Коли говорять про постковідний стан, як іде обстеження і лікування, з чого складається бюджет.';

export const metadata: Metadata = {
  title: { absolute: TITLE },
  description: DESCRIPTION,
  robots: { index: false, follow: false, googleBot: { index: false, follow: false } },
  alternates: { canonical: HUB_URL },
};

/* Джерела. Номер n = маркер [n] у тексті. */
const SOURCES: { text: string; url: string | null }[] = [
  {
    text: 'World Health Organization. Post COVID-19 condition (long COVID). Fact sheet, 26.02.2025',
    url: 'https://www.who.int/news-room/fact-sheets/detail/post-covid-19-condition-%28long-covid%29',
  },
  {
    text: 'National Institute for Health and Care Excellence. COVID-19 rapid guideline: managing the long-term effects of COVID-19 (NG188), розділ 3 «Investigations and referral»',
    url: 'https://www.nice.org.uk/guidance/ng188/chapter/investigations-and-referral',
  },
];
const SOURCES_MORE: { text: string; url: string | null }[] = [
  {
    text: 'Наказ МОЗ України від 20.04.2021 №771 «Про затвердження Протоколу надання реабілітаційної допомоги пацієнтам з коронавірусною хворобою (COVID-19) та реконвалесцентам»',
    url: 'https://moz.gov.ua/uk/decrees/nakaz-moz-ukraini-vid-20042021--771-pro-zatverdzhennja-protokolu-nadannja-reabilitacijnoi-dopomogi-pacientam-z-koronavirusnoju-hvoroboju--covid-19-ta-rekonvalescentam',
  },
];

type Doctor = {
  slug: string;
  name: string;
  specialty: string;
  formats: string;
  price: string;
  photo: { src: string; width: number; height: number };
};

// Порядок – за прізвищем.
const DOCTORS: Doctor[] = [
  {
    slug: 'volianskyi-andrii',
    name: 'Волянський Андрій Юрійович',
    specialty: 'Клінічний і дитячий імунолог, доктор медичних наук',
    formats: 'Харків · Київ · онлайн',
    price: 'від 1 500 грн',
    photo: { src: '/assets/doctors/pages/volianskyi-andrii-imunolog-v1-1x1-526.webp', width: 526, height: 526 },
  },
  {
    slug: 'pinskyi-leonid',
    name: 'Пінський Леонід Леонідович',
    specialty: 'Гепатолог, інфекціоніст, імунолог, доктор медичних наук',
    formats: 'Київ · онлайн',
    price: '2 100 грн',
    photo: { src: '/assets/doctors/pages/pinskyi-leonid.webp', width: 400, height: 400 },
  },
];

const V = 'Волянський А. Ю.';
const P_ = 'Пінський Л. Л.';
const SITUATIONS: { text: string; doctors: { label: string; slug: string }[] }[] = [
  {
    text: 'Сили не відновлюються місяцями після COVID-19 або мононуклеозу.',
    doctors: [
      { label: V, slug: 'volianskyi-andrii' },
      { label: P_, slug: 'pinskyi-leonid' },
    ],
  },
  { text: 'Після хвороби почастішали застуди та інші інфекції.', doctors: [{ label: V, slug: 'volianskyi-andrii' }] },
  { text: 'Тримається невисока температура, герпес повертається частіше.', doctors: [{ label: V, slug: 'volianskyi-andrii' }] },
  {
    text: 'Після COVID-19 змінились печінкові проби або загострилась хвороба печінки.',
    doctors: [{ label: P_, slug: 'pinskyi-leonid' }],
  },
  { text: 'Постковідний стан на тлі діабету чи іншої хронічної хвороби.', doctors: [{ label: P_, slug: 'pinskyi-leonid' }] },
];

const CASES: { title: string; rows: [string, string][] }[] = [
  {
    title: 'Кейс А',
    rows: [
      ['З чим звернулася', 'Жінка, 30–40 років. Через 4 місяці після COVID-19 – втома, після роботи немає сил. Аналізи в сімейного лікаря в нормі.'],
      ['Що зробили', 'Онлайн-консультація, розбір аналізів, поглиблене обстеження.'],
      ['Що отримала', 'Пояснення можливих причин і план на 3 місяці.'],
      ['Скільки зайняло', '2 консультації за 6 тижнів.'],
      ['Бюджет', 'Консультації + аналізи за призначенням.'],
    ],
  },
  {
    title: 'Кейс Б',
    rows: [
      ['З чим звернувся', 'Чоловік, 40–50 років. Після COVID-19 – 5 застуд за пів року, частіше загострюється герпес.'],
      ['Що зробили', 'Очна консультація, імунологічне обстеження, ПЛР на герпесвіруси.'],
      ['Що отримав', 'План лікування і дату контролю через 2 місяці.'],
      ['Скільки зайняло', '2 візити.'],
      ['Бюджет', 'Консультації + аналізи за призначенням.'],
    ],
  },
  {
    title: 'Кейс В',
    rows: [
      ['З чим звернувся', 'Чоловік, 50–60 років, діабет 2 типу. Після COVID-19 змінились печінкові проби.'],
      ['Що зробили', 'Очна консультація, обстеження печінки, узгодження плану з ендокринологом.'],
      ['Що отримав', 'План і графік контролю.'],
      ['Скільки зайняло', 'Консультація і повторний візит.'],
      ['Бюджет', 'Консультації + аналізи за призначенням.'],
    ],
  },
];


// Блок «Що кажуть джерела» (рішення Ігоря 11.12: пробуємо на цьому хабі, потім – канон UX). Текст – MD §5а.
const COMPARE: { q: string; status: string; rows: [string, string][]; diff?: string }[] = [
  {
    q: 'Коли говорять про постковідний стан і коли звертатися',
    status: 'Збігаються',
    rows: [
      ['ВООЗ (2025)', 'Симптоми з’являються протягом 3 місяців після COVID-19 і тривають щонайменше 2 місяці.'],
      ['NICE (2020)', 'Обстеження – від 4 тижнів після гострої хвороби; багато хто одужує сам між 4-м і 12-м тижнем.'],
      ['МОЗ України', 'Протоколу з постковідного стану ми не знайшли; є наказ №771 (2021) про реабілітацію після COVID-19.'],
      ['Mayo Clinic (книга 2018 року)', 'Про COVID-19 у книзі немає; втому, яка не минає, радять не ігнорувати і сказати лікарю.'],
    ],
  },
  {
    q: 'Які аналізи потрібні',
    status: 'Розходяться',
    rows: [
      ['NICE (2020)', 'Базові аналізи за симптомами – загальний аналіз крові, печінка, нирки, СРБ, феритин, BNP, HbA1c, щитоподібна залоза.'],
      ['ВООЗ (2025)', 'Конкретних аналізів довідка не називає.'],
      ['Mayo Clinic (2018)', 'Переліку немає; при втомі – перевірити, чи немає причини, що лікується, наприклад анемії.'],
      ['Лікарі платформи', 'Якщо базові аналізи нічого не пояснили – поглиблене обстеження імунітету і герпесвірусів.'],
    ],
    diff: 'Лікарі платформи йдуть далі, ніж міжнародні настанови. Запитайте лікаря, що саме дасть кожен аналіз.',
  },
  {
    q: 'Чи є ліки від постковідного стану',
    status: 'Збігаються',
    rows: [
      ['ВООЗ (2025)', 'Специфічних ліків немає; ліки для полегшення симптомів і реабілітація.'],
      ['NICE (2020)', 'Специфічних ліків не називає; радить самодопомогу і реалістичні цілі.'],
      ['Mayo Clinic (2018)', 'Немає в книзі.'],
      ['Лікарі платформи', 'План під симптоми, лікування інфекцій чи інших станів, якщо їх знайшли.'],
    ],
  },
  {
    q: 'Як повертатися до навантаження',
    status: 'Частково розходяться',
    rows: [
      ['ВООЗ (2025)', 'Відпочинок, сон, розподіл сил протягом дня, реабілітація.'],
      ['Mayo Clinic (2018, про відновлення після лікування раку)', 'Починати повільно і поступово збільшувати, не перевантажуватись.'],
    ],
    diff: 'Порада Mayo – про інший стан. Після COVID-19 навантаження дозують за самопочуттям; план складає лікар.',
  },
];

function S({ n }: { n: number }) {
  return (
    <a href={`#source-${n}`} data-source-ref className="text-link hover:underline whitespace-nowrap">
      [{n}]
    </a>
  );
}

const OPEN_SOURCES_SCRIPT = `(function(){if(window.__hubSourcesRef)return;window.__hubSourcesRef=true;document.addEventListener('click',function(e){var a=e.target&&e.target.closest&&e.target.closest('a[data-source-ref]');if(!a)return;var t=document.querySelector(a.getAttribute('href'));var d=t&&t.closest('details');if(d)d.open=true;});})();`;

function H2({ children }: { children: React.ReactNode }) {
  return (
    <h2 className="font-bold text-ink [text-wrap:balance]" style={{ fontSize: 'clamp(24px, 3vw, 32px)', lineHeight: 1.2 }}>
      {children}
    </h2>
  );
}

function H3({ children }: { children: React.ReactNode }) {
  return <h3 className="text-[19px] font-bold text-ink leading-snug mt-[var(--space-block)]">{children}</h3>;
}

function Section({ bg, id, children }: { bg: string; id?: string; children: React.ReactNode }) {
  return (
    <section id={id} className="scroll-mt-16" style={{ backgroundColor: bg, borderTop: BORDER }}>
      <div className="max-w-[1200px] mx-auto px-[var(--space-gutter)] py-[var(--space-section)]">
        <div className="max-w-3xl">{children}</div>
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

const ID = { symptoms: 'symptomy', situations: 'z-chym-zvertaiutsia', exam: 'obstezhennia', treatment: 'likuvannia', sources: 'dzherela', budget: 'biudzhet' };
const NAV = [
  { id: ID.symptoms, label: 'Симптоми' },
  { id: ID.exam, label: 'Обстеження' },
  { id: ID.treatment, label: 'Лікування' },
  { id: ID.sources, label: 'Джерела' },
  { id: DOCTORS_ANCHOR, label: 'Лікарі' },
  { id: ID.budget, label: 'Бюджет' },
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

function DoctorCard({ d }: { d: Doctor }) {
  return (
    <article className="bg-white border border-section-border rounded-[var(--radius-lg)] p-[var(--space-card)] flex gap-4 items-start">
      <Image
        src={d.photo.src}
        width={d.photo.width}
        height={d.photo.height}
        alt={d.name}
        className="w-20 h-20 sm:w-24 sm:h-24 rounded-full object-cover object-top shrink-0"
      />
      <div className="min-w-0">
        <h3 className="text-[18px] font-bold text-ink leading-snug">{d.name}</h3>
        <p className="text-[15px] text-text-secondary leading-relaxed mt-1">{d.specialty}</p>
        <p className="text-[15px] text-ink mt-2">{d.formats}</p>
        <p className="text-[15px] text-ink mt-1">
          Консультація – {d.price} <span className="text-text-secondary">· ціни на 12.2026</span>
        </p>
        <div className="mt-4">
          <ButtonLink href={`/ukr/doctors/${d.slug}`} variant="secondary" size="md">
            Сторінка лікаря
          </ButtonLink>
        </div>
      </div>
    </article>
  );
}

export default function PostcovidHubPage() {
  const PAGE_ID = `${HUB_URL}#webpage`;
  const jsonLd = {
    '@context': 'https://schema.org',
    '@type': 'MedicalWebPage',
    '@id': PAGE_ID,
    name: H1,
    url: HUB_URL,
    author: { '@type': 'Person', name: 'Ігор Растрепін', jobTitle: 'засновник check-up.in.ua' },
    publisher: { '@type': 'Organization', '@id': 'https://check-up.in.ua/#organization', name: 'check-up.in.ua', url: 'https://check-up.in.ua' },
    mainEntity: {
      '@type': 'MedicalCondition',
      name: 'Постковідний стан',
      alternateName: ['Постковідний синдром', 'Long COVID'],
      code: { '@type': 'MedicalCode', codingSystem: 'ICD-10', codeValue: 'U09.9' },
      relevantSpecialty: 'https://schema.org/Infectious',
    },
  };

  return (
    <>
      <Header city={null} tone="light" />
      <main className="text-ink">
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
        <script dangerouslySetInnerHTML={{ __html: OPEN_SOURCES_SCRIPT }} />

        {/* Позначка закритого прев'ю */}
        <div className="bg-[var(--teal-soft)] text-ink text-[14px] text-center px-4 py-2" role="note">
          Закрите прев&apos;ю для лікарів. Сторінка не індексується. Кейси пацієнтів – приклади формату.
        </div>

        {/* 1. Hero */}
        <Hero
          tone="light"
          breadcrumbs={
            <nav aria-label="Breadcrumb">
              <Link href="/" className="hover:underline">
                check-up.in.ua
              </Link>
              <span className="mx-1.5">/</span>
              <span aria-current="page">Постковідний стан</span>
            </nav>
          }
          eyebrow="ІМУНОЛОГІЯ · ПІСЛЯ COVID-19"
          h1Size="clamp(30px, 4.6vw, 52px)"
          h1={
            <>
              {H1_MAIN} <em className="italic font-semibold text-[var(--hero-decor-light)]">{H1_EM}</em>
            </>
          }
          lead={
            <p>
              Постковідний стан – це симптоми, які з&apos;являються протягом 3 місяців після COVID-19 і тривають
              щонайменше 2 місяці <S n={1} />. Найчастіше – втома, задишка, труднощі з концентрацією. Специфічних ліків
              немає, але симптоми можна полегшити. Почніть з сімейного лікаря, а якщо причину не знайдено – зверніться до
              імунолога.
            </p>
          }
          cta={
            <ButtonLink href={`#${DOCTORS_ANCHOR}`} variant="structural" size="lg">
              Обрати лікаря
            </ButtonLink>
          }
        />

        <InPageNav items={NAV} />

        {/* 2. Симптоми */}
        <Section bg={BG_WHITE} id={ID.symptoms}>
          <H2>Симптоми постковідного стану</H2>
          <Lead>
            Описано понад 200 симптомів <S n={1} />. Найчастіше люди звертаються, коли:
          </Lead>
          <CheckList
            items={[
              'втома не минає навіть після відпочинку;',
              'болять м’язи або суглоби;',
              'задишка під час звичного навантаження;',
              'важко зосередитися, погіршилась пам’ять;',
              'порушився сон, з’явились тривога або пригнічений настрій;',
              'змінився смак або нюх.',
            ]}
          />
          <div className="mt-[var(--space-block)] bg-[var(--danger-bg)] border-[1.5px] border-[var(--danger)] rounded-[var(--radius-lg)] p-[var(--space-card)]">
            <h3 className="flex items-center gap-2.5 text-[18px] font-bold text-[var(--danger-text)] leading-snug">
              <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" className="shrink-0 text-[var(--danger)]">
                <path d="M12 3l9.5 17h-19z" />
                <path d="M12 10v4.5M12 17.5h.01" />
              </svg>
              Коли звернутися терміново
            </h3>
            <p className="text-text-secondary leading-relaxed mt-3">Викличте швидку допомогу, якщо:</p>
            <Ul
              items={[
                'біль або тиск у грудях;',
                'задишка в спокої;',
                'раптова слабкість у руці чи нозі, порушення мови.',
              ]}
            />
          </div>
        </Section>

        {/* 3. З чим звертаються до імунолога */}
        <Section bg={BG_GRAY} id={ID.situations}>
          <H2>З чим звертаються до імунолога</H2>
          <Lead>Ситуації, з якими приходять на консультацію. Під кожною – лікар, у якого це є серед напрямків.</Lead>
          <ol className="mt-[var(--space-block)] space-y-4">
            {SITUATIONS.map((s, i) => (
              <li key={s.text} className="bg-white border border-section-border rounded-[var(--radius-lg)] p-[var(--space-card)]">
                <p className="text-ink leading-relaxed">
                  <span className="font-bold mr-2">{i + 1}.</span>
                  {s.text}
                </p>
                <p className="text-[15px] text-text-secondary mt-2">
                  {s.doctors.map((d, j) => (
                    <span key={d.slug}>
                      {j > 0 ? ' · ' : ''}
                      <Link href={`/ukr/doctors/${d.slug}`} className="text-link underline hover:no-underline">
                        {d.label}
                      </Link>
                    </span>
                  ))}
                </p>
              </li>
            ))}
          </ol>
        </Section>

        {/* 4. Як іде обстеження */}
        <Section bg={BG_WHITE} id={ID.exam}>
          <H2>Як іде обстеження</H2>
          <Lead>
            Обстеження починають не раніше ніж через 4 тижні після гострої хвороби. Багато хто одужує сам між 4-м і 12-м
            тижнем <S n={2} />.
          </Lead>
          <H3>Базові аналізи</H3>
          <p className={P}>
            Лікар обирає аналізи за скаргами. Перелік може включати <S n={2} />:
          </p>
          <Ul
            items={[
              'загальний аналіз крові;',
              'аналізи на функцію нирок і печінки;',
              'С-реактивний білок і феритин;',
              'BNP – показник навантаження на серце;',
              'глікований гемоглобін (HbA1c);',
              'гормони щитоподібної залози.',
            ]}
          />
          <p className={P}>
            Ці аналізи роблять у будь-якій лабораторії. Частину можна зробити безоплатно за направленням сімейного лікаря.
          </p>
          <p className={P}>
            Також лікар може перевірити, як змінюються пульс і тиск, коли ви встаєте, і як ви переносите навантаження{' '}
            <S n={2} />.
          </p>
          <div className="mt-[var(--space-block)] bg-[var(--teal-soft)] rounded-[var(--radius-lg)] p-[var(--space-card)]" role="note">
            <p className="text-[13px] font-semibold uppercase tracking-wide text-link">Підхід лікаря</p>
            <p className="text-text-secondary leading-relaxed mt-2">
              Якщо базові аналізи не пояснюють симптомів, імунолог може призначити поглиблене обстеження: оцінку імунного
              статусу, пошук активних герпесвірусних інфекцій, оцінку інтерферонового статусу. Ці дослідження не входять
              до міжнародних настанов з постковідного стану <S n={2} />. Рішення про них лікар ухвалює індивідуально.
            </p>
          </div>
        </Section>

        {/* 5. Як іде лікування */}
        <Section bg={BG_GRAY} id={ID.treatment}>
          <H2>Як іде лікування</H2>
          <Lead>
            Специфічного лікування постковідного стану немає. Лікар складає план під ваші симптоми <S n={1} />.
          </Lead>
          <Ul
            items={[
              'ліки для полегшення симптомів;',
              'лікування інфекцій або інших станів, якщо їх знайшли під час обстеження;',
              <>
                реабілітація: дозоване навантаження, дихальні вправи, відновлення сну <S n={1} />;
              </>,
              'повторна консультація, щоб оцінити, як працює план.',
            ]}
          />
          <p className={P}>Тривалість залежить від симптомів. Лікар пояснить план на консультації.</p>
        </Section>

        {/* 5а. Що кажуть джерела */}
        <Section bg={BG_WHITE} id={ID.sources}>
          <H2>Що кажуть джерела</H2>
          <Lead>Джерела відповідають на ті самі питання по-різному. Порівняйте і обговоріть з лікарем.</Lead>
          <div className="mt-[var(--space-block)] [&>.acc:last-child]:border-b [&>.acc:last-child]:border-section-border">
            {COMPARE.map((c) => (
              <Accordion key={c.q} as="h3" summary={`${c.q} · ${c.status}`}>
                <dl className="space-y-3">
                  {c.rows.map(([k, v]) => (
                    <div key={k}>
                      <dt className="text-[14px] font-semibold text-ink">{k}</dt>
                      <dd className="text-[15px] text-text-secondary leading-relaxed">{v}</dd>
                    </div>
                  ))}
                </dl>
                {c.diff && (
                  <p className="text-[15px] text-ink leading-relaxed mt-4">
                    <span className="font-semibold">У чому різниця:</span> {c.diff}
                  </p>
                )}
              </Accordion>
            ))}
          </div>
        </Section>

        {/* 6. Лікарі */}
        <ZoneHeader
          id={DOCTORS_ANCHOR}
          eyebrow="Лікарі"
          title="Імунологи, які консультують при постковідному стані"
          sub="Очно і онлайн. Дату узгоджує асистент лікаря після заявки."
        />
        <div className="bg-[var(--zone-program-bg)]">
          <div className="max-w-[1200px] mx-auto px-[var(--space-gutter)] pb-[var(--space-section)]">
            <div className="grid gap-4 md:grid-cols-2 max-w-4xl">
              {DOCTORS.map((d) => (
                <DoctorCard key={d.slug} d={d} />
              ))}
            </div>

            {/* 7. Кейси пацієнтів – гіпотетичні */}
            <div className="mt-[var(--space-section)] max-w-4xl">
              <h2 className="font-bold text-ink text-[22px] lg:text-[26px] leading-snug">Кейси пацієнтів</h2>
              <p className="text-text-secondary leading-relaxed mt-2">
                Так виглядатимуть кейси, коли лікарі поділяться своїм досвідом. Нижче – приклади формату.
              </p>
              <div className="grid gap-4 md:grid-cols-3 mt-[var(--space-block)]">
                {CASES.map((c) => (
                  <article key={c.title} className="bg-white border border-dashed border-section-border rounded-[var(--radius-lg)] p-[var(--space-card)]">
                    <p className="text-[12px] font-semibold uppercase tracking-wide text-text-secondary">
                      Приклад формату, не реальний пацієнт
                    </p>
                    <h3 className="text-[17px] font-bold text-ink mt-2">{c.title}</h3>
                    <dl className="mt-3 space-y-3">
                      {c.rows.map(([k, v]) => (
                        <div key={k}>
                          <dt className="text-[13px] font-semibold text-ink">{k}</dt>
                          <dd className="text-[15px] text-text-secondary leading-relaxed">{v}</dd>
                        </div>
                      ))}
                    </dl>
                  </article>
                ))}
              </div>
            </div>
          </div>
        </div>

        {/* 8. Бюджет */}
        <Section bg={BG_WHITE} id={ID.budget}>
          <H2>З чого складається бюджет</H2>
          <Ul
            items={[
              'Консультація імунолога: 1 500–2 500 грн (ціни лікарів на 12.2026).',
              'Базові аналізи: у будь-якій лабораторії; частина – безоплатно за направленням сімейного лікаря.',
              <>
                Поглиблені аналізи – лише за призначенням. Приклад (
                <a href="https://www.synevo.ua/en/tests/2182" target="_blank" rel="noopener" className="text-link underline hover:no-underline">
                  Synevo
                </a>
                , Київ, 12.2026): комплексне імунологічне дослідження – 2 880 грн; ПЛР крові на віруси Епштейна-Барр,
                цитомегаловірус і герпес 6 типу – 3 290 грн.
              </>,
              'Повторна консультація – ціну уточнює асистент лікаря.',
              'Ліки і реабілітація – залежать від плану, лікар пояснить на консультації.',
            ]}
          />
          <div className="mt-[var(--space-block)] bg-[var(--teal-soft)] rounded-[var(--radius-lg)] p-[var(--space-card)]" role="note">
            <h3 className="text-[18px] font-bold text-ink leading-snug">Як підготуватися до консультації</h3>
            <p className="text-text-secondary leading-relaxed mt-2">
              Візьміть результати аналізів за останні 3 місяці, висновки лікарів і список ліків. Запишіть, коли почались
              симптоми, що їх посилює і як змінюються сили протягом дня. Запитайте лікаря:
            </p>
            <Ul
              items={['чи потрібні ще аналізи і які саме;', 'чого очікувати в найближчі тижні;', 'коли повторна консультація.']}
            />
          </div>
          <p className={P}>
            Якщо основні скарги – серце, дихання, пам&apos;ять чи сон, сімейний лікар може направити до кардіолога,
            пульмонолога або невролога. Таких лікарів на платформі поки немає.
          </p>
        </Section>

        {/* 9. Автор, джерела */}
        <section style={{ backgroundColor: BG_GRAY, borderTop: BORDER }}>
          <div className="max-w-[1200px] mx-auto px-[var(--space-gutter)] py-[var(--space-section)]">
            <div className="max-w-3xl text-text-secondary leading-relaxed space-y-3">
              <p className="text-[15px]">
                <span className="font-semibold text-ink">Автор:</span> Ігор Растрепін, засновник check-up.in.ua
              </p>
              <p className="text-[13px] text-text-secondary">Оновлено: {UPDATED_LABEL}</p>
              <p className="text-sm text-text-secondary">
                check-up.in.ua є медичним маркетплейсом. Ми отримуємо комісію від клінік і лікарів-партнерів. Це не впливає
                на медичний зміст сторінки.
              </p>
              <p className="text-sm text-text-secondary">
                Сторінка є інформаційним матеріалом і не замінює консультацію лікаря.
              </p>
              <Accordion summary="Джерела" size="sm" className="mt-3">
                <div className="text-sm text-text-secondary leading-relaxed space-y-3">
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
      <StickyMobileCta browseOnly revealAfterId="hero" zoneId={DOCTORS_ANCHOR} labels={{ browse: 'Обрати лікаря' }} />
    </>
  );
}
