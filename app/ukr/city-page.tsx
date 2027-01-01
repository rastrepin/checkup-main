import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import Header from '@/components/frame/Header';
import Section from '@/components/frame/Section';
import {
  absUrl,
  AuthorAndRating,
  ClinicsBlock,
  docMeta,
  docText,
  FaqBlock,
  firstLink,
  GeoBlock,
  geoHasContent,
  H2,
  HubHero,
  hubJsonLd,
  hubVars,
  linkItems,
  LinkRows,
  MdSectionBody,
  nestedVar,
  SourcesList,
} from '@/components/city/HubBlocks';
import { faqItems, loadCityMdSections, sectionHeading, sectionText, type CityMdDoc } from '@/lib/content/city-md';
import { getCheckupCity, type CheckupCity, type OtherServiceKey } from '@/lib/cities/checkup-cities';
import { cityVariant, clinicsForLang, fetchCityClinics, minPriceFor, SITE, type HubClinic } from '@/lib/cities/hub-data';
import { cityForLang, hubPath, reviewerForLang, type HubLang } from '@/lib/i18n/hub-ui';
import { HUB_REVIEWERS } from '@/lib/cities/hub-reviewers';
import { isApprovedRoute } from '@/lib/seo/approved-routes';
import SiteFooter from '@/components/frame/SiteFooter';
import { INDEX_ROBOTS } from '@/lib/seo/robots';

// Хаб міста /ukr/{slug} – шаблон для всіх міст з lib/cities/checkup-cities.ts (хвиля 1: Харків, Дніпро, Одеса – варіант А,
// Ужгород – варіант Б). Сторінка міста – тонка обгортка app/ukr/{slug}/page.tsx (scripts/cities/new-city-pages.mjs).
// Тексти – content/{city.contentDir}/city.md (CITY-HUB-TEXTS v1.9 дослівно). Порядок і вигляд блоків –
// docs/ux/specs/2026-11-city-hub.md v0.1, §1, без блоку 6 «Окремі скринінги» (прибрано, CITY-HUB-TEXTS v1.9, рішення 15):
//   1 шапка · 2 hero темний без кнопки (H1 з двох частин, ui-kit 5.5) · 3 хаби статі · 4 як пройти · 5 клініки ·
//   7 навіщо потрібен Check-up · 8 FAQ і рецензент · 9 інші послуги · 10 про команду · 11 GEO · 12 футер (SiteFooter, HEADER-SPEC v1.2 розділ 10).
// Назви клінік у текстах, картках і GEO хабу – короткі («ОН Клінік», «Кредоклінік», рішення 21) з конфігурації міста.
// Кнопки запису на хабі немає (специфікація §1, ui-kit §6.13): ні BookingFlow, ні закріпленої панелі.
// Дані – Supabase: клініки й філії (lib/cities/hub-data.ts), {min_price} – один розрахунок для meta і рядка ціни.
// Телефонів немає ніде (PLATFORM-LINE §5). hreflang немає (SEO-MIGRATION §4).

const UPDATED_ISO = '2026-11-01';

// RU-версія (Київ, Ігор 19.12; Харків, 22.12): та сама сторінка з lang='ru' – адреса /{ruSlug}, тексти city.ru.md, підписи lib/i18n/hub-ui.ts,
// hreflang uk/ru на обох версіях, canonical кожна на себе (прецедент /turkey).
function pageCity(citySlug: string, lang: HubLang = 'uk') {
  const base = getCheckupCity(citySlug);
  if (!base || (lang === 'ru' && !base.ru)) notFound();
  const city = cityForLang(base, lang);
  const PAGE_PATH = hubPath(city, lang);
  return { city, PAGE_PATH, PAGE_URL: `${SITE}${PAGE_PATH}` };
}

/** hreflang uk/ru – лише для міст з RU-версією на Next.js (city.ru). */
function hubAlternates(city: CheckupCity, PAGE_URL: string): Metadata['alternates'] {
  if (!city.ru) return { canonical: PAGE_URL };
  return { canonical: PAGE_URL, languages: { uk: `${SITE}${hubPath(city, 'uk')}`, ru: `${SITE}${hubPath(city, 'ru')}` } };
}

async function loadHub(city: CheckupCity, lang: HubLang = 'uk') {
  const [rawClinics, minPrice] = await Promise.all([fetchCityClinics(city), minPriceFor(city, 'all')]);
  const clinics = clinicsForLang(rawClinics, lang);
  const md = lang === 'ru' ? 'city.ru' : 'city';
  const vars = hubVars(city, clinics, minPrice, { shortNames: true, lang });
  const pre = loadCityMdSections(city.contentDir, md, vars);
  // Вкладені плейсхолдери FAQ: {faq6} – відповідь варіанта; {faq5_price} – перше речення FAQ 5, без ціни порожнє
  // (CITY-HUB-TEXTS v1.9: без {min_price} перше речення не рендериться, решта відповіді лишається).
  const nested: Record<string, string> = { faq5_price: nestedVar(pre, 'faq5_price', vars) ?? '' };
  const faq6 = nestedVar(pre, `faq6_${cityVariant(city)}`, vars);
  if (faq6) nested.faq6 = faq6;
  const doc = loadCityMdSections(city.contentDir, md, { ...vars, ...nested });
  return { clinics, vars, doc };
}

/** meta description: варіант А / Б з ціною; без ціни – тимчасовий текст з MD (SEO-MIGRATION 2А). */
function metaFor(doc: CityMdDoc | null, city: CheckupCity, clinics: HubClinic[]): string | undefined {
  if (cityVariant(city) === 'b') return docMeta(doc, ['meta_b', 'meta_b_noprice']);
  return clinics.length && !city.noClinicPrograms ? docMeta(doc, ['meta_a', 'meta_a_noprice']) : docMeta(doc, ['meta_noclinic']);
}

export async function cityHubMetadata(citySlug: string, lang: HubLang = 'uk'): Promise<Metadata> {
  const { city, PAGE_URL } = pageCity(citySlug, lang);
  const { clinics, doc } = await loadHub(city, lang);
  const title = docText(doc, 'title') ?? undefined;
  const description = metaFor(doc, city, clinics);
  return {
    title: title ? { absolute: title } : undefined,
    description,
    robots: INDEX_ROBOTS,
    // Self-canonical; hreflang у хвилі 1 не виводиться (SEO-MIGRATION §4), крім міст з RU-версією на Next.js (Київ).
    alternates: hubAlternates(city, PAGE_URL),
    openGraph: { title, description, url: PAGE_URL, type: 'website' },
  };
}

export default async function CityHubPage({ citySlug, lang = 'uk' }: { citySlug: string; lang?: HubLang }) {
  const { city, PAGE_URL } = pageCity(citySlug, lang);
  const { clinics, vars, doc } = await loadHub(city, lang);
  if (!doc) notFound();
  const variant = cityVariant(city);
  const s = doc.sections;
  const h1 = sectionText(s.h1) ?? '';
  const h1Sub = sectionText(s.h1_sub);

  const genderCards = linkItems(s.gender);
  const services = linkItems(s.other_services)
    .map((it) => ({ ...it, href: city.otherServices[it.href as OtherServiceKey] ?? '' }))
    .filter((it) => it.href);
  const faq = faqItems(s.faq);
  const reviewer = reviewerForLang(HUB_REVIEWERS.city, lang);
  const showClinics = clinics.length > 0;
  const showGeo = geoHasContent(city, clinics);
  // «Детальніше про команду» – лише коли сторінку команди погоджено (CITY-HUB-TEXTS [УТОЧНИТИ] 3, специфікація §5.4).
  const teamMore = firstLink(s.team_more);
  const showTeamMore = Boolean(teamMore && isApprovedRoute(teamMore.href));

  // Фони смуг – білий / сірий по черзі в порядку блоків, що рендеряться (ui-kit §2.4).
  const order = [
    'gender',
    'how',
    showClinics && 'clinics',
    'why',
    'faq',
    services.length > 0 && 'services',
    'team',
    showGeo && 'geo',
  ].filter((k): k is string => Boolean(k));
  const tone = (k: string): 'white' | 'muted' => (order.indexOf(k) % 2 === 0 ? 'white' : 'muted');

  const jsonLd = hubJsonLd({
    pageUrl: PAGE_URL,
    name: h1,
    description: metaFor(doc, city, clinics),
    dateModified: UPDATED_ISO,
    reviewer,
    breadcrumbs: [
      { name: 'check-up.in.ua', item: SITE },
      { name: city.name, item: PAGE_URL },
    ],
    // ItemList – лише видимі посилання: картки хабів статі (SEO-MIGRATION §7, Н2).
    itemList: genderCards.map((it) => ({ name: it.label, url: absUrl(it.href) })),
    faq,
    lang,
  });

  return (
    <>
      <Header city={city.slug} tone="dark" lang={lang} />
      <main className="text-ink" lang={lang === 'ru' ? 'ru' : undefined}>
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />

        {/* 2. Hero – темний, без кнопки, без ціни і без eyebrow (city-hub v0.3.2 §2, ui-kit v1.14 §5.2) */}
        <HubHero
          breadcrumbs={[{ label: 'check-up.in.ua', href: '/' }, { label: city.name }]}
          h1={h1}
          h1Sub={h1Sub}
          lead={sectionText(s[`lead_${variant}`])}
          lang={lang}
        />

        {/* 3. Хаби статі – 2 картки */}
        <Section tone={tone('gender')} id="stat">
          <H2>{sectionHeading(s.gender)}</H2>
          <div className="mt-6 grid grid-cols-1 gap-[var(--space-grid)] md:grid-cols-2">
            {genderCards.map((c) => (
              <a
                key={c.href}
                href={c.href}
                className="group flex flex-col bg-white border border-[var(--border)] rounded-[var(--radius-lg)] p-[var(--space-card)] hover:border-[var(--link)]"
              >
                <h3 className="text-[20px] font-semibold leading-[1.3] text-ink group-hover:text-link">{c.label} →</h3>
                {c.line && <p className="mt-2 text-[15px] leading-relaxed text-text-secondary">{c.line}</p>}
              </a>
            ))}
          </div>
        </Section>

        {/* 4. Як пройти чекап – 4 кроки і примітки */}
        <Section tone={tone('how')} width="read" id="yak-proity">
          <MdSectionBody section={s[`how_${variant}`]} />
        </Section>

        {/* 5. Клініки-партнери – рядок ціни і нейтральні картки (без телефону, запису, програм і цін у картці) */}
        {showClinics && <ClinicsBlock doc={doc} city={city} clinics={clinics} tone={tone('clinics')} shortNames lang={lang} />}

        {/* 7. Навіщо потрібен Check-up */}
        <Section tone={tone('why')} width="read" id="navishcho">
          <MdSectionBody section={s.why} />
          <SourcesList section={s.sources} lang={lang} />
        </Section>

        {/* 8. FAQ і рядок медичного рецензента */}
        <FaqBlock heading={sectionHeading(s.faq)} items={faq} reviewer={reviewer} tone={tone('faq')} lang={lang} />

        {/* 9. Інші послуги в місті – тематичні сторінки, що лишаються на Tilda */}
        {services.length > 0 && (
          <Section tone={tone('services')} width="read" id="inshi-posluhy">
            <H2>{sectionHeading(s.other_services)}</H2>
            <LinkRows items={services} />
          </Section>
        )}

        {/* 10. Про команду: текст, автор, рейтинг Google, посилання */}
        <Section tone={tone('team')} width="read" id="komanda">
          <MdSectionBody section={s.team} />
          <AuthorAndRating doc={doc} />
          {showTeamMore && teamMore && (
            <p className="mt-4">
              <a href={teamMore.href} className="inline-flex items-center min-h-11 text-[15px] font-semibold text-link hover:underline underline-offset-[3px]">
                {teamMore.label}
              </a>
            </p>
          )}
        </Section>

        {/* 11. GEO – без H2, статичний текст з даних */}
        {showGeo && <GeoBlock doc={doc} city={city} clinics={clinics} vars={vars} tone={tone('geo')} shortNames />}
      </main>
      <SiteFooter city={city.slug} lang={lang} />
    </>
  );
}
