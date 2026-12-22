'use client';

// «Мій план обстеження» – клієнтська частина (docs/ux/specs/2026-11-my-plan.md v0.7).
// v0.7 §1: рядок «У плані N обстежень · консультація входить» над карткою плану; тінь --shadow-card – лише в картки плану.
// Mobile (§1): план → «Додано вами» → «Я в групі ризику →» → підсумок (вибір клініки, сума, дії) →
// «Додати дослідження» → ризик-флоу. Desktop від 1024 (§1.1): сітка minmax(0,1fr) 360px, ліворуч план, картки
// і ризик-флоу, праворуч підсумок – плаваючий сайдбар (sticky top 24 у межах блоку).
// Панель плану mobile (§8б): видно, коли блок на екрані, а підсумок поза екраном (IntersectionObserver). Дані – з бази (lib/plan/data.ts), стан людини – лише в хеші (lib/plan/state.ts).
// Кольори – лише токени app/globals.css. Жодних підказок про ризик у Базовому плані, тривожних кольорів, знижок.

import { useCallback, useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import { buttonClass } from '@/components/frame/Button';
import ExamCard from './ExamCard';
import PlanBooking, { type PlanBookingRequest } from './PlanBooking';
import { planEvents } from '@/lib/ga4';
import { MY_PLAN_CONFIG } from '@/lib/plan/config';
import type { MyPlanData, PlanClinic } from '@/lib/plan/data';
import { decodePlanState, EMPTY_STATE, encodePlanState, PLAN_HASH, type AddSource, type PlanUserState } from '@/lib/plan/state';
import { fmtDate, fmtUah, groupText, planT } from '@/lib/plan/texts';
import type { SiteLang } from '@/lib/nav/header';
import { AGE_GROUPS, groupGenRu } from '@/lib/plan/age-groups';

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
}

export default function MyPlanClient({ data, header, texts, lang = 'uk' }: { data: MyPlanData; header?: ReactNode; texts?: MyPlanTexts; lang?: SiteLang }) {
  const T = planT(lang);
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

  const { exams, base, extras, risk, clinics } = data;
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
        factors: s.factors.filter((f) => risk.some((r) => r.code === f)),
      });
      if (s.factors.length > 0) setRiskOpen(true);
    };
    restore();
    window.addEventListener('hashchange', restore);
    return () => window.removeEventListener('hashchange', restore);
  }, [data.gender, data.seg, clinics, base, risk, known]);

  const multi = clinics.length >= 2;
  const active: PlanClinic | null = clinics.length === 1 ? clinics[0] : (clinics.find((c) => c.slug === state.clinic) ?? null);

  // Сума: Базовий план без прибраних і без «У консультації» + додані; послуги без повторів; дата – найстаріша.
  const sum = useMemo(() => {
    const slugs = [
      ...base.filter((r) => !state.dropped.includes(r.slug) && !exams[r.slug]?.includedIn && !(!r.locked && notPerformed(active, r.slug))).map((r) => r.slug),
      ...Object.keys(state.added).filter((s) => !exams[s]?.includedIn),
    ];
    if (!active) return null;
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
  }, [active, base, exams, state.added, state.dropped]);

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
      const nav = document.querySelector('nav[data-in-page-nav]');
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
      if (multi && !MY_PLAN_CONFIG.showPriceBeforeClinicPick) return { text: T.priceAfterPick, strong: false };
      return null;
    }
    const p = priced(active, slug);
    return p ? { text: fmtUah(p.total), strong: true } : { text: T.notIn(active.shortName), strong: false };
  };

  const drop = (slug: string) => {
    setState((s) => ({ ...s, dropped: [...s.dropped, slug] }));
    planEvents.itemDrop({ ...EV, slug });
  };
  const back = (slug: string) => {
    setState((s) => ({ ...s, dropped: s.dropped.filter((k) => k !== slug) }));
    planEvents.itemBack({ ...EV, slug });
  };
  const toggleAdd = (slug: string, source: AddSource) => {
    setState((s) => {
      const added = { ...s.added };
      if (added[slug]) {
        planEvents.examRemove({ ...EV, slug, source: added[slug] });
        delete added[slug];
      } else {
        added[slug] = source;
        planEvents.examAdd({ ...EV, slug, source });
      }
      return { ...s, added };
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
        await navigator.share({ title: T.title, url });
        return;
      } catch (e) {
        if (e instanceof DOMException && e.name === 'AbortError') return;
      }
    }
    try {
      await navigator.clipboard.writeText(url);
      setStatus(T.copied);
    } catch {
      setStatus('');
    }
  }, [data.gender, data.seg, state, T]);

  const book = () => {
    if (!active || !sum) return;
    planEvents.bookStart({ ...EV, items: sum.items, clinic: active.slug, price: sum.total });
    setBooking({ clinicId: active.id, clinicSlug: active.slug, clinicName: active.shortName, branches: active.branches, serviceIds: sum.ids, price: sum.total, items: sum.items });
  };

  const addedSlugs = Object.keys(state.added).filter((s) => exams[s]);
  // Рядок Базового плану, якого обрана клініка не виконує (рішення Ігоря 07.11.2026): без галочки, неактивний, з поясненням;
  // не входить ні в лічильник, ні в суму, ні в заявку. Поки клініку не обрано (кілька клінік) – рядок звичайний.
  const unavailable = (r: (typeof base)[number]) => !r.locked && !exams[r.slug]?.includedIn && notPerformed(active, r.slug);
  const planCount = base.filter((r) => !state.dropped.includes(r.slug) && !unavailable(r)).length + addedSlugs.length;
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
          {T.planCount(planCount)}
        </p>
        {/* 3. Базовий план + 4. «Додано вами» + 5. «Я в групі ризику →» – картка плану. Тінь – лише в неї (v0.7 §1). */}
        <div className="mt-3 bg-white border border-[var(--border)] rounded-[var(--radius-lg)] shadow-[var(--shadow-card)] px-[var(--space-card)]">
          <ul aria-label={T.title}>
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
                      <p className="mt-0.5 text-[13px] text-text-secondary">{T.notPerformed}</p>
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
                    {out && <span className="inline-flex mt-1.5 px-2.5 py-1 rounded-[var(--radius-pill)] bg-bg-subtle text-[13px] text-ink">{T.dropped}</span>}
                  </div>
                  {r.locked ? (
                    <span className="shrink-0 pt-0.5 text-[14px] text-text-secondary">{T.always}</span>
                  ) : e.includedIn ? (
                    <span className="shrink-0 pt-0.5 text-[14px] text-text-secondary">{T.inConsultation}</span>
                  ) : out ? (
                    <button type="button" className={textBtn} onClick={() => back(r.slug)}>
                      {T.restore}
                      <span className="sr-only">: {e.name}</span>
                    </button>
                  ) : (
                    <button type="button" className={textBtn} onClick={() => drop(r.slug)}>
                      {T.drop}
                      <span className="sr-only">: {e.name}</span>
                    </button>
                  )}
                </li>
              );
            })}
          </ul>

          {addedSlugs.length > 0 && (
            <div className="pt-4">
              <p className="text-[12px] font-semibold uppercase tracking-[0.12em] text-text-secondary">{T.addedTitle}</p>
              <ul>
                {addedSlugs.map((s) => {
                  const p = priced(active, s);
                  return (
                    <li key={s} className="flex items-start gap-3 py-3.5 border-b border-section-border">
                      <Mark on />
                      <div className="flex-1 min-w-0">
                        <p className="text-[16px] font-semibold leading-snug text-ink">{exams[s].name}</p>
                        <p className="mt-0.5 text-[13px] text-text-secondary">{state.added[s] === 'risk' ? T.addedRisk : T.addedExtra}</p>
                      </div>
                      {active && <span className="shrink-0 pt-0.5 text-[14px] text-ink">{p ? fmtUah(p.total) : T.notInClinicShort}</span>}
                      <button type="button" className={textBtn} onClick={() => toggleAdd(s, state.added[s])}>
                        {T.removeAdded}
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
              {T.riskLink}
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
            <p className="text-[15px] leading-relaxed text-ink">{T.noPricesCity(data.city.inCity)}</p>
          ) : (
            multi && (
              <fieldset ref={clinicSet}>
                <legend className="text-[15px] font-semibold text-ink mb-2">{T.clinicLegend}</legend>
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
                        {c.priceDate && <span className="block text-[13px] text-text-secondary">{T.clinicPriceFrom(fmtDate(c.priceDate))}</span>}
                      </span>
                    </label>
                  ))}
                </div>
                <p className="mt-2 text-[13px] text-text-secondary">{T.clinicOrderNote}</p>
              </fieldset>
            )
          )}

          {active && sum && (
            <div className="mt-5">
              <div aria-live="polite">
                <p className="text-[15px] text-text-secondary">{T.totalIn(active.shortName)}</p>
                <p className="mt-1 text-[26px] font-bold leading-tight text-text-primary" style={{ fontFamily: "'Source Serif 4', Georgia, serif" }}>
                  {fmtUah(sum.total)}
                </p>
              </div>
              {sum.date && <p className="mt-1 text-[13px] text-text-secondary">{T.priceNote(fmtDate(sum.date))}</p>}
              {MY_PLAN_CONFIG.excludeMissingFromSum && sum.missing.length > 0 && (
                <p className="mt-1 text-[13px] text-text-secondary">{T.notInSum(sum.missing.join(', '))}</p>
              )}
              <button type="button" onClick={book} disabled={sum.items === 0} className={`${buttonClass({ variant: 'booking', size: 'lg', fullWidth: true })} mt-4 disabled:opacity-50`}>
                {T.book}
              </button>
            </div>
          )}

          <button
            type="button"
            onClick={save}
            className={`${buttonClass({ variant: 'secondary', size: 'lg', fullWidth: true })} ${active ? 'mt-2' : 'mt-5'}`}
          >
            {T.save}
          </button>
          <p role="status" className={`text-[14px] font-semibold text-ink ${status ? 'mt-2' : ''}`}>
            {status}
          </p>
          {texts?.saveNote && <p className="mt-3 text-[13px] leading-relaxed text-text-secondary">{texts.saveNote}</p>}
          {texts?.disclaimer && <p className="mt-3 text-[13px] leading-relaxed text-text-secondary">{texts.disclaimer}</p>}
        </div>

      {/* 7. «Додати дослідження» – на desktop картки по 2 в ряд у лівій колонці */}
      <div className="mt-12 lg:col-start-1 lg:row-start-3">
        {extras.length === 0 ? (
          <p className="max-w-[720px] text-[15px] text-text-secondary">{T.extraNone(data.city.loc)}</p>
        ) : (
          <>
            <h3 className="text-[22px] font-bold text-ink">{T.extraTitle}</h3>
            <p className="mt-2 max-w-[720px] text-[15px] leading-relaxed text-text-secondary">{T.extraLead}</p>
            {multi && active && <p className="mt-2 max-w-[720px] text-[15px] font-semibold text-ink">{T.extraPricesIn(active.shortName)}</p>}
            <div className="mt-5 grid gap-3 grid-cols-[repeat(auto-fill,minmax(280px,1fr))]">
              {extras.map((s, i) => (
                <div key={s} hidden={!showAll && i >= MY_PLAN_CONFIG.extraVisible}>
                  <ExamCard
                    exam={exams[s]}
                lang={lang}
                    idPrefix="extra"
                    price={cardPrice(s)}
                    added={Boolean(state.added[s])}
                    onToggle={() => toggleAdd(s, 'extra')}
                    flipped={flipped === `extra:${s}`}
                    onFlip={(o) => flip(`extra:${s}`, s, o)}
                  />
                </div>
              ))}
            </div>
            {!showAll && extras.length > MY_PLAN_CONFIG.extraVisible && (
              <button type="button" onClick={() => setShowAll(true)} className={`${buttonClass({ variant: 'secondary', size: 'md' })} mt-4`}>
                {T.showMore(extras.length - MY_PLAN_CONFIG.extraVisible)}
              </button>
            )}
          </>
        )}
      </div>

      {/* 8. Ризик-флоу */}
      <div id="plan-risk" ref={riskRef} hidden={!riskOpen} className="mt-12 lg:col-start-1 lg:row-start-4 scroll-mt-20">
        <h3 className="text-[22px] font-bold text-ink">{T.riskTitle}</h3>
        {risk.length === 0 ? (
          <p className="mt-2 max-w-[720px] text-[15px] leading-relaxed text-text-secondary">
            {T.riskNone(lang === 'ru' ? groupGenRu(data.gender, data.seg) : groupText(data.gender, AGE_GROUPS[data.seg].label))}
          </p>
        ) : (
          <>
            <p className="mt-2 max-w-[720px] text-[15px] leading-relaxed text-text-secondary">{T.riskLead}</p>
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
                lang={lang}
                    idPrefix="risk"
                    price={cardPrice(s)}
                    added={Boolean(state.added[s])}
                    onToggle={() => toggleAdd(s, 'risk')}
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
            {T.riskBack}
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
                <p className="text-[13px] leading-tight text-text-secondary truncate">{T.totalIn(active.shortName)}</p>
                <p
                  aria-live="polite"
                  className={`inline-block mt-0.5 -mx-1 px-1 rounded-[var(--radius-sm)] text-[20px] font-bold leading-tight text-text-primary transition-colors duration-300 ${flash ? 'bg-bg-subtle' : ''}`}
                  style={{ fontFamily: "'Source Serif 4', Georgia, serif" }}
                >
                  {fmtUah(sum.total)}
                </p>
              </div>
              <button type="button" onClick={book} disabled={sum.items === 0} className={`${buttonClass({ variant: 'booking', size: 'lg' })} shrink-0 px-6 disabled:opacity-50`}>
                {T.panelBook}
              </button>
            </>
          ) : multi ? (
            <>
              <p className="min-w-0 flex-1 text-[15px] leading-snug text-ink">{T.panelPick}</p>
              <button type="button" onClick={chooseClinic} className={`${buttonClass({ variant: 'secondary', size: 'md' })} shrink-0`}>
                {T.panelPickBtn}
              </button>
            </>
          ) : null}
        </div>
      )}

      {booking && (
        <PlanBooking
          city={data.city.slug}
          request={booking}
          lang={lang}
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
