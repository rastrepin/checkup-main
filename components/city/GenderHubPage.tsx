import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import Header from '@/components/frame/Header';
import Section from '@/components/frame/Section';
import CityMdBlocks from '@/components/city/CityMdBlocks';
import {
  absUrl,
  AuthorAndRating,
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
  MdSectionBody,
  SourcesList,
} from '@/components/city/HubBlocks';
import { faqItems, loadCityMdSections, resolvedBlocks, sectionHeading, sectionText, type CityMdSection, type MdBlock } from '@/lib/content/city-md';
import { getCheckupCity, type CheckupCity } from '@/lib/cities/checkup-cities';
import { cityVariant, clinicsForLang, fetchCityClinics, SITE } from '@/lib/cities/hub-data';
import { cityForLang, clinicNameFor, genderHubPath, HUB_UI, hubPath, programNameFor, reviewerForLang, type HubLang } from '@/lib/i18n/hub-ui';
import ProgramCatalogBlock from '@/components/city/ProgramCatalogBlock';
import { catalogTexts } from '@/lib/content/age-page-texts';
import { fetchGenderCatalog } from '@/lib/programs/catalog';
import { otherClinicFaqForCount } from '@/lib/programs/age-page-shared';
import { HUB_REVIEWERS } from '@/lib/cities/hub-reviewers';
import SiteFooter from '@/components/frame/SiteFooter';
import { INDEX_ROBOTS } from '@/lib/seo/robots';

// Сторінка статі в місті /ukr/{female,male}-checkup/{slug} – спільний шаблон обох статей (хвиля 1, 01.11.2026).
// Обгортки: app/ukr/{stat}-checkup/city-page.tsx → app/ukr/{stat}-checkup/{slug}/page.tsx.
// Тексти – content/{city.contentDir}/{stat}-checkup.md: CITY-HUB-TEXTS v1.6 §9 (title, H1, лід, meta, H2, анкори,
// нові питання FAQ, рядок рецензента) і решта – {stat}-checkup.md v0 без змін.
// Блоки 5 (клініки), 8 (рецензент FAQ), 10 (автор, рейтинг), 11 (GEO) – за правилами хабу міста
// (docs/ux/specs/2026-11-city-hub.md §8); блок «Контакти клініки» v0 замінено блоком клінік (CITY-HUB-TEXTS §9).
// Порядок (gender-hub v0.1 §1, НОРМАТИВ 26.11): hero · вікові картки · каталог програм клінік · що змінюється з віком ·
// FAQ і рецензент · автор і джерела · GEO. Окремого блоку «Клініка-партнер» немає: клініки представляє каталог.
// Вікові картки – вхід у фільтр каталогу: назва – посилання на вікову сторінку, під описом – «Програми клінік для цього віку · {n} ↓»
// (ставить #age=…). Кнопок запису і цін у вікових картках немає; запис – лише в рамці програми каталогу (ui-kit §6.1).
// Телефонів немає (PLATFORM-LINE §5). hreflang немає (SEO-MIGRATION §4).

export type HubGender = 'female' | 'male';

const UPDATED_ISO = '2026-11-01';

const G: Record<HubGender, { crumb: string }> = {
  female: {
    crumb: 'Жінкам',
  },
  male: {
    crumb: 'Чоловікам',
  },
};

// RU-версія (Київ, Ігор 19.12; Харків, 22.12): /{female,male}-checkup/{ruSlug}, тексти {gender}-checkup.ru.md, підписи lib/i18n/hub-ui.ts.
function pageCity(gender: HubGender, citySlug: string, lang: HubLang = 'uk') {
  const base = getCheckupCity(citySlug);
  if (!base || (lang === 'ru' && !base.ru)) notFound();
  const city = cityForLang(base, lang);
  const PAGE_PATH = genderHubPath(gender, city, lang);
  return { city, PAGE_PATH, PAGE_URL: `${SITE}${PAGE_PATH}` };
}

/** hreflang uk/ru – лише для міст з RU-версією на Next.js (city.ru). */
function genderAlternates(gender: HubGender, city: CheckupCity, PAGE_URL: string): Metadata['alternates'] {
  if (!city.ru) return { canonical: PAGE_URL };
  return {
    canonical: PAGE_URL,
    languages: { uk: `${SITE}${genderHubPath(gender, city, 'uk')}`, ru: `${SITE}${genderHubPath(gender, city, 'ru')}` },
  };
}

async function loadGenderHub(gender: HubGender, city: CheckupCity, lang: HubLang = 'uk') {
  // {min_price} у meta і в шапці каталогу – одне число: найменша ціна до сплати серед програм каталогу (gender-hub §3.1).
  const [rawClinics, catalog] = await Promise.all([fetchCityClinics(city), fetchGenderCatalog(city, gender, 'hub')]);
  const clinics = clinicsForLang(rawClinics, lang);
  const vars = hubVars(city, clinics, catalog.minPrice, { shortNames: true, lang });
  const doc = loadCityMdSections(city.contentDir, lang === 'ru' ? `${gender}-checkup.ru` : `${gender}-checkup`, vars);
  return { clinics, vars, doc, catalog };
}

/** Абзац «Лід: …» розділу age_cards (без префікса). Немає – null: тексти не вигадуємо. */
function ageCardsLead(section: CityMdSection | undefined): MdBlock | null {
  for (const b of resolvedBlocks(section)) {
    if (b.type !== 'p') continue;
    const first = b.content[0];
    if (first?.type !== 'text' || !/^(Лід|Лид):\s*/.test(first.text)) continue;
    const text = first.text.replace(/^(Лід|Лид):\s*/, '');
    const content = text ? [{ ...first, text }, ...b.content.slice(1)] : b.content.slice(1);
    return content.length > 0 ? { type: 'p', content } : null;
  }
  return null;
}

/** Ключі meta description за порядком. Одна клініка в конфігурації міста і 2+ програми в каталозі – `meta_catalog_a`
 *  («Програми клініки і ціни від {min_price} грн»; {min_price} – мінімум каталогу, те саме число, що в шапці каталогу).
 *  Одна програма – `meta_a`, кілька клінік – `meta_b`, без ціни – `meta_noprice` (як було). */
function metaKeys(city: CheckupCity, catalog: { programs: unknown[] }): string[] {
  const variant = cityVariant(city);
  if (variant === 'a' && catalog.programs.length >= 2) return ['meta_catalog_a', 'meta_a', 'meta_noprice'];
  return [`meta_${variant}`, 'meta_noprice'];
}

export async function genderHubMetadataFor(gender: HubGender, citySlug: string, lang: HubLang = 'uk'): Promise<Metadata> {
  const { city, PAGE_URL } = pageCity(gender, citySlug, lang);
  const { doc, catalog } = await loadGenderHub(gender, city, lang);
  const title = docText(doc, 'title') ?? undefined;
  const description = docMeta(doc, metaKeys(city, catalog));
  return {
    title: title ? { absolute: title } : undefined,
    description,
    robots: INDEX_ROBOTS,
    alternates: genderAlternates(gender, city, PAGE_URL),
    openGraph: { title, description, url: PAGE_URL, type: 'website' },
  };
}

export default async function GenderHubPage({ gender, citySlug, lang = 'uk' }: { gender: HubGender; citySlug: string; lang?: HubLang }) {
  const { city, PAGE_URL } = pageCity(gender, citySlug, lang);
  const { clinics, vars, doc, catalog } = await loadGenderHub(gender, city, lang);
  if (!doc) notFound();
  const g = lang === 'ru' ? { crumb: HUB_UI.ru.crumbs[gender] } : G[gender];
  const cityHref = hubPath(city, lang);
  const variant = cityVariant(city);
  const s = doc.sections;
  const h1 = sectionText(s.h1) ?? '';

  const cards = linkItems(s.age_cards);
  const ageLead = ageCardsLead(s.age_cards);
  const cross = firstLink(s.cross);
  const faqBase = faqItems(s.faq);
  const reviewer = reviewerForLang(HUB_REVIEWERS[gender], lang);
  const showCatalog = catalog.programs.length > 0;
  const showGeo = geoHasContent(city, clinics);
  // Ігор 28.12: 2+ клініки, які людина бачить на сторінці (каталог; GEO – лише показані клініки з філіями) – інше формулювання питання «не в цій клініці».
  const shownClinics = new Set([...catalog.programs.map((p) => p.clinic.slug), ...(showGeo ? clinics.filter((c) => c.branches.length > 0).map((c) => c.slug) : [])]);
  const faq = otherClinicFaqForCount(faqBase, shownClinics.size, lang);
  const texts = catalogTexts(doc.raw.catalog ?? null, vars, catalog.minPrice);

  // Блок «план за віком» після каталогу (Ігор 15.12 «1а»): хто долистав довгий каталог, бачить вхід на вікові сторінки ще раз.
  const agePlanHeading = sectionHeading(s.age_plan);
  const showAgePlan = showCatalog && Boolean(agePlanHeading) && cards.length > 0;
  const order = ['cards', showCatalog && 'catalog', showAgePlan && 'agePlan', 'changes', 'faq', 'author', showGeo && 'geo'].filter((k): k is string => Boolean(k));
  const tone = (k: string): 'white' | 'muted' => (order.indexOf(k) % 2 === 0 ? 'white' : 'muted');

  const jsonLd = hubJsonLd({
    pageUrl: PAGE_URL,
    name: h1,
    description: docMeta(doc, metaKeys(city, catalog)),
    dateModified: UPDATED_ISO,
    reviewer,
    breadcrumbs: [
      { name: 'check-up.in.ua', item: SITE },
      { name: city.name, item: `${SITE}${cityHref}` },
      { name: g.crumb, item: PAGE_URL },
    ],
    // ItemList – лише програми каталогу, що є в серверному HTML (gender-hub §7): назва програми, ціна до сплати, UAH.
    itemList: catalog.programs.map((p) => ({
      name: programNameFor(p.program, lang),
      url: `${PAGE_URL}#clinic-${p.key}`,
      price: p.payable,
      clinic: clinicNameFor(p, city, lang),
    })),
    faq,
    lang,
  });

  return (
    <>
      <Header city={city.slug} section={gender} tone="dark" lang={lang} />
      <main className="text-ink" lang={lang === 'ru' ? 'ru' : undefined}>
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />

        <HubHero
          breadcrumbs={[{ label: 'check-up.in.ua', href: '/' }, { label: city.name, href: cityHref }, { label: g.crumb }]}
          h1={h1}
          lead={sectionText(s[`lead_${variant}`])}
          lang={lang}
        />

        {/* Вікові картки */}
        <Section tone={tone('cards')} id="vik">
          <H2>{sectionHeading(s.age_cards)}</H2>
          {/* Опис над картками: рядок «Лід: …» одразу після H2 у `## age_cards` (Контент); немає рядка – абзацу немає. */}
          {ageLead && (
            <div className="max-w-[720px] [&>p:first-child]:mt-3">
              <CityMdBlocks blocks={[ageLead]} />
            </div>
          )}
          <div className="mt-6 grid grid-cols-1 gap-[var(--space-grid)] md:grid-cols-2">
            {/* Картка віку – одне посилання на вікову сторінку (Ігор 16.12 «А»: два посилання в одній картці плутали).
                Фільтр програм за віком – у самому каталозі нижче. */}
            {cards.map((c) => (
              <a
                key={c.href}
                href={c.href}
                className="group flex flex-col h-full bg-white border border-[var(--border)] rounded-[var(--radius-lg)] p-[var(--space-card)] hover:border-[var(--border-strong)]"
              >
                <h3 className="text-[20px] font-semibold leading-[1.3] text-ink group-hover:text-link">{c.label} →</h3>
                {c.line && <p className="mt-2 text-[15px] leading-relaxed text-text-secondary">{c.line}</p>}
              </a>
            ))}
          </div>
          {cross && (
            <p className="mt-6 text-[15px]">
              <a href={cross.href} className="font-semibold text-link hover:underline underline-offset-[3px]">
                {cross.label} →
              </a>
            </p>
          )}
        </Section>

        {/* Каталог програм клінік (gender-hub §1 блок 4): перший блок після вікових карток, до «Як обрати свій чекап». */}
        {showCatalog && <ProgramCatalogBlock catalog={catalog} texts={texts} city={city} gender={gender} tone={tone('catalog')} lang={lang} />}

        {/* План за віком після каталогу: H2 і лід – `## age_plan`, посилання – ті самі, що у вікових картках (`## age_cards`). */}
        {showAgePlan && (
          <Section tone={tone('agePlan')} id="plan-za-vikom">
            <H2>{agePlanHeading}</H2>
            {ageCardsLead(s.age_plan) && (
              <div className="max-w-[720px] [&>p:first-child]:mt-3">
                <CityMdBlocks blocks={[ageCardsLead(s.age_plan)!]} />
              </div>
            )}
            <ul className="mt-6 grid grid-cols-1 gap-3 md:grid-cols-2">
              {cards.map((c) => (
                <li key={c.href}>
                  <a
                    href={c.href}
                    className="flex items-center min-h-[44px] h-full bg-white border border-[var(--border)] rounded-[var(--radius-lg)] px-4 py-3 text-[16px] font-semibold text-link hover:border-[var(--border-strong)]"
                  >
                    {c.label} →
                  </a>
                </li>
              ))}
            </ul>
          </Section>
        )}

        {/* Що змінюється з віком – v0 без змін */}
        <Section tone={tone('changes')} width="read" id="shcho-zminiuietsia">
          <MdSectionBody section={s.what_changes} />
        </Section>

        {/* 8. FAQ і рядок медичного рецензента */}
        <FaqBlock heading={sectionHeading(s.faq)} items={faq} reviewer={reviewer} tone={tone('faq')} lang={lang} />

        {/* 10. Автор: текст v0, рядок автора, рейтинг Google; джерела */}
        <Section tone={tone('author')} width="read" id="avtor">
          <div className="[&>p:first-child]:mt-0">
            <CityMdBlocks blocks={resolvedBlocks(s.author)} />
          </div>
          <AuthorAndRating doc={doc} />
          <SourcesList section={s.sources} lang={lang} />
        </Section>

        {/* 11. GEO – без H2, статичний текст з даних */}
        {showGeo && <GeoBlock doc={doc} city={city} clinics={clinics} vars={vars} shortNames tone={tone('geo')} />}
      </main>
      {/* Відступ під закріпленою панеллю mobile каталогу (§5.1). */}
      <SiteFooter city={city.slug} stickyPad={showCatalog} lang={lang} />
    </>
  );
}
