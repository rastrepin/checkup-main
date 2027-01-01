import { CHECKUP_CITIES, type CheckupCity } from '@/lib/cities/checkup-cities';
import { agePagePath } from '@/lib/i18n/hub-ui';
import { isApprovedRoute } from '@/lib/seo/approved-routes';
import type { AgeSegment, PlanGender } from './age-groups';
import { fetchMyPlan, type PlanExam, type PlanRiskFactor } from './data';

// «Мій план» без міста (my-plan v0.10 §13): рядки плану – з .md сторінки, з бази – лише «Додати дослідження» і ризик-флоу.

/** Міста за населенням: перші 6 видно одразу, решта – «Ще N міст» (§13.3). */
const CITY_ORDER = ['kiev', 'kharkiv', 'odesa', 'dnipro', 'lviv', 'mykolaiv', 'vinnytsia', 'poltava', 'chernigiv', 'cherkasy', 'khmelnytskyi', 'sumy', 'zhytomyr', 'kropyvnytskyi', 'rivne', 'bila-tserkva', 'uzhgorod', 'uman'];

export interface PlanCity {
  name: string;
  href: string;
}

const rank = (slug: string) => (CITY_ORDER.indexOf(slug) + 1 || CITY_ORDER.length + 1);

/** Міста, у яких сторінка цієї статі й віку вже на домені. */
function citiesFor(gender: PlanGender, seg: AgeSegment): CheckupCity[] {
  return Object.values(CHECKUP_CITIES)
    .filter((c) => isApprovedRoute(agePagePath(gender, seg, c, 'uk')))
    .sort((a, b) => rank(a.slug) - rank(b.slug));
}

export function planCities(gender: PlanGender, seg: AgeSegment): PlanCity[] {
  return citiesFor(gender, seg).map((c) => ({ name: c.name, href: agePagePath(gender, seg, c, 'uk') }));
}

export interface NoCityPlanData {
  exams: Record<string, PlanExam>;
  extras: string[];
  risk: PlanRiskFactor[];
}

/**
 * Додаткові дослідження: наборів за системами з датою рецензента ще немає, тому, як на сторінках міст, – окремі
 * дослідження. Лише ті, що мають ціну хоча б в одному місті: біля доданого сказано, що ціна буде після вибору міста.
 */
export async function fetchNoCityPlan(gender: PlanGender, seg: AgeSegment): Promise<NoCityPlanData> {
  const plans = (await Promise.all(citiesFor(gender, seg).map((c) => fetchMyPlan(gender, seg, c)))).filter((p) => p !== null);
  if (plans.length === 0) return { exams: {}, extras: [], risk: [] };
  const priced = new Set(plans.flatMap((p) => p.extras));
  const { exams, risk } = plans[0];
  return { exams, risk, extras: Object.keys(exams).filter((s) => priced.has(s)) };
}
