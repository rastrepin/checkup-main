// Мовні версії сторінок «Чекап у Туреччині» (TURKEY-MIGRATION.md §1, хвиля C).
// ru – /turkey* (тексти Tilda, docs/turkey/ui-ru.json, docs/turkey/seo.json) – без змін.
// uk – /ukr/turkey* (docs/turkey/uk/*.json, docs/turkey/ui-uk.json); тексти програм з бази перекладає словник docs/turkey/uk/programs.json.
// Обидві версії – одні й ті самі компоненти і дані з бази; мова обирає лише тексти, підписи і поля *_ua / *_ru.

import UI_RU from '@/docs/turkey/ui-ru.json';
import UI_UK from '@/docs/turkey/ui-uk.json';
import SEO_RU from '@/docs/turkey/seo.json';
import SEO_UK from '@/docs/turkey/uk/seo.json';
import CONTENT_UK from '@/docs/turkey/uk/content.json';
import PROGRAMS_UK from '@/docs/turkey/uk/programs.json';
import type { BookingFlowLabels } from '@/components/city/BookingFlow';
import { TURKEY_CONTENT } from '@/lib/turkey/content.generated';
import type { TurkeyBranch, TurkeyClinicKey, TurkeyProgram } from '@/lib/turkey/data';

export type TurkeyLang = 'ru' | 'uk';

export const TURKEY_SITE = 'https://check-up.in.ua';

/** Адреса сторінки без домену: хаб (clinic не задано) або клініка. */
export function turkeyPath(lang: TurkeyLang, clinic?: TurkeyClinicKey): string {
  const base = lang === 'uk' ? '/ukr/turkey' : '/turkey';
  return clinic ? `${base}/${clinic}` : base;
}

/** hreflang uk / ru – однаковий набір на обох версіях сторінки (хвиля C). */
export function turkeyAlternates(lang: TurkeyLang, clinic?: TurkeyClinicKey) {
  return {
    canonical: `${TURKEY_SITE}${turkeyPath(lang, clinic)}`,
    languages: {
      uk: `${TURKEY_SITE}${turkeyPath('uk', clinic)}`,
      ru: `${TURKEY_SITE}${turkeyPath('ru', clinic)}`,
    },
  };
}

type Step = { num: string; name: string; text: string };
type Advantages = { title: string; groups: readonly { title: string | null; items: readonly string[] }[] };

/** Поля текстів, які беруть сторінки (спільне для TURKEY_CONTENT і docs/turkey/uk/content.json). */
export interface TurkeyTexts {
  hub: {
    sub: string;
    crumbs: readonly string[];
    h2: string;
    cards: readonly { clinic: string; title: string }[];
    formTitle: string;
    trust: readonly string[];
    steps: { title: string; steps: readonly Step[] };
  };
  clinics: Record<
    TurkeyClinicKey,
    {
      sub: string;
      crumbs: readonly string[];
      about: readonly string[];
      howTitle: string;
      howSteps: readonly Step[];
      formTitle: string;
      advantages?: Advantages;
    }
  >;
}

export interface TurkeyPageSeo {
  /** Title без суфікса; ru – absolute (дослівно Tilda), uk – з суфіксом root layout. */
  description: string;
  ogDescription: string;
  h1: string;
  breadcrumb?: string;
  lead?: string;
  title?: string;
}

export interface TurkeyLocale {
  lang: TurkeyLang;
  homeHref: string;
  texts: TurkeyTexts;
  bookingLabels: Partial<BookingFlowLabels>;
  bookCtaLabel: string;
  fromPrice: string;
  cardLabels: { description: string; goals: string; composition: string; preparation: string; duration: string; priceDate: string };
  currency: string;
  policyHref: string;
  geoCity: string;
  /** Медичне застереження під H1 (ui-kit §5.3). У ru-версії його немає в затверджених текстах – не показується. */
  disclaimer: string | null;
  seo(clinic?: TurkeyClinicKey): TurkeyPageSeo;
  /** Рядок з бази (details, composition) мовою сторінки. Немає перекладу – рядок як є. */
  t(s: string): string;
  programName(p: TurkeyProgram): string;
  branchAddress(b: TurkeyBranch): { address: string; metro: string | null };
}

const UK_STRINGS: Record<string, string> = PROGRAMS_UK.strings;

function seoRu(clinic?: TurkeyClinicKey): TurkeyPageSeo {
  const p = SEO_RU.pages[turkeyPath('ru', clinic) as keyof typeof SEO_RU.pages] as {
    description: string;
    og_description: string;
    h1: string;
    breadcrumb?: string;
    lead?: string;
  };
  return { description: p.description, ogDescription: p.og_description, h1: p.h1, breadcrumb: p.breadcrumb, lead: p.lead };
}

function seoUk(clinic?: TurkeyClinicKey): TurkeyPageSeo {
  const p = SEO_UK.pages[turkeyPath('uk', clinic) as keyof typeof SEO_UK.pages] as {
    title: string;
    description: string;
    og_description: string;
    h1: string;
    breadcrumb?: string;
    lead?: string;
  };
  return { title: p.title, description: p.description, ogDescription: p.og_description, h1: p.h1, breadcrumb: p.breadcrumb, lead: p.lead };
}

const RU: TurkeyLocale = {
  lang: 'ru',
  homeHref: '/',
  texts: TURKEY_CONTENT as unknown as TurkeyTexts,
  bookingLabels: { ...(UI_RU.BookingFlow as unknown as Partial<BookingFlowLabels>), formLang: 'ru' },
  bookCtaLabel: UI_RU.BookCta_label,
  fromPrice: UI_RU.AgeProgramsZone_floating.fromPrice,
  cardLabels: UI_RU.program_card,
  currency: UI_RU.props.currency,
  policyHref: UI_RU.props.policyHref,
  geoCity: 'Стамбул',
  disclaimer: null,
  seo: seoRu,
  t: (s) => s,
  programName: (p) => p.name_ru,
  branchAddress: (b) => ({ address: b.address_ru, metro: b.metro_ru }),
};

const UK: TurkeyLocale = {
  lang: 'uk',
  homeHref: '/ukr',
  texts: CONTENT_UK as unknown as TurkeyTexts,
  bookingLabels: UI_UK.BookingFlow as Partial<BookingFlowLabels>,
  bookCtaLabel: UI_UK.BookCta_label,
  fromPrice: UI_UK.AgeProgramsZone_floating.fromPrice,
  cardLabels: UI_UK.program_card,
  currency: UI_UK.props.currency,
  policyHref: UI_UK.props.policyHref,
  geoCity: UI_UK.geo_city,
  disclaimer: UI_UK.disclaimer,
  seo: seoUk,
  t: (s) => UK_STRINGS[s] ?? s,
  programName: (p) => p.name_ua || p.name_ru,
  // address_ua у базі для Туреччини містить «Турция» – адресу теж проводимо через словник.
  branchAddress: (b) => ({ address: UK.t(b.address_ua || b.address_ru), metro: b.metro_ua ?? b.metro_ru }),
};

export function turkeyLocale(lang: TurkeyLang): TurkeyLocale {
  return lang === 'uk' ? UK : RU;
}
