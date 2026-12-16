'use client';

// «Мій план обстеження» – клієнтська частина (docs/ux/specs/2026-11-my-plan.md v0.9).
// v0.8 §4а, §6: «Додати дослідження» – картки систем організму (SystemCard) з наборами «Базовий» / «Розширений» замість окремих
// карток досліджень; додані набори – у «Додано вами» («{Система} · базовий/розширений»); кожне дослідження в суму входить один раз (§5).
// v0.7 §1: рядок «У плані N обстежень · консультація входить» над карткою плану; тінь --shadow-card – лише в картки плану.
// Mobile (§1): план → «Додано вами» → «Я в групі ризику →» → підсумок (вибір клініки, сума, дії) →
// «Додати дослідження» → ризик-флоу. Desktop від 1024 (§1.1): сітка minmax(0,1fr) 360px, ліворуч план, картки
// і ризик-флоу, праворуч підсумок – плаваючий сайдбар (sticky top 24 у межах блоку).
// Панель плану mobile (§8б): видно, коли блок на екрані, а підсумок поза екраном (IntersectionObserver). Дані – з бази (lib/plan/data.ts), стан людини – лише в хеші (lib/plan/state.ts).
// Кольори – лише токени app/globals.css. Жодних підказок про ризик у Базовому плані, тривожних кольорів, знижок.

import { useCallback, useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import { buttonClass } from '@/components/frame/Button';
import ExamCard from './ExamCard';
import SystemCard, { type SystemOption, type SystemRow } from './SystemCard';
import PlanBooking, { type PlanBookingRequest } from './PlanBooking';
import { planEvents } from '@/lib/ga4';
import { MY_PLAN_CONFIG } from '@/lib/plan/config';
import type { MyPlanData, PlanClinic, PlanSystem } from '@/lib/plan/data';
import { decodePlanState, EMPTY_STATE, encodePlanState, PLAN_HASH, type PlanUserState, type SetLevel } from '@/lib/plan/state';
import { fmtDate, fmtUah, groupText, PLAN_T } from '@/lib/plan/texts';
import { AGE_GROUPS } from '@/lib/plan/age-groups';

const EV = { variant: MY_PLAN_CONFIG.leadVariant, entry_point: MY_PLAN_CONFIG.entryPoint };

function priced(c: PlanClinic | null, slug: string) {
  const p = c?.prices[slug];
  return p && typeof p === 'object' ? p : null;
}

/** Обрана клініка не виконує дослідження: у неї немає жодної послуги для нього ('none'). Без цін ('noprice') – не те саме. */
function notPerformed(c: PlanClinic | null, slug: string) {
  return c?.prices[slug] === 'none';
}

/** Тексти з .md (4p_plan): null – ключа немає, тексту немає. */
export interface MyPlanTexts {
  saveNote: string | null;
  disclaimer: string | null;
  /** Заголовок і рядок блоку «Додати дослідження» (add_h3, add_line). */
  addH3: string | null;
  addLine: string | null;
}

export default function MyPlanClient({ data, header, texts }: { data: MyPlanData; header?: ReactNode; texts?: MyPlanTexts }) {
  const [state, setState] = useState<PlanUserState>(EMPTY_STATE);
  const [riskOpen, setRiskOpen] = useState(false);
  const [flipped, setFlipped] = useState<string | null>(null);
  const [showAll, setShowAll] = useState(false);
  const [booking, setBooking] = useState<PlanBookingRequest | null>(null);
  const [status, setStatus] = useState('');
  const riskRef = useRef<HTMLDivElement>(null);
  const planRef = useRef<HTMLDivElement>(null);
  const summaryRef = useRef<HTMLDivElement>(null);
  const clinicRadio = useRef<HTMLInputElement>(null);
  const clinicSet = useRef<HTMLFieldSetElement>(null);
  // Панель плану (age-page-zones v0.9.2 §6): від H2 «Мій план» до кінця сторінки; схована, поки видно підсумок плану
  // з кнопкою запису або crimson «Записатися» в картці (одна програма).
  const [reached, setReached] = useState(false);
  const [summaryOn, setSummaryOn] = useState(false);
  const [cardBuyOn, setCardBuyOn] = useState(false);
  const [flash, setFlash] = useState(false);
  const [sideTop, setSideTop] = useState(24);

  const { exams, base, systems, risk, clinics } = data;
  const known = useMemo(() => new Set(Object.keys(exams)), [exams]);

  // Відкриття посилання з #plan= відновлює план (і зміна хешу на відкритій сторінці).
  useEffect(() => {
    const restore = () => {
      const s = decodePlanState(window.location.hash, data.gender, data.seg);
      if (!s) return;
      setState({
        clinic: clinics.some((c) => c.slug === s.clinic) ? s.clinic : null,
        dropped: s.dropped.filter((k) => base.some((r) => r.slug === k && !r.locked)),
        added: Object.fromEntries(Object.entries(s.added).filter(([k]) => known.has(k))),
        sets: Object.fromEntries(Object.entries(s.sets).filter(([k, l]) => systems.some((x) => x.code === k && x[l]))),
        factors: s.factors.filter((f) => risk.some((r) => r.code === f)),
      });
      if (s.factors.length > 0) setRiskOpen(true);
    };
    restore();
    window.addEventListener('hashchange', restore);
    return () => window.removeEventListener('hashchange', restore);
  }, [data.gender, data.seg, clinics, base, risk, systems, known]);

  const multi = clinics.length >= 2;
  const active: PlanClinic | null = clinics.length === 1 ? clinics[0] : (clinics.find((c) => c.slug === state.clinic) ?? null);

  // Що зараз у плані (одне дослідження – один раз, §5): Базовий план без прибраних і без «У консультації», дослідження з ризик-флоу
  // і склад доданих наборів систем. excludeSystem – без набору цієї системи (для ціни її опцій: «без тих, що вже в плані»).
  const planSlugs = useCallback(
    (excludeSystem?: string): Set<string> => {
      const out = new Set<string>();
      for (const r of base) {
        if (state.dropped.includes(r.slug) || exams[r.slug]?.includedIn) continue;
        if (!r.locked && notPerformed(active, r.slug)) continue;
        out.add(r.slug);
      }
      for (const k of Object.keys(state.added)) if (exams[k] && !exams[k].includedIn) out.add(k);
      for (const [code, level] of Object.entries(state.sets)) {
        if (code === excludeSystem) continue;
        systems.find((x) => x.code === code)?.[level]?.items.forEach((i) => out.add(i.slug));
      }
      return out;
    },
    [active, base, exams, state.added, state.dropped, state.sets, systems],
  );

  // Сума: усе в плані, кожне дослідження один раз; послуги без повторів; дата – найстаріша.
  const sum = useMemo(() => {
    if (!active) return null;
    const slugs = [...planSlugs()];
    const ids = new Set<string>();
    const missing: string[] = [];
    for (const s of slugs) {
      const p = priced(active, s);
      if (p) p.services.forEach((id) => ids.add(id));
      else missing.push(exams[s]?.name ?? s);
    }
    const svc = [...ids].map((id) => active.services[id]).filter(Boolean);
    const total = svc.reduce((a, s) => a + s.price, 0);
    const date = svc.map((s) => s.date).sort()[0] ?? null;
    return { total, date, ids: [...ids], missing, items: slugs.length - missing.length };
  }, [active, exams, planSlugs]);

  // Панель плану: H2 «Мій план» (немає H2 – початок блоку) на екрані або вже пройдений; підсумок – на екрані чи ні;
  // кнопка запису в картці програми видна лише коли програма на сторінці одна (при 2+ вона secondary).
  useEffect(() => {
    const start = document.getElementById('plan-h2') ?? document.getElementById('plan-zone');
    const summary = summaryRef.current;
    if (!start || !summary || typeof IntersectionObserver === 'undefined') return;
    const so = new IntersectionObserver(([e]) => setSummaryOn(e.isIntersecting));
    const ho = new IntersectionObserver(([e]) => setReached(e.isIntersecting || e.boundingClientRect.top < 0));
    ho.observe(start);
    so.observe(summary);
    const buys = Array.from(document.querySelectorAll('[id^="program-buy"]'));
    const visible = new Set<Element>();
    const bo = new IntersectionObserver((entries) => {
      entries.forEach((e) => (e.isIntersecting ? visible.add(e.target) : visible.delete(e.target)));
      setCardBuyOn(buys.length === 1 && visible.size > 0);
    });
    buys.forEach((b) => bo.observe(b));
    return () => {
      ho.disconnect();
      so.disconnect();
      bo.disconnect();
    };
  }, []);

  // Зміна суми – коротке підсвічування фоном --bg-subtle 600 мс; prefers-reduced-motion – без підсвічування.
  const prevTotal = useRef<number | null>(null);
  const total = sum?.total ?? null;
  useEffect(() => {
    const prev = prevTotal.current;
    prevTotal.current = total;
    if (prev === null || total === null || prev === total) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    setFlash(true);
    const t = window.setTimeout(() => setFlash(false), 600);
    return () => window.clearTimeout(t);
  }, [total]);

  // Сайдбар desktop: top 24 (§1.1). На жіночих сторінках з 1024 закріплене внутрішнє меню – сайдбар стає під ним.
  useEffect(() => {
    const measure = () => {
      const nav = document.querySelector('nav[aria-label="Зміст сторінки"]');
      const fixedNav = nav && getComputedStyle(nav).position === 'sticky' ? nav.getBoundingClientRect().height : 0;
      setSideTop(Math.round(fixedNav) + 24);
    };
    measure();
    window.addEventListener('resize', measure);
    return () => window.removeEventListener('resize', measure);
  }, []);

  const chooseClinic = () => {
    clinicSet.current?.scrollIntoView({ behavior: 'smooth', block: 'center' });
    clinicRadio.current?.focus({ preventScroll: true });
  };

  const cardPrice = (slug: string): { text: string; strong: boolean } | null => {
    if (exams[slug]?.includedIn || clinics.length === 0) return null;
    if (!active) {
      if (multi && !MY_PLAN_CONFIG.showPriceBeforeClinicPick) return { text: PLAN_T.priceAfterPick, strong: false };
      return null;
    }
    const p = priced(active, slug);
    return p ? { text: fmtUah(p.total), strong: true } : { text: PLAN_T.notIn(active.shortName), strong: false };
  };

  const drop = (slug: string) => {
    setState((s) => ({ ...s, dropped: [...s.dropped, slug] }));
    planEvents.itemDrop({ ...EV, slug });
  };
  const back = (slug: string) => {
    setState((s) => ({ ...s, dropped: s.dropped.filter((k) => k !== slug) }));
    planEvents.itemBack({ ...EV, slug });
  };
  /** Дослідження з ризик-флоу: додати / прибрати (у «Додати дослідження» – набори систем, toggleSet). */
  const toggleAdd = (slug: string) => {
    setState((s) => {
      const added = { ...s.added };
      if (added[slug]) {
        planEvents.examRemove({ ...EV, slug, source: 'risk' });
        delete added[slug];
      } else {
        added[slug] = 'risk';
        planEvents.examAdd({ ...EV, slug, source: 'risk' });
      }
      return { ...s, added };
    });
  };
  /** Набір системи (§4а): натискання опції додає набір, інша опція міняє, повторне натискання обраної прибирає. */
  const toggleSet = (code: string, level: SetLevel) => {
    const cur = state.sets[code];
    if (cur === level) {
      planEvents.setRemove({ ...EV, system: code, level });
    } else {
      if (cur) planEvents.setRemove({ ...EV, system: code, level: cur });
      planEvents.setAdd({ ...EV, system: code, level });
    }
    setState((s) => {
      const sets = { ...s.sets };
      if (s.sets[code] === level) delete sets[code];
      else sets[code] = level;
      return { ...s, sets };
    });
  };
  const pickClinic = (slug: string) => {
    setState((s) => ({ ...s, clinic: slug }));
    planEvents.clinicPick({ ...EV, clinic: slug, position: clinics.findIndex((c) => c.slug === slug) + 1 });
  };
  const toggleFactor = (code: string) =>
    setState((s) => ({ ...s, factors: s.factors.includes(code) ? s.factors.filter((f) => f !== code) : [...s.factors, code] }));
  const flip = (key: string, slug: string, open: boolean) => {
    setFlipped(open ? key : null);
    if (open) planEvents.cardFlip({ ...EV, slug });
  };
  const flipSystem = (code: string, open: boolean) => {
    setFlipped(open ? `sys:${code}` : null);
    if (open) planEvents.cardFlip({ ...EV, system: code });
  };

  const openRisk = () => {
    const next = !riskOpen;
    setRiskOpen(next);
    if (next) {
      planEvents.riskFlowOpen(EV);
      requestAnimationFrame(() => riskRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' }));
    }
  };
  const closeRisk = () => {
    setRiskOpen(false);
    requestAnimationFrame(() => planRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' }));
  };

  const save = useCallback(async () => {
    const url = `${window.location.origin}${window.location.pathname}#${PLAN_HASH}=${encodePlanState(data.gender, data.seg, state)}`;
    window.history.replaceState(null, '', url);
    setStatus('');
    if (typeof navigator.share === 'function') {
      try {
        await navigator.share({ title: PLAN_T.title, url });
        return;
      } catch (e) {
        if (e instanceof DOMException && e.name === 'AbortError') return;
      }
    }
    try {
      await navigator.clipboard.writeText(url);
      setStatus(PLAN_T.copied);
    } catch {
      setStatus('');
    }
  }, [data.gender, data.seg, state]);

  const book = () => {
    if (!active || !sum) return;
    planEvents.bookStart({ ...EV, items: sum.items, clinic: active.slug, price: sum.total });
    setBooking({ clinicId: active.id, clinicSlug: active.slug, clinicName: active.shortName, branches: active.branches, serviceIds: sum.ids, price: sum.total, items: sum.items });
  };

  const addedSlugs = Object.keys(state.added).filter((s) => exams[s]);
  const addedSets = Object.entries(state.sets).flatMap(([code, level]) => {
    const sys = systems.find((x) => x.code === code);
    return sys && sys[level] ? [{ sys, level }] : [];
  });
  // Рядок Базового плану, якого обрана клініка не виконує (рішення Ігоря 07.11.2026): без галочки, неактивний, з поясненням;
  // не входить ні в лічильник, ні в суму, ні в заявку. Поки клініку не обрано (кілька клінік) – рядок звичайний.
  const unavailable = (r: (typeof base)[number]) => !r.locked && !exams[r.slug]?.includedIn && notPerformed(active, r.slug);
  // «У плані N»: рядки Базового плану без прибраних (разом з «У консультації») плюс решта досліджень плану – ризик-флоу і набори, без повторів.
  const baseActive = new Set(base.filter((r) => !state.dropped.includes(r.slug) && !unavailable(r)).map((r) => r.slug));
  const extraSlugs = [...planSlugs()].filter((s) => !baseActive.has(s));
  const planCount = baseActive.size + extraSlugs.length;

  /** Ціна опції набору в обраній клініці: послуги досліджень, яких ще немає в плані (без повторів з рештою плану). */
  const setPrice = (sys: PlanSystem, level: SetLevel): { k: number; price: number | null } => {
    const set = sys[level];
    if (!set) return { k: 0, price: null };
    const others = planSlugs(sys.code);
    const fresh = set.items.filter((i) => !others.has(i.slug));
    if (!active) return { k: fresh.length, price: null };
    const otherIds = new Set<string>();
    for (const s of others) priced(active, s)?.services.forEach((id) => otherIds.add(id));
    const ids = new Set<string>();
    for (const i of fresh) priced(active, i.slug)?.services.forEach((id) => !otherIds.has(id) && ids.add(id));
    // Жодне дослідження набору не має ціни в клініці – ціни немає (не «0 грн»); їх перелік – у рядку «Немає в {клініка}».
    return { k: fresh.length, price: ids.size === 0 ? null : [...ids].reduce((a, id) => a + (active.services[id]?.price ?? 0), 0) };
  };

  const systemCard = (sys: PlanSystem) => {
    const others = planSlugs(sys.code);
    const options: SystemOption[] = (['base', 'extended'] as const)
      .filter((l) => sys[l])
      .map((l) => ({ level: l, ...setPrice(sys, l), selected: state.sets[sys.code] === l }))
      .filter((o) => o.k > 0 || o.selected);
    const baseSlugs = new Set((sys.base?.items ?? []).map((i) => i.slug));
    const listed = [...(sys.base?.items ?? []).map((i) => ({ ...i, onlyExtended: false })), ...(sys.extended?.items ?? []).filter((i) => !baseSlugs.has(i.slug)).map((i) => ({ ...i, onlyExtended: Boolean(sys.base) }))];
    const rows: SystemRow[] = listed.map((i) => {
      const p = priced(active, i.slug);
      return {
        slug: i.slug,
        text: i.label ? `${i.label}: ${exams[i.slug].name}` : exams[i.slug].name,
        onlyExtended: i.onlyExtended,
        inPlan: others.has(i.slug),
        price: !active ? null : p ? { text: fmtUah(p.total), strong: true } : { text: PLAN_T.notIn(active.shortName), strong: false },
      };
    });
    const missing = active ? listed.filter((i) => !others.has(i.slug) && !priced(active, i.slug)).map((i) => exams[i.slug].name) : [];
    const note = !active ? (multi && !MY_PLAN_CONFIG.showPriceBeforeClinicPick ? PLAN_T.priceAfterPick : null) : missing.length > 0 ? PLAN_T.setMissing(active.shortName, missing.join(', ')) : null;
    const harms = listed.filter((i) => exams[i.slug].harm).map((i) => ({ slug: i.slug, name: exams[i.slug].name, text: exams[i.slug].harm as string }));
    return { options, rows, note, harms };
  };
  const riskSlugs = [...new Set(risk.filter((f) => state.factors.includes(f.code)).flatMap((f) => f.slugs))].filter((s) => exams[s]);
  const textBtn =
    'shrink-0 inline-flex items-center min-h-11 px-1 text-[14px] font-semibold text-link underline decoration-1 underline-offset-[3px] hover:decoration-2 rounded-[var(--radius-sm)]';

  const showPanel = clinics.length > 0 && reached && !summaryOn && !cardBuyOn;

  return (
    <>
      <div className="max-w-[1120px] lg:grid lg:grid-cols-[minmax(0,1fr)_360px] lg:gap-x-8">
        {/* 1. H2 і лід – на desktop у лівій колонці */}
        <div className="lg:col-start-1 lg:row-start-1">{header}</div>

      <div ref={planRef} className="max-w-[720px] lg:max-w-none lg:col-start-1 lg:row-start-2 scroll-mt-20">
        {/* 2а. Рядок-підсумок над карткою (v0.7 §1): число без суми, оновлюється разом зі списком. */}
        <p aria-live="polite" className="mt-[var(--space-block)] text-[15px] font-semibold text-ink">
          {PLAN_T.planCount(planCount)}
        </p>
        {/* 3. Базовий план + 4. «Додано вами» + 5. «Я в групі ризику →» – картка плану. Тінь – лише в неї (v0.7 §1). */}
        <div className="mt-3 bg-white border border-[var(--border)] rounded-[var(--radius-lg)] shadow-[var(--shadow-card)] px-[var(--space-card)]">
          <ul aria-label={PLAN_T.title}>
            {base.map((r) => {
              const e = exams[r.slug];
              const out = state.dropped.includes(r.slug);
              const na = unavailable(r);
              if (na) {
                return (
                  <li key={r.slug} data-unavailable="" aria-disabled="true" className="flex items-start gap-3 py-3.5 border-b border-section-border">
                    <Mark on={false} disabled />
                    <div className="flex-1 min-w-0">
                      <p className="text-[16px] font-semibold leading-snug text-text-secondary">{e.name}</p>
                      {r.condition && <p className="mt-0.5 text-[13px] text-text-secondary">{r.condition}</p>}
                      <p className="mt-0.5 text-[13px] text-text-secondary">{PLAN_T.notPerformed}</p>
                    </div>
                  </li>
                );
              }
              return (
                <li key={r.slug} className="flex items-start gap-3 py-3.5 border-b border-section-border">
                  <Mark on={!out} />
                  <div className="flex-1 min-w-0">
                    <p className={`text-[16px] font-semibold leading-snug ${out ? 'text-text-secondary line-through' : 'text-ink'}`}>{e.name}</p>
                    {r.condition && <p className="mt-0.5 text-[13px] text-text-secondary">{r.condition}</p>}
                    {out && <span className="inline-flex mt-1.5 px-2.5 py-1 rounded-[var(--radius-pill)] bg-bg-subtle text-[13px] text-ink">{PLAN_T.dropped}</span>}
                  </div>
                  {r.locked ? (
                    <span className="shrink-0 pt-0.5 text-[14px] text-text-secondary">{PLAN_T.always}</span>
                  ) : e.includedIn ? (
                    <span className="shrink-0 pt-0.5 text-[14px] text-text-secondary">{PLAN_T.inConsultation}</span>
                  ) : out ? (
                    <button type="button" className={textBtn} onClick={() => back(r.slug)}>
                      {PLAN_T.restore}
                      <span className="sr-only">: {e.name}</span>
                    </button>
                  ) : (
                    <button type="button" className={textBtn} onClick={() => drop(r.slug)}>
                      {PLAN_T.drop}
                      <span className="sr-only">: {e.name}</span>
                    </button>
                  )}
                </li>
              );
            })}
          </ul>

          {(addedSlugs.length > 0 || addedSets.length > 0) && (
            <div className="pt-4">
              <p className="text-[12px] font-semibold uppercase tracking-[0.12em] text-text-secondary">{PLAN_T.addedTitle}</p>
              <ul>
                {addedSets.map(({ sys, level }) => {
                  const { price } = setPrice(sys, level);
                  return (
                    <li key={`set:${sys.code}`} className="flex items-start gap-3 py-3.5 border-b border-section-border">
                      <Mark on />
                      <div className="flex-1 min-w-0">
                        <p className="text-[16px] font-semibold leading-snug text-ink">{PLAN_T.setAddedRow(sys.name, level)}</p>
                      </div>
                      {active && <span className="shrink-0 pt-0.5 text-[14px] text-ink">{price ? fmtUah(price) : PLAN_T.notInClinicShort}</span>}
                      <button type="button" className={textBtn} onClick={() => toggleSet(sys.code, level)}>
                        {PLAN_T.removeAdded}
                        <span className="sr-only">: {PLAN_T.setAddedRow(sys.name, level)}</span>
                      </button>
                    </li>
                  );
                })}
                {addedSlugs.map((s) => {
                  const p = priced(active, s);
                  return (
                    <li key={s} className="flex items-start gap-3 py-3.5 border-b border-section-border">
                      <Mark on />
                      <div className="flex-1 min-w-0">
                        <p className="text-[16px] font-semibold leading-snug text-ink">{exams[s].name}</p>
                        <p className="mt-0.5 text-[13px] text-text-secondary">{PLAN_T.addedRisk}</p>
                      </div>
                      {active && <span className="shrink-0 pt-0.5 text-[14px] text-ink">{p ? fmtUah(p.total) : PLAN_T.notInClinicShort}</span>}
                      <button type="button" className={textBtn} onClick={() => toggleAdd(s)}>
                        {PLAN_T.removeAdded}
                        <span className="sr-only">: {exams[s].name}</span>
                      </button>
                    </li>
                  );
                })}
              </ul>
            </div>
          )}

          <p className="py-3">
            <button type="button" aria-expanded={riskOpen} aria-controls="plan-risk" onClick={openRisk} className={textBtn}>
              {PLAN_T.riskLink}
            </button>
          </p>
        </div>
      </div>

        {/* 6. Підсумок: вибір клініки, сума, дії. Desktop – плаваючий сайдбар (§1.1). */}
        <div
          ref={summaryRef}
          style={{ ['--plan-side-top' as string]: `${sideTop}px` }}
          className="mt-6 max-w-[720px] lg:max-w-none lg:mt-0 lg:col-start-2 lg:row-start-1 lg:row-span-4 lg:self-start lg:sticky lg:top-[var(--plan-side-top)] lg:bg-white lg:border lg:border-[var(--border)] lg:rounded-[var(--radius-lg)] lg:p-[18px]"
        >
          {clinics.length === 0 ? (
            <p className="text-[15px] leading-relaxed text-ink">{PLAN_T.noPricesCity(data.city.inCity)}</p>
          ) : (
            multi && (
              <fieldset ref={clinicSet}>
                <legend className="text-[15px] font-semibold text-ink mb-2">{PLAN_T.clinicLegend}</legend>
                <div className="flex flex-col gap-2">
                  {clinics.map((c, i) => (
                    <label
                      key={c.slug}
                      className={`flex items-center gap-3 min-h-14 px-4 py-2 rounded-[var(--radius-lg)] border cursor-pointer ${
                        state.clinic === c.slug ? 'border-link bg-brand-primary-soft' : 'border-[var(--border)] bg-white'
                      }`}
                    >
                      <input
                        ref={i === 0 ? clinicRadio : undefined}
                        type="radio"
                        name="plan-clinic"
                        checked={state.clinic === c.slug}
                        onChange={() => pickClinic(c.slug)}
                        className="w-5 h-5 shrink-0 accent-[var(--link)]"
                      />
                      <span className="flex-1 min-w-0">
                        <span className="block text-[16px] font-semibold text-ink">{c.shortName}</span>
                        {c.priceDate && <span className="block text-[13px] text-text-secondary">{PLAN_T.clinicPriceFrom(fmtDate(c.priceDate))}</span>}
                      </span>
                    </label>
                  ))}
                </div>
                <p className="mt-2 text-[13px] text-text-secondary">{PLAN_T.clinicOrderNote}</p>
              </fieldset>
            )
          )}

          {active && sum && (
            <div className="mt-5">
              <div aria-live="polite">
                <p className="text-[15px] text-text-secondary">{PLAN_T.totalIn(active.shortName)}</p>
                <p className="mt-1 text-[26px] font-bold leading-tight text-text-primary" style={{ fontFamily: "'Source Serif 4', Georgia, serif" }}>
                  {fmtUah(sum.total)}
                </p>
              </div>
              {sum.date && <p className="mt-1 text-[13px] text-text-secondary">{PLAN_T.priceNote(fmtDate(sum.date))}</p>}
              {MY_PLAN_CONFIG.excludeMissingFromSum && sum.missing.length > 0 && (
                <p className="mt-1 text-[13px] text-text-secondary">{PLAN_T.notInSum(sum.missing.join(', '))}</p>
              )}
              <button type="button" onClick={book} disabled={sum.items === 0} className={`${buttonClass({ variant: 'booking', size: 'lg', fullWidth: true })} mt-4 disabled:opacity-50`}>
                {PLAN_T.book}
              </button>
            </div>
          )}

          <button
            type="button"
            onClick={save}
            className={`${buttonClass({ variant: 'secondary', size: 'lg', fullWidth: true })} ${active ? 'mt-2' : 'mt-5'}`}
          >
            {PLAN_T.save}
          </button>
          <p role="status" className={`text-[14px] font-semibold text-ink ${status ? 'mt-2' : ''}`}>
            {status}
          </p>
          {texts?.saveNote && <p className="mt-3 text-[13px] leading-relaxed text-text-secondary">{texts.saveNote}</p>}
          {texts?.disclaimer && <p className="mt-3 text-[13px] leading-relaxed text-text-secondary">{texts.disclaimer}</p>}
        </div>

      {/* 7. «Додати дослідження» (v0.9 §6): картки систем організму з наборами; на desktop – по 2 в ряд у лівій колонці.
          Немає жодної системи з затвердженим набором і ціною – блоку немає, на місці один рядок. */}
      <div className="mt-12 lg:col-start-1 lg:row-start-3">
        {systems.length === 0 ? (
          <p className="max-w-[720px] text-[15px] text-text-secondary">{PLAN_T.setsNone(data.city.loc)}</p>
        ) : (
          <>
            {texts?.addH3 && <h3 className="text-[22px] font-bold text-ink">{texts.addH3}</h3>}
            {texts?.addLine && <p className="mt-2 max-w-[720px] text-[15px] leading-relaxed text-text-secondary">{texts.addLine}</p>}
            {multi && active && <p className="mt-2 max-w-[720px] text-[15px] font-semibold text-ink">{PLAN_T.extraPricesIn(active.shortName)}</p>}
            <div className="mt-5 grid gap-3 grid-cols-[repeat(auto-fill,minmax(300px,1fr))]">
              {systems.map((sys, i) => {
                const c = systemCard(sys);
                return (
                  <div key={sys.code} hidden={!showAll && i >= MY_PLAN_CONFIG.extraVisible} className="flex flex-col">
                    <SystemCard
                      idPrefix={`sys-${sys.code}`}
                      name={sys.name}
                      purpose={sys.purpose}
                      options={c.options}
                      rows={c.rows}
                      note={c.note}
                      harms={c.harms}
                      flipped={flipped === `sys:${sys.code}`}
                      onFlip={(o) => flipSystem(sys.code, o)}
                      onPick={(level) => toggleSet(sys.code, level)}
                      fmtPrice={fmtUah}
                    />
                  </div>
                );
              })}
            </div>
            {!showAll && systems.length > MY_PLAN_CONFIG.extraVisible && (
              <button type="button" onClick={() => setShowAll(true)} className={`${buttonClass({ variant: 'secondary', size: 'md' })} mt-4`}>
                {PLAN_T.showMore(systems.length - MY_PLAN_CONFIG.extraVisible)}
              </button>
            )}
          </>
        )}
      </div>

      {/* 8. Ризик-флоу */}
      <div id="plan-risk" ref={riskRef} hidden={!riskOpen} className="mt-12 lg:col-start-1 lg:row-start-4 scroll-mt-20">
        <h3 className="text-[22px] font-bold text-ink">{PLAN_T.riskTitle}</h3>
        {risk.length === 0 ? (
          <p className="mt-2 max-w-[720px] text-[15px] leading-relaxed text-text-secondary">
            {PLAN_T.riskNone(groupText(data.gender, AGE_GROUPS[data.seg].label))}
          </p>
        ) : (
          <>
            <p className="mt-2 max-w-[720px] text-[15px] leading-relaxed text-text-secondary">{PLAN_T.riskLead}</p>
            <div className="mt-4 flex flex-wrap gap-2">
              {risk.map((f) => {
                const on = state.factors.includes(f.code);
                return (
                  <button
                    key={f.code}
                    type="button"
                    aria-pressed={on}
                    onClick={() => toggleFactor(f.code)}
                    className={`inline-flex items-center justify-start text-left min-h-11 px-[14px] py-[10px] rounded-[var(--radius-md)] border-[1.5px] text-[14px] leading-snug ${
                      on ? 'border-link bg-brand-primary-soft text-link font-semibold' : 'border-[var(--border)] bg-white text-ink'
                    }`}
                  >
                    {f.name}
                  </button>
                );
              })}
            </div>
            {riskSlugs.length > 0 && (
              <div className="mt-5 grid gap-3 grid-cols-[repeat(auto-fill,minmax(280px,1fr))]">
                {riskSlugs.map((s) => (
                  <ExamCard
                    key={s}
                    exam={exams[s]}
                    idPrefix="risk"
                    price={cardPrice(s)}
                    added={Boolean(state.added[s])}
                    onToggle={() => toggleAdd(s)}
                    flipped={flipped === `risk:${s}`}
                    onFlip={(o) => flip(`risk:${s}`, s, o)}
                  />
                ))}
              </div>
            )}
          </>
        )}
        <p className="mt-5">
          <button type="button" onClick={closeRisk} className={textBtn}>
            {PLAN_T.riskBack}
          </button>
        </p>
      </div>
      </div>

      {/* Панель плану mobile (age-page-zones v0.9.2 §6, my-plan §8б): єдина закріплена панель вікової сторінки.
          Видно від H2 «Мій план» до кінця сторінки; схована, поки на екрані підсумок плану з кнопкою запису або
          crimson «Записатися» в картці (одна програма). Вище H2 панелі немає. Desktop – сайдбар, панелі немає. */}
      {clinics.length > 0 && (
        <div
          className={`fixed bottom-0 inset-x-0 z-[150] md:hidden bg-white border-t border-[var(--border)] px-5 pt-3 pb-[calc(12px+env(safe-area-inset-bottom,0px))] flex items-center justify-between gap-3 ${
            showPanel ? '' : 'hidden'
          }`}
          style={{ boxShadow: '0 -8px 24px rgba(0,0,0,0.06)' }}
        >
          {active && sum ? (
            <>
              <div className="min-w-0 flex-1">
                <p className="text-[13px] leading-tight text-text-secondary truncate">{PLAN_T.totalIn(active.shortName)}</p>
                <p
                  aria-live="polite"
                  className={`inline-block mt-0.5 -mx-1 px-1 rounded-[var(--radius-sm)] text-[20px] font-bold leading-tight text-text-primary transition-colors duration-300 ${flash ? 'bg-bg-subtle' : ''}`}
                  style={{ fontFamily: "'Source Serif 4', Georgia, serif" }}
                >
                  {fmtUah(sum.total)}
                </p>
              </div>
              <button type="button" onClick={book} disabled={sum.items === 0} className={`${buttonClass({ variant: 'booking', size: 'lg' })} shrink-0 px-6 disabled:opacity-50`}>
                {PLAN_T.panelBook}
              </button>
            </>
          ) : multi ? (
            <>
              <p className="min-w-0 flex-1 text-[15px] leading-snug text-ink">{PLAN_T.panelPick}</p>
              <button type="button" onClick={chooseClinic} className={`${buttonClass({ variant: 'secondary', size: 'md' })} shrink-0`}>
                {PLAN_T.panelPickBtn}
              </button>
            </>
          ) : null}
        </div>
      )}

      {booking && (
        <PlanBooking
          city={data.city.slug}
          request={booking}
          onClose={() => setBooking(null)}
        />
      )}
    </>
  );
}

/** Позначка рядка: у плані – заливка --brand-primary з галочкою; прибрано – порожній квадрат; клініка не виконує – неактивний сірий квадрат. */
function Mark({ on, disabled = false }: { on: boolean; disabled?: boolean }) {
  return (
    <span
      aria-hidden="true"
      className={`mt-0.5 w-[22px] h-[22px] shrink-0 rounded-[var(--radius-sm)] flex items-center justify-center ${
        on ? 'bg-brand-primary' : disabled ? 'bg-bg-subtle border-2 border-[var(--border)]' : 'bg-white border-2 border-border-strong'
      }`}
    >
      {on && (
        <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3.5" strokeLinecap="round" strokeLinejoin="round" className="text-brand-primary-text">
          <path d="M5 12.5l4.5 4.5L19 7.5" />
        </svg>
      )}
    </span>
  );
}
