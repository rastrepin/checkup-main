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
// Опубліковано 12.12.2026 (Ігор: «злити на прод, прибрати noindex»): адреса в approved-routes.json і sitemap-next.
// 301 старих сторінок Tilda /covid-19/post-covid/* – lib/seo/redirects-wave1.json (class tilda-thematic-hub).
// Контент: aggregator/hub-postkovidnyi-stan.md v0.1 (крок 1, KB оркестратора) дослівно. Крок 2 – Контент, рецензія лікарів.
// v0.1.1: блок «Що кажуть джерела» (MD §5а). v0.1.4: правки Контенту 12.12 + звірка NICE NG188.
// Кейси пацієнтів прибрано (Ігор 11.12: «поки прибери»).
// Картки лікарів – дані з content/doctors/volianskyi-andrii.md і pinskyi-leonid.md (ціни 12.2026). Заявка – на сторінці лікаря.

const HUB_URL = 'https://check-up.in.ua/ukr/postkovidnyi-syndrom';
const DOCTORS_ANCHOR = 'likari';

const BORDER = '1px solid var(--section-border)';
const BG_GRAY = 'var(--bg-muted)';
const BG_WHITE = '#ffffff';
const UPDATED_LABEL = '11.12.2026';

const TITLE = 'Постковідний синдром: симптоми, обстеження, відновлення';
const H1_MAIN = 'Постковідний стан';
const H1_EM = '(постковідний синдром)';
const H1 = `${H1_MAIN} ${H1_EM}`;
const DESCRIPTION =
  'Втома, задишка, «туман у голові» після COVID-19. Що таке постковідний стан (long COVID), як іде обстеження, відновлення і лікування, з чого складається бюджет.';

export const metadata: Metadata = {
  title: { absolute: TITLE },
  description: DESCRIPTION,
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



// Блок «Що кажуть джерела» (рішення Ігоря 11.12: пробуємо на цьому хабі, потім – канон UX). Текст – MD §5а.
// Правило Ігоря 11.12: джерело показуємо лише там, де воно має корисну позицію; «немає в джерелі» не пишемо.
const COMPARE: { q: string; status: string; rows: [string, string][]; diff?: string }[] = [
  {
    q: 'Коли говорять про постковідний стан і коли звертатися',
    status: 'Збігаються',
    rows: [
      ['ВООЗ (2025)', 'Симптоми з’являються протягом 3 місяців після COVID-19 і тривають щонайменше 2 місяці.'],
      ['NICE (2020)', 'Обстеження – від 4 тижнів після гострої хвороби; багато хто одужує сам між 4-м і 12-м тижнем.'],
    ],
  },
  {
    q: 'Які аналізи потрібні',
    status: 'Розходяться',
    rows: [
      ['NICE (2020)', 'Базові аналізи за симптомами – загальний аналіз крові, печінка, нирки, СРБ, феритин, BNP, HbA1c, щитоподібна залоза.'],
      ['Лікарі платформи', 'Якщо базові аналізи нічого не пояснили – поглиблене обстеження імунітету і герпесвірусів.'],
    ],
    diff: 'Лікарі платформи призначають аналізи, яких немає в міжнародних настановах. Запитайте лікаря, що саме дасть кожен аналіз.',
  },
  {
    q: 'Чи є ліки від постковідного стану',
    status: 'Збігаються',
    rows: [
      ['ВООЗ (2025)', 'Специфічних ліків немає; ліки для полегшення симптомів і реабілітація.'],
      ['NICE (2020)', 'Специфічних ліків не називає; радить самодопомогу і реалістичні цілі.'],
      ['Лікарі платформи', 'План під симптоми, лікування інфекцій чи інших станів, якщо їх знайшли.'],
    ],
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

const ID = { symptoms: 'symptomy', situations: 'z-chym-zvertaiutsia', exam: 'obstezhennia', treatment: 'likuvannia', doctor: 'yakyi-likar', sources: 'dzherela', budget: 'biudzhet' };
const NAV = [
  { id: ID.symptoms, label: 'Симптоми' },
  { id: ID.exam, label: 'Обстеження' },
  { id: ID.treatment, label: 'Відновлення' },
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
              щонайменше 2 місяці <S n={1} />. Його ще називають long COVID або наслідками COVID-19. Найчастіше – втома, задишка, труднощі з
              концентрацією <S n={1} />. Специфічних ліків немає, але симптоми можна полегшити <S n={1} />. Почніть із
              сімейного лікаря. Якщо він не знайшов причини, зверніться до імунолога.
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
          <H2>Симптоми після ковіду</H2>
          <Lead>
            Описано понад 200 симптомів <S n={1} />. Найчастіше буває так <S n={1} />:
          </Lead>
          <CheckList
            items={[
              'втома не минає навіть після відпочинку;',
              'болять м’язи або суглоби;',
              'з’являється задишка під час звичного навантаження;',
              'важко зосередитися («туман у голові»), погіршилась пам’ять;',
              'порушився сон, з’явились тривога або пригнічений настрій;',
              'змінився смак або нюх.',
            ]}
          />
          <H3>Задишка після ковіду: коли перевіритися</H3>
          <p className={P}>
            Якщо задишка під час звичного навантаження не минає за 4 тижні після хвороби, зверніться до сімейного лікаря.
            Лікар виміряє сатурацію (рівень кисню в крові) у спокої та після простого навантаження <S n={2} />. Якщо
            задишка чи кашель не минають, лікар може призначити рентген грудної клітки не пізніше ніж через 12 тижнів
            після хвороби <S n={2} />.
          </p>
          <div className="mt-[var(--space-block)] bg-[var(--danger-bg)] border-[1.5px] border-[var(--danger)] rounded-[var(--radius-lg)] p-[var(--space-card)]">
            <h3 className="flex items-center gap-2.5 text-[18px] font-bold text-[var(--danger-text)] leading-snug">
              <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" className="shrink-0 text-[var(--danger)]">
                <path d="M12 3l9.5 17h-19z" />
                <path d="M12 10v4.5M12 17.5h.01" />
              </svg>
              Викличте швидку допомогу, якщо:
            </h3>
            <Ul
              items={[
                'біль або тиск у грудях;',
                'задишка в спокої;',
                'раптова слабкість у руці чи нозі, порушення мови.',
              ]}
            />
          </div>
        </Section>

        {/* 2а. Який лікар допомагає */}
        <Section bg={BG_GRAY} id={ID.doctor}>
          <H2>Який лікар допомагає</H2>
          <Ul
            items={[
              <>
                сімейний лікар або терапевт – першим: виключає інші причини і призначає базові аналізи <S n={2} />;
              </>,
              'імунолог – якщо симптоми тримаються, а причину не знайдено, або після хвороби почастішали інфекції;',
              'кардіолог, пульмонолог чи невролог – за направленням сімейного лікаря, якщо переважають скарги на серце, дихання, пам’ять чи сон.',
            ]}
          />
        </Section>

        {/* 3. З чим звертаються до імунолога */}
        <Section bg={BG_WHITE} id={ID.situations}>
          <H2>З чим звертаються до імунолога</H2>
          <Lead>
            До імунолога зазвичай приходять, коли сімейний лікар не знайшов причини симптомів або вони повертаються.
            Ось типові ситуації і лікарі, які з ними працюють.
          </Lead>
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
        <Section bg={BG_GRAY} id={ID.exam}>
          <H2>Як іде обстеження</H2>
          <Lead>
            Обстеження починають, якщо симптоми тримаються 4 тижні й довше <S n={2} />. Багато хто одужує сам між 4-м і
            12-м тижнем <S n={2} />.
          </Lead>
          <H3>Базові аналізи</H3>
          <p className={P}>
            Лікар обирає аналізи за скаргами. Перелік може включати <S n={2} />:
          </p>
          <Ul
            items={[
              'загальний аналіз крові;',
              'аналізи на функцію нирок і печінки;',
              'С-реактивний білок – показник запалення;',
              'феритин – запаси заліза в організмі;',
              'BNP – показник навантаження на серце;',
              'глікований гемоглобін (HbA1c) – середній рівень цукру за 3 місяці;',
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
              до міжнародних настанов з постковідного стану <S n={2} />. Чи потрібні вони саме вам, лікар вирішує після консультації і розбору ваших аналізів.
            </p>
          </div>
        </Section>

        {/* 5. Як іде лікування */}
        <Section bg={BG_WHITE} id={ID.treatment}>
          <H2>Відновлення і реабілітація після ковіду</H2>
          <Lead>
            Більшість людей відновлюються поступово <S n={1} />. Специфічного лікування постковідного стану немає: лікар
            складає план під ваші симптоми <S n={1} />.
          </Lead>
          <p className={P}>План може включати:</p>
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
          <p className={P}>Тривалість залежить від симптомів.</p>
        </Section>

        {/* 5а. Що кажуть джерела */}
        <Section bg={BG_GRAY} id={ID.sources}>
          <H2>Що кажуть джерела</H2>
          <Lead>
            Що кажуть ВООЗ, NICE (Національний інститут охорони здоров’я і якості медичної допомоги Великої Британії) і лікарі
            платформи про головні питання. Обговоріть розбіжності з лікарем.
          </Lead>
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
