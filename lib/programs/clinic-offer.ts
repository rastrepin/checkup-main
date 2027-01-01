import { db } from '@/lib/supabase';
import type { CheckupProgram } from '@/lib/types';
import { CHECKUP_CITIES } from '@/lib/cities/checkup-cities';
import type { SiteLang } from '@/lib/nav/header';
import { compositionForLang, fetchProgramComposition, type ProgramComposition } from '@/lib/programs/composition';
import { CHECKUP_HIDDEN_BRANCH_SLUGS } from '@/lib/clinics/checkup-branches';

// Вибір програми клініки для вікових сторінок міста (SPRINT-KHARKIV-v0, розділ 6).
// Зв'язок: platform_programs (стать + вік) → platform_program_offers →
// checkup_programs з program_type = 'clinic' і is_active → clinics за slug.
// Синтетичні regular-/standard-програми (program_type = 'standard') і програми
// інших клінік не повертаються. UUID у коді не зберігаються: сторінка передає
// тільки slug платформної програми і slug клініки.
// fetchType5aData (lib/programs/type5a.ts) не змінюється – ним користуються
// інші сторінки.

export interface OfferClinic {
  id: string;
  name: string;
  slug: string;
  website: string | null;
}

export interface OfferBranch {
  id: string;
  name_ua: string;
  address_ua: string;
  metro_ua: string | null;
  /** RU-версія назви, адреси і метро; запитує каталог статі (lib/programs/catalog.ts). */
  name_ru?: string | null;
  address_ru?: string | null;
  metro_ru?: string | null;
  /** Готова назва філії для показу (мова сторінки). Немає – name_ua. */
  name?: string;
  /** Готова адреса для показу (мова сторінки). Немає – address_ua (ui-kit v1.16.1 §6.14 п. 2). */
  address?: string;
  /** Готове метро для показу. undefined – metro_ua; null – метро немає. */
  metro?: string | null;
  /** Графік на сторінках чекапів не показується і не запитується (рішення Ігоря 15.11, age-page-zones v0.7.2 §4.1а):
   *  інакше він потрапляє в дані клієнтської форми запису в HTML. Графік – лише на сторінці філії. */
  schedule?: Record<string, string> | null;
}

export interface OfferProgram extends CheckupProgram {
  price_date: string | null;
  program_type: string | null;
}

export interface ClinicOffer {
  program: OfferProgram;
  composition: ProgramComposition;
  /** Слаги платформних програм із запиту, яким відповідає ця програма клініки
   *  (одна програма клініки може покривати кілька вікових кроків). */
  platformSlugs: string[];
}

export interface ClinicOffersData {
  clinic: OfferClinic | null;
  branches: OfferBranch[];
  /** Назви активних послуг клініки (clinic_services.is_active) – щоб сторінка
   *  визначила, чи доступне доповнення в цій клініці. Ціни не повертаються. */
  clinicServiceNames: string[];
  /** Програми клініки в порядку sort_order оферів. Порожній масив – даних немає. */
  offers: ClinicOffer[];
}

const EMPTY: ClinicOffersData = { clinic: null, branches: [], clinicServiceNames: [], offers: [] };

async function fetchClinicAndBranches(sb: any, clinicSlug: string, lang: SiteLang) {
  const { data: clinic } = await sb
    .from('clinics')
    .select('id, name, slug, website')
    .eq('slug', clinicSlug)
    .single();
  if (!clinic?.id) return { clinic: null, branches: [] as OfferBranch[], clinicServiceNames: [] as string[] };
  const [{ data: branches }, { data: services }] = await Promise.all([
    sb
      .from('clinic_branches')
      .select(lang === 'ru' ? 'id, name_ua, address_ua, metro_ua, name_ru, address_ru, metro_ru' : 'id, name_ua, address_ua, metro_ua')
      .eq('clinic_id', clinic.id)
      .not('slug', 'in', `(${CHECKUP_HIDDEN_BRANCH_SLUGS.join(',')})`)
      .order('sort_order', { ascending: true }),
    sb.from('clinic_services').select('name_ua').eq('clinic_id', clinic.id).eq('is_active', true),
  ]);
  return {
    clinic: clinic as OfferClinic,
    branches: (branches ?? []) as OfferBranch[],
    clinicServiceNames: ((services ?? []) as { name_ua: string }[]).map((s) => s.name_ua),
  };
}

/** Дані клініки для RU-сторінки: назви, адреси і склад російською в тих самих полях, як clinicsForLang хабу (lib/cities/hub-data.ts).
 *  Перекладу в базі, конфігурації або словнику немає – українське значення. */
function offersRu(data: ClinicOffersData): ClinicOffersData {
  const clinicRu = Object.values(CHECKUP_CITIES).flatMap((c) => c.clinics).find((c) => c.slug === data.clinic?.slug)?.shortNameRu;
  return {
    ...data,
    clinic: data.clinic && { ...data.clinic, name: clinicRu ?? data.clinic.name },
    branches: data.branches.map((b) => ({
      ...b,
      name_ua: b.name_ru?.trim() || b.name_ua,
      address_ua: b.address_ru?.trim() || b.address_ua,
      metro_ua: b.address_ru?.trim() ? b.metro_ru?.trim() || null : b.metro_ua,
    })),
    offers: data.offers.map((o) => ({
      ...o,
      program: { ...o.program, name_ua: o.program.name_ru?.trim() || o.program.name_ua },
      composition: compositionForLang(o.composition, o.program.composition, 'ru'),
    })),
  };
}

/**
 * Програми клініки для набору платформних програм (напр. ['female-checkup-40-50']).
 * Кілька платформних програм – для сторінки статі в місті; дублікати програм
 * клініки прибираються, порядок – за першою появою.
 */
export async function fetchClinicOffers(
  platformProgramSlugs: string[],
  clinicSlug: string,
  lang: SiteLang = 'uk',
): Promise<ClinicOffersData> {
  const data = await loadClinicOffers(platformProgramSlugs, clinicSlug, lang);
  return lang === 'ru' ? offersRu(data) : data;
}

async function loadClinicOffers(platformProgramSlugs: string[], clinicSlug: string, lang: SiteLang): Promise<ClinicOffersData> {
  try {
    const sb = db() as any;
    const { clinic, branches, clinicServiceNames } = await fetchClinicAndBranches(sb, clinicSlug, lang);
    if (!clinic) return EMPTY;

    const { data: platformPrograms } = await sb
      .from('platform_programs')
      .select('id, slug')
      .in('slug', platformProgramSlugs);
    const ordered: { id: string; slug: string }[] = platformProgramSlugs
      .map((slug) => ({ id: (platformPrograms ?? []).find((p: any) => p.slug === slug)?.id as string, slug }))
      .filter((x) => Boolean(x.id));
    const orderedIds = ordered.map((x) => x.id);
    if (orderedIds.length === 0) return { clinic, branches, clinicServiceNames, offers: [] };

    const { data: offerRows } = await sb
      .from('platform_program_offers')
      .select('platform_program_id, sort_order, checkup_programs(*)')
      .in('platform_program_id', orderedIds)
      .order('sort_order', { ascending: true });

    const programs: OfferProgram[] = [];
    const slugsByProgram = new Map<string, string[]>();
    for (const pp of ordered) {
      for (const row of offerRows ?? []) {
        if (row.platform_program_id !== pp.id) continue;
        const p = row.checkup_programs as OfferProgram | null;
        if (!p) continue;
        if (p.program_type !== 'clinic' || !p.is_active || p.clinic_id !== clinic.id) continue;
        const slugs = slugsByProgram.get(p.id) ?? [];
        if (!slugs.includes(pp.slug)) slugs.push(pp.slug);
        slugsByProgram.set(p.id, slugs);
        if (programs.some((x) => x.id === p.id)) continue;
        programs.push(p);
      }
    }

    const compositions = await Promise.all(
      programs.map((p) => fetchProgramComposition(p.id, { programName: p.name_ua, clinicName: clinic.name }, p.composition)),
    );
    return {
      clinic,
      branches,
      clinicServiceNames,
      offers: programs.map((program, i) => ({
        program,
        composition: compositions[i],
        platformSlugs: slugsByProgram.get(program.id) ?? [],
      })),
    };
  } catch {
    return EMPTY;
  }
}
