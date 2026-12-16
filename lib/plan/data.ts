import { cache } from 'react';
import { db } from '@/lib/supabase';
import type { CheckupCity } from '@/lib/cities/checkup-cities';
import { AGE_GROUPS, ageOverlaps, groupSlug, type AgeSegment, type PlanGender } from './age-groups';
import { MY_PLAN_CONFIG } from './config';
import { CHECKUP_HIDDEN_BRANCH_SLUGS } from '@/lib/clinics/checkup-branches';

// Дані блоку «Мій план» – лише з бази, за правилами DATABASE.md 2.1 §6.2 (docs/ux/specs/2026-11-my-plan.md v0.5 §6, §8, §8в).
// Анонімний ключ: RLS віддає лише активні обстеження і фактори та переглянуті рядки плану (reviewed_at).
// content/plans/*.md шаблон не читає. Немає жодного публічного рядка Базового плану – null, блоку немає.

export type RationaleType = 'guideline' | 'know_your_norm' | 'doctor';

export interface PlanExam {
  slug: string;
  name: string;
  purpose: string | null;
  rationaleType: RationaleType | null;
  rationale: string | null;
  sourceRef: string | null;
  /** Текст шкоди – лише з датою рецензента (harm_reviewed_at); інакше null і картка не перегортається. */
  harm: string | null;
  /** Входить в інше обстеження (тиск → консультація): без ціни, без «Не потрібно». */
  includedIn: string | null;
}

export interface PlanRow {
  slug: string;
  condition: string | null;
  locked: boolean;
}

export interface PlanRiskFactor {
  code: string;
  name: string;
  slugs: string[];
}

export interface PlanService {
  id: string;
  price: number;
  date: string;
}

/** Ціна обстеження в клініці: послуги з in_price = true; 'none' – зв'язків немає; 'noprice' – є послуга без точної ціни. */
export type ExamPrice = { services: string[]; total: number; date: string } | 'none' | 'noprice';

export interface PlanBranch {
  id: string;
  address: string;
  metro: string | null;
}

export interface PlanClinic {
  slug: string;
  id: string;
  shortName: string;
  /** Філії клініки для форми запису за планом (my-plan v0.4 §8в), порядок – clinic_branches.sort_order. */
  branches: PlanBranch[];
  /** Найстаріша дата прайсу серед послуг клініки, що закривають обстеження цього блоку. */
  priceDate: string | null;
  services: Record<string, PlanService>;
  prices: Record<string, ExamPrice>;
}

/** Позиція набору: дослідження і підпис «для чого» (system_set_items.purpose_label_ua). */
export interface PlanSetItem {
  slug: string;
  label: string | null;
}

/** Набір системи (system_sets) для статі й віку сторінки. Розширений містить усі свої дослідження, разом з базовими. */
export interface PlanSet {
  level: 'base' | 'extended';
  items: PlanSetItem[];
}

/** Система організму з наборами (my-plan v0.9 §4а, §6). Назва і «для чого» – з бази (body_systems). */
export interface PlanSystem {
  code: string;
  name: string;
  purpose: string | null;
  base: PlanSet | null;
  extended: PlanSet | null;
}

export interface MyPlanData {
  gender: PlanGender;
  seg: AgeSegment;
  city: { slug: string; loc: string; inCity: string };
  exams: Record<string, PlanExam>;
  base: PlanRow[];
  /** Системи з хоч одним затвердженим набором (reviewed_at і approved_at) для статі й віку, у порядку body_systems.sort_order. */
  systems: PlanSystem[];
  risk: PlanRiskFactor[];
  /** Клініки міста в порядку конфігурації, у яких є ціна хоча б одного обстеження блоку. */
  clinics: PlanClinic[];
}

/* eslint-disable @typescript-eslint/no-explicit-any */
type Row = Record<string, any>;

const str = (v: unknown): string | null => (typeof v === 'string' && v.trim() ? v.trim() : null);

function hasAnyPrice(clinics: PlanClinic[], slug: string): boolean {
  return clinics.some((c) => typeof c.prices[slug] === 'object');
}

export const fetchMyPlan = cache(async (gender: PlanGender, seg: AgeSegment, city: CheckupCity): Promise<MyPlanData | null> => {
  try {
    const sb = db() as any;
    const group = AGE_GROUPS[seg];
    const slug = groupSlug(gender, seg);

    const { data: recs, error: recErr } = await sb
      .from('examination_recommendations')
      .select('examination_slug, risk_factor_code, condition_ua, periodicity_ua, locked, sort_order')
      .eq('platform_program_slug', slug)
      .order('sort_order', { ascending: true });
    if (recErr) return null;
    const recRows = (recs ?? []) as Row[];
    const baseRecs = recRows.filter((r) => !r.risk_factor_code);
    if (baseRecs.length === 0) return null;

    const [{ data: examRows }, { data: factorRows }] = await Promise.all([
      sb.from('examinations').select('*').order('sort_order', { ascending: true }),
      sb.from('risk_factors').select('code, name_ua, gender_scope, min_age, max_age, sort_order').order('sort_order', { ascending: true }),
    ]);
    const exams: Record<string, PlanExam> = {};
    const examMeta: Record<string, Row> = {};
    for (const e of (examRows ?? []) as Row[]) {
      if (!str(e.slug) || !str(e.name_ua)) continue;
      examMeta[e.slug] = e;
      exams[e.slug] = {
        slug: e.slug,
        name: e.name_ua.trim(),
        purpose: str(e.purpose_ua),
        rationaleType: (['guideline', 'know_your_norm', 'doctor'] as const).includes(e.rationale_type) ? e.rationale_type : null,
        rationale: str(e.rationale_ua),
        // Позначка джерела на картці – без початкового коду джерела «[Д12] » (задача НОРМАТИВ 05.11, п. 5).
        sourceRef: str(str(e.source_ref)?.replace(/^\[Д\d+\]\s*/, '')),
        harm: e.harm_reviewed_at ? str(e.harm_ua) : null,
        includedIn: str(e.included_in_slug),
      };
    }

    const base: PlanRow[] = baseRecs
      .filter((r) => exams[r.examination_slug])
      .map((r) => ({ slug: r.examination_slug, condition: str(r.condition_ua) ?? str(r.periodicity_ua), locked: Boolean(r.locked) }));
    if (base.length === 0) return null;
    const baseSet = new Set(base.map((r) => r.slug));

    // Фактори ризику: стать, перетин віку, є хоча б один публічний рядок групи з цим фактором.
    const risk: PlanRiskFactor[] = [];
    for (const f of (factorRows ?? []) as Row[]) {
      if (f.gender_scope !== 'any' && f.gender_scope !== gender) continue;
      if (!ageOverlaps(group, f.min_age, f.max_age)) continue;
      const slugs = [...new Set(recRows.filter((r) => r.risk_factor_code === f.code && exams[r.examination_slug]).map((r) => r.examination_slug as string))];
      if (slugs.length === 0) continue;
      risk.push({ code: f.code, name: f.name_ua, slugs });
    }

    // Набори за системами організму (my-plan v0.9 §6; DATABASE.md §6.8). Лише набори з reviewed_at і approved_at:
    // умова і в запиті, і в політиці RLS. Стать: any або стать сторінки; вік: перетин з групою сторінки.
    const [{ data: sysRows }, { data: setRows }] = await Promise.all([
      sb.from('body_systems').select('code, name_ua, purpose_ua, gender_scope, sort_order').eq('is_active', true).order('sort_order', { ascending: true }),
      sb
        .from('system_sets')
        .select('id, system_code, level, gender_scope, min_age, max_age, reviewed_at, approved_at')
        .eq('is_active', true)
        .not('reviewed_at', 'is', null)
        .not('approved_at', 'is', null),
    ]);
    const chosen: Record<string, Partial<Record<'base' | 'extended', Row>>> = {};
    for (const r of (setRows ?? []) as Row[]) {
      if (!r.reviewed_at || !r.approved_at) continue;
      if (r.level !== 'base' && r.level !== 'extended') continue;
      if (r.gender_scope !== 'any' && r.gender_scope !== gender) continue;
      if (!ageOverlaps(group, r.min_age, r.max_age)) continue;
      // Кілька наборів системи й рівня на сторінку: конкретніший за статтю, далі вужчий за віком.
      const score = (x: Row) => (x.gender_scope === gender ? 1000 : 0) - ((x.max_age ?? 200) - (x.min_age ?? 0));
      const slot = (chosen[r.system_code] ??= {});
      const cur = slot[r.level as 'base' | 'extended'];
      if (!cur || score(r) > score(cur)) slot[r.level as 'base' | 'extended'] = r;
    }
    const setIds = Object.values(chosen).flatMap((x) => [x.base?.id, x.extended?.id]).filter((v): v is string => Boolean(v));
    let itemRows: Row[] = [];
    if (setIds.length > 0) {
      const { data: it } = await sb
        .from('system_set_items')
        .select('set_id, examination_slug, purpose_label_ua, sort_order')
        .in('set_id', setIds)
        .order('sort_order', { ascending: true });
      itemRows = (it ?? []) as Row[];
    }
    const buildSet = (row: Row | undefined, level: 'base' | 'extended'): PlanSet | null => {
      if (!row) return null;
      const items: PlanSetItem[] = itemRows
        .filter((i) => i.set_id === row.id && exams[i.examination_slug] && !exams[i.examination_slug].includedIn)
        .map((i) => ({ slug: i.examination_slug as string, label: str(i.purpose_label_ua) }));
      // Набір, що повністю збігається з Базовим планом, не показується (§6).
      return items.some((i) => !baseSet.has(i.slug)) ? { level, items } : null;
    };
    let systems: PlanSystem[] = [];
    for (const b of (sysRows ?? []) as Row[]) {
      if (!str(b.code) || !str(b.name_ua)) continue;
      if (b.gender_scope !== 'any' && b.gender_scope !== gender) continue;
      const base = buildSet(chosen[b.code]?.base, 'base');
      const extended = buildSet(chosen[b.code]?.extended, 'extended');
      if (!base && !extended) continue;
      systems.push({ code: b.code, name: b.name_ua.trim(), purpose: str(b.purpose_ua), base, extended });
    }
    const setSlugs = [...new Set(systems.flatMap((x) => [...(x.base?.items ?? []), ...(x.extended?.items ?? [])].map((i) => i.slug)))];

    // Ціни: клініки з конфігурації міста, порядок звідти (PLATFORM-LINE 2.2).
    const relevant = new Set<string>([...baseSet, ...setSlugs, ...risk.flatMap((f) => f.slugs)]);
    const { data: clinicRows } = await sb.from('clinics').select('id, slug').in('slug', city.clinics.map((c) => c.slug));
    const clinicIds: Record<string, string> = {};
    for (const c of (clinicRows ?? []) as Row[]) clinicIds[c.slug] = c.id;
    const ids = Object.values(clinicIds);

    let services: Row[] = [];
    let links: Row[] = [];
    let branchRows: Row[] = [];
    if (ids.length > 0) {
      const { data: br } = await sb
        .from('clinic_branches')
        .select('id, clinic_id, address_ua, metro_ua, sort_order')
        .in('clinic_id', ids)
        .not('slug', 'in', `(${CHECKUP_HIDDEN_BRANCH_SLUGS.join(',')})`)
        .order('sort_order', { ascending: true });
      branchRows = (br ?? []) as Row[];
      const { data: svc } = await sb
        .from('clinic_services')
        .select('id, clinic_id, price, price_type, price_date, is_active')
        .in('clinic_id', ids)
        .eq('is_active', true);
      services = (svc ?? []) as Row[];
      if (services.length > 0 && relevant.size > 0) {
        const { data: lk } = await sb
          .from('clinic_service_examinations')
          .select('clinic_service_id, examination_slug, in_price')
          .in('clinic_service_id', services.map((s) => s.id))
          .in('examination_slug', [...relevant]);
        links = (lk ?? []) as Row[];
      }
    }

    const clinics: PlanClinic[] = [];
    for (const cfg of city.clinics) {
      const id = clinicIds[cfg.slug];
      if (!id) continue;
      const own = services.filter((s) => s.clinic_id === id);
      const byId: Record<string, Row> = Object.fromEntries(own.map((s) => [s.id, s]));
      const prices: Record<string, ExamPrice> = {};
      const used: Record<string, PlanService> = {};
      let oldest: string | null = null;
      for (const examSlug of relevant) {
        if (exams[examSlug]?.includedIn) continue;
        const lk = links.filter((l) => l.examination_slug === examSlug && l.in_price === true && byId[l.clinic_service_id]);
        if (lk.length === 0) {
          prices[examSlug] = 'none';
          continue;
        }
        const svc = lk.map((l) => byId[l.clinic_service_id]);
        // Р27: ціна лише точна. Знижка (discount_percent) не застосовується.
        if (svc.some((s) => s.price == null || s.price_type !== 'exact' || !s.price_date)) {
          prices[examSlug] = 'noprice';
          continue;
        }
        const date = svc.map((s) => String(s.price_date)).sort()[0];
        prices[examSlug] = { services: svc.map((s) => s.id), total: svc.reduce((a, s) => a + Number(s.price), 0), date };
        for (const s of svc) used[s.id] = { id: s.id, price: Number(s.price), date: String(s.price_date) };
        if (!oldest || date < oldest) oldest = date;
      }
      if (Object.keys(used).length === 0) continue;
      const branches: PlanBranch[] = branchRows
        .filter((b) => b.clinic_id === id && str(b.address_ua))
        .map((b) => ({ id: b.id, address: b.address_ua.trim(), metro: str(b.metro_ua) }));
      clinics.push({ slug: cfg.slug, id, shortName: cfg.shortName, branches, priceDate: oldest, services: used, prices });
    }

    // Система лишається, коли хоч одне дослідження її набору (поза Базовим планом) має ціну в клініці міста (§6).
    systems = MY_PLAN_CONFIG.setWithoutAnyPrice
      ? systems
      : systems.filter((x) => [x.base, x.extended].some((st) => st?.items.some((i) => !baseSet.has(i.slug) && hasAnyPrice(clinics, i.slug))));
    const riskOut = MY_PLAN_CONFIG.riskWithoutAnyPrice
      ? risk
      : risk.map((f) => ({ ...f, slugs: f.slugs.filter((s) => hasAnyPrice(clinics, s)) })).filter((f) => f.slugs.length > 0);

    return { gender, seg, city: { slug: city.slug, loc: city.loc, inCity: city.inCity }, exams, base, systems, risk: riskOut, clinics };
  } catch {
    return null;
  }
});
