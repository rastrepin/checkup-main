import { formatPrice } from '@/lib/format/price';
import type { ClinicItem, ClinicSection } from '@/lib/clinics/content';

// Хаб-план послуги (ui-kit §6.17 п.20): людина обирає сценарій, картка клініки показує його склад і бюджет.
// Вмикає розділ «## scenarios:» у hub.md:
//   абзаци – вступ; «- назва | кому підходить | що входить» – сценарії в порядку SCENARIOS (дві останні частини необов'язкові);
//   «### known:», «### reserve:», «### outside:» і абзаци – назви груп і пояснення під картками;
//   «### reserve_polyp:» – коротша назва групи для відомого поліпа.
// Склад – рядки клініки в offers.md: «- сценарії | група | назва | значення | примітка»:
//   сценарії – «усі» або «анестезія», «без», «поліп» через кому; група – «відомо» чи «може»;
//   значення – ціна цифрами, «ціна» чи «з анестезією» (число з однойменного поля клініки)
//   або статус: «входить», «окремо», «не роблять», «не підтверджено» (тексти статусів – поля status_* у offers.md).
// Поля клініки: «недоступно: поліп» – сценарію тут немає; «під питанням: без» – дані суперечать, суму не показуємо.
// Причину обох дає «умова».

export const SCENARIOS = ['anesthesia', 'plain', 'polyp'] as const;
export type ScenarioKey = (typeof SCENARIOS)[number];
export const DEFAULT_SCENARIO: ScenarioKey = 'anesthesia';

/** Подія «обрати сценарій»: її шлють квіз і розвилки, слухає ServiceOffers. */
export const SCENARIO_EVENT = 'service-scenario';

export interface Scenario { key: ScenarioKey; name: string; fits: string; includes: string }
export interface ServicePlanTexts {
  title: string;
  intro: string[];
  scenarios: Scenario[];
  known: string;
  reserve: string;
  reservePolyp: string;
  /** Пояснення частин бюджету під картками: відомо, може додатися, поза клінікою. */
  parts: { title: string; paragraphs: string[] }[];
  /** Звідки ціни і склад (offers.md, plan_source). Без нього суми не показуємо. */
  source: string;
}

export interface PlanRow { scenarios: ScenarioKey[]; group: 'known' | 'reserve'; name: string; note: string; value: string; strong: boolean }
export interface PlanSum { full: boolean; value: string }
export interface OfferPlan {
  rows: PlanRow[];
  sums: Record<ScenarioKey, PlanSum | null>;
  unavailable: ScenarioKey[];
  unclear: ScenarioKey[];
}

const KEY: Record<string, ScenarioKey> = { анестезія: 'anesthesia', без: 'plain', поліп: 'polyp' };
const GROUP: Record<string, PlanRow['group']> = { відомо: 'known', може: 'reserve' };
const STATUS: Record<string, string> = {
  входить: 'status_included',
  окремо: 'status_separate',
  'не роблять': 'status_none',
  'не підтверджено': 'status_unknown',
};

export const lowerFirst = (s: string) => s.charAt(0).toLowerCase() + s.slice(1);

function keys(raw: string | undefined): ScenarioKey[] {
  if (!raw) return [];
  if (raw === 'усі') return [...SCENARIOS];
  return raw.split(',').map((v) => {
    const key = KEY[v.trim()];
    if (!key) throw new Error(`План: невідомий сценарій «${v.trim()}»`);
    return key;
  });
}

export function parsePlanTexts(section: ClinicSection, offersFront: Record<string, string>): ServicePlanTexts {
  const item = (key: string) => section.items.find((i) => i.title.startsWith(`${key}:`));
  const title = (key: string) => {
    const found = item(key);
    if (!found) throw new Error(`План: немає «### ${key}:»`);
    return found.title.slice(key.length + 1).trim();
  };
  if (section.list.length !== SCENARIOS.length) throw new Error(`План: потрібно ${SCENARIOS.length} сценарії`);
  if (!offersFront.plan_source) throw new Error('План: немає plan_source в offers.md');
  return {
    title: section.title,
    intro: section.paragraphs,
    scenarios: section.list.map((line, i) => {
      const [name, fits = '', includes = ''] = line.split('|').map((v) => v.trim());
      return { key: SCENARIOS[i], name, fits, includes };
    }),
    known: title('known'),
    reserve: title('reserve'),
    reservePolyp: item('reserve_polyp') ? title('reserve_polyp') : title('reserve'),
    parts: ['known', 'reserve', 'outside'].flatMap((key) => {
      const paragraphs = item(key)?.paragraphs ?? [];
      return paragraphs.length ? [{ title: title(key), paragraphs }] : [];
    }),
    source: offersFront.plan_source.replace('{{price_date}}', offersFront.price_date),
  };
}

export function parseOfferPlan(item: ClinicItem, front: Record<string, string>): OfferPlan | null {
  if (item.list.length === 0) return null;
  const parsed = item.list.map((line) => {
    const [scenarios, group, name, raw, note = ''] = line.split('|').map((v) => v.trim());
    const value = item.fields[raw] ?? raw;
    const amount = /^\d+$/.test(value) ? Number(value) : null;
    const status = STATUS[value];
    if (!GROUP[group] || !name || (amount === null && !front[status])) throw new Error(`План: рядок не розпізнано «${line}»`);
    const row: PlanRow = {
      scenarios: keys(scenarios),
      group: GROUP[group],
      name,
      note,
      value: amount === null ? front[status] : formatPrice(amount),
      strong: amount !== null || value === 'входить',
    };
    // Ціни ще немає, а оплата можлива: такий рядок іде в «Разом відомо N + …».
    const open = amount === null && (value === 'окремо' || value === 'не підтверджено');
    return { row, amount, open };
  });
  const unavailable = keys(item.fields['недоступно']);
  const unclear = keys(item.fields['під питанням']);
  if ((unavailable.length || unclear.length) && !item.fields['умова']) throw new Error(`План: ${item.title} – немає «умова»`);

  const sum = (key: ScenarioKey): PlanSum | null => {
    if (unavailable.includes(key) || unclear.includes(key)) return null;
    const known = parsed.filter(({ row }) => row.group === 'known' && row.scenarios.includes(key));
    const priced = known.filter(({ amount }) => amount !== null);
    if (priced.length === 0) return null;
    const total = formatPrice(priced.reduce((s, { amount }) => s + (amount ?? 0), 0));
    const open = known.filter((r) => r.open).map(({ row }) => lowerFirst(row.name));
    return { full: open.length === 0, value: open.length ? `${total} + ${open.join(', ')}` : total };
  };
  return {
    rows: parsed.map(({ row }) => row),
    sums: { anesthesia: sum('anesthesia'), plain: sum('plain'), polyp: sum('polyp') },
    unavailable,
    unclear,
  };
}
