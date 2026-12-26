'use client';

// «Мій план» на сторінці без міста (my-plan v0.10 §13): без клінік, цін, суми, запису і закріпленої панелі.
// Рядки, умови і тексти розкриттів – з content/age/*.md (приходять готовою розміткою з сервера);
// додаткові дослідження і фактори ризику – з бази. Без JS лишається список з розкриттями.

import { useEffect, useRef, useState, type ReactNode } from 'react';
import Accordion from '@/components/frame/Accordion';
import { buttonClass, ButtonLink } from '@/components/frame/Button';
import { planEvents } from '@/lib/ga4';
import type { AgeSegment, PlanGender } from '@/lib/plan/age-groups';
import { MY_PLAN_CONFIG } from '@/lib/plan/config';
import type { NoCityPlanData } from '@/lib/plan/no-city';
import type { AddSource } from '@/lib/plan/state';
import { planT } from '@/lib/plan/texts';
import ExamCard from './ExamCard';
import PlanMark from './PlanMark';
import { usePlanState } from './PlanStateProvider';
import RiskFlow from './RiskFlow';

const EV = { variant: MY_PLAN_CONFIG.leadVariant, entry_point: MY_PLAN_CONFIG.entryPoint };
const T = planT('uk');

const THERAPIST = 'konsultatsiia-terapevta';
/** Аналізи, результат яких пояснює терапевт: без них рядка терапевта в жіночому плані немає (my-plan v0.9 §3). */
const INTERPRETED = new Set(['lipidohrama', 'analiz-na-tsukor', 'zak-z-leikoformuloiu', 'pechinkovi-proby', 'nyrkovi-proby', 'ekspres-test-infektsii']);

const NEEDS_JS = '[@media(scripting:none)]:hidden';
const TEXT_BTN =
  'inline-flex items-center min-h-11 px-1 text-[14px] font-semibold text-link underline decoration-1 underline-offset-[3px] hover:decoration-2 rounded-[var(--radius-sm)]';

export interface NoCityRow {
  slug: string;
  name: string;
  condition: ReactNode;
  control: 'always' | 'consultation' | 'drop';
  more: ReactNode;
}

export default function MyPlanNoCity({
  gender,
  seg,
  rows,
  data,
  header,
  note,
  texts,
  cityHref,
  extraLead,
  before,
  after,
}: {
  gender: PlanGender;
  seg: AgeSegment;
  rows: NoCityRow[];
  data: NoCityPlanData;
  header: ReactNode;
  /** Текст під рядками плану без позначки (чоловіки: чому PSA немає в плані). */
  note?: { text: ReactNode; more: ReactNode };
  texts: { risk: string; save: string; city: string; disclaimer: string; addedPrice: string };
  cityHref: string;
  extraLead: ReactNode;
  /** Розкриття до і після «Додати дослідження» – порядок документа. */
  before: ReactNode;
  after: ReactNode;
}) {
  const { state, setState, hash } = usePlanState();
  const { exams, extras, risk } = data;
  const [riskOpen, setRiskOpen] = useState(false);
  const [flipped, setFlipped] = useState<string | null>(null);
  const [showAll, setShowAll] = useState(false);
  const [status, setStatus] = useState('');
  const riskRef = useRef<HTMLDivElement>(null);
  const planRef = useRef<HTMLDivElement>(null);

  // План з посилання з факторами ризику відкривається разом з ризик-флоу.
  const hasFactors = state.factors.length > 0;
  useEffect(() => {
    if (hasFactors) setRiskOpen(true);
  }, [hasFactors]);

  const drop = (slug: string) => {
    setState((s) => ({ ...s, dropped: [...s.dropped, slug] }));
    planEvents.itemDrop({ ...EV, slug });
  };
  const back = (slug: string) => {
    setState((s) => ({ ...s, dropped: s.dropped.filter((k) => k !== slug) }));
    planEvents.itemBack({ ...EV, slug });
  };
  const toggleAdd = (slug: string, source: AddSource) => {
    const was = state.added[slug];
    if (was) planEvents.examRemove({ ...EV, slug, source: was });
    else planEvents.examAdd({ ...EV, slug, source });
    setState((s) => {
      const added = { ...s.added };
      if (was) delete added[slug];
      else added[slug] = source;
      return { ...s, added };
    });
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

  const save = async () => {
    const url = `${window.location.origin}${window.location.pathname}${hash}`;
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
  };

  const added = Object.keys(state.added).filter((s) => exams[s]);
  const inPlan = (slug: string) => !state.dropped.includes(slug);
  const hasTests = rows.some((r) => INTERPRETED.has(r.slug) && inPlan(r.slug)) || added.some((s) => INTERPRETED.has(s));
  const shown = rows.filter((r) => r.slug !== THERAPIST || r.control === 'always' || hasTests);
  const planCount = new Set([...shown.map((r) => r.slug).filter(inPlan), ...added]).size;

  return (
    <div className="max-w-[1120px] lg:grid lg:grid-cols-[minmax(0,1fr)_360px] lg:gap-x-8">
      <div className="lg:col-start-1 lg:row-start-1">{header}</div>

      <div ref={planRef} className="max-w-[720px] lg:max-w-none lg:col-start-1 lg:row-start-2 scroll-mt-20">
        <p aria-live="polite" className="mt-[var(--space-block)] text-[15px] font-semibold text-ink">
          {T.planCount(planCount)}
        </p>
        <div className="mt-3 bg-white border border-[var(--border)] rounded-[var(--radius-lg)] shadow-[var(--shadow-card)] px-[var(--space-card)]">
          <ul aria-label={T.title}>
            {shown.map((r) => {
              const out = !inPlan(r.slug);
              return (
                <li key={r.slug} className="pt-3.5 pb-1 border-b border-section-border">
                  <div className="flex items-start gap-3">
                    <PlanMark on={!out} />
                    <div className="flex-1 min-w-0">
                      <p className={`text-[16px] font-semibold leading-snug ${out ? 'text-text-secondary line-through' : 'text-ink'}`}>{r.name}</p>
                      {r.condition && <p className="mt-0.5 text-[13px] text-text-secondary">{r.condition}</p>}
                    </div>
                  </div>
                  <RowControl
                    name={r.name}
                    more={r.more}
                    control={
                      r.control === 'always' ? (
                        <span className="text-[14px] text-text-secondary">{T.always}</span>
                      ) : r.control === 'consultation' ? (
                        <span className="text-[14px] text-text-secondary">{T.inConsultation}</span>
                      ) : (
                        <button type="button" className={`${TEXT_BTN} ${NEEDS_JS}`} onClick={() => (out ? back(r.slug) : drop(r.slug))}>
                          {out ? T.restore : T.drop}
                          <span className="sr-only">: {r.name}</span>
                        </button>
                      )
                    }
                  />
                </li>
              );
            })}
          </ul>

          {note && (
            <div className="pt-3.5 pb-1 border-b border-section-border">
              <div className="text-[15px]">{note.text}</div>
              <RowControl name="PSA" more={note.more} flush />
            </div>
          )}

          {added.length > 0 && (
            <div className="pt-4">
              <p className="text-[12px] font-semibold uppercase tracking-[0.12em] text-text-secondary">{T.addedTitle}</p>
              <ul>
                {added.map((s) => (
                  <li key={s} className="flex items-start gap-3 py-3.5 border-b border-section-border">
                    <PlanMark on />
                    <div className="flex-1 min-w-0">
                      <p className="text-[16px] font-semibold leading-snug text-ink">{exams[s].name}</p>
                      <p className="mt-0.5 text-[13px] text-text-secondary">{state.added[s] === 'risk' ? T.addedRisk : T.addedExtra} · {texts.addedPrice}</p>
                    </div>
                    <button type="button" className={`shrink-0 ${TEXT_BTN}`} onClick={() => toggleAdd(s, state.added[s])}>
                      {T.removeAdded}
                      <span className="sr-only">: {exams[s].name}</span>
                    </button>
                  </li>
                ))}
              </ul>
            </div>
          )}

          <div className="py-3">
            <button type="button" aria-expanded={riskOpen} aria-controls="plan-risk" onClick={openRisk} className={`${TEXT_BTN} ${NEEDS_JS}`}>
              {T.riskLink}
            </button>
            <p className="px-1 text-[13px] leading-relaxed text-text-secondary">{texts.risk}</p>
          </div>
        </div>
      </div>

      {/* Підсумок без міста (§13.2): desktop – плаваючий сайдбар під закріпленим меню сторінки. */}
      <div className="mt-6 max-w-[720px] lg:max-w-none lg:mt-0 lg:col-start-2 lg:row-start-1 lg:row-span-4 lg:self-start lg:sticky lg:top-24 bg-white border border-[var(--border)] rounded-[var(--radius-lg)] p-[18px]">
        <button type="button" onClick={save} className={`${buttonClass({ variant: 'structural', size: 'lg', fullWidth: true })} ${NEEDS_JS}`}>
          {T.save}
        </button>
        <p role="status" className={`text-[14px] font-semibold text-ink ${status ? 'mt-2' : ''}`}>{status}</p>
        <p className="mt-2 text-[13px] leading-relaxed text-text-secondary">{texts.save}</p>
        <ButtonLink href={cityHref} variant="secondary" size="lg" fullWidth className="mt-4">Обрати місто</ButtonLink>
        <p className="mt-2 text-[13px] leading-relaxed text-text-secondary">{texts.city}</p>
        <p className="mt-4 text-[13px] leading-relaxed text-text-secondary">{texts.disclaimer}</p>
      </div>

      <div className="mt-8 max-w-[720px] lg:max-w-none lg:col-start-1 lg:row-start-3">
        {before}
        {extras.length > 0 && (
          <Accordion as="h3" summary={T.extraTitle}>
            {extraLead}
            <div className="mt-4 grid gap-3 grid-cols-[repeat(auto-fill,minmax(min(280px,100%),1fr))]">
              {extras.map((s, i) => (
                <div key={s} hidden={!showAll && i >= MY_PLAN_CONFIG.extraVisible}>
                  <ExamCard
                    exam={exams[s]}
                    idPrefix="extra"
                    price={null}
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
          </Accordion>
        )}
        {after}
      </div>

      <div id="plan-risk" ref={riskRef} hidden={!riskOpen} className="mt-12 lg:col-start-1 lg:row-start-4 scroll-mt-20">
        <RiskFlow
          gender={gender}
          seg={seg}
          exams={exams}
          risk={risk}
          factors={state.factors}
          added={state.added}
          price={() => null}
          flipped={flipped}
          onFactor={toggleFactor}
          onToggle={(s) => toggleAdd(s, 'risk')}
          onFlip={flip}
        />
        <p className="mt-5">
          <button type="button" onClick={closeRisk} className={TEXT_BTN}>{T.riskBack}</button>
        </p>
      </div>
    </div>
  );
}

/** Рядок керування (§13.5): ліворуч «Детальніше», праворуч дія рядка; текст розкривається під ними на всю ширину. */
function RowControl({ name, more, control, flush = false }: { name: string; more: ReactNode; control?: ReactNode; flush?: boolean }) {
  return (
    <div className={`relative ${flush ? '' : 'pl-[34px]'}`}>
      <details className="group">
        <summary className="inline-flex items-center min-h-11 pr-2 cursor-pointer list-none text-[14px] font-semibold text-link hover:underline [&::-webkit-details-marker]:hidden focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--link)] rounded-[var(--radius-sm)]">
          <span className="group-open:hidden">Детальніше</span>
          <span className="hidden group-open:inline">Згорнути</span>
          <span className="sr-only">: {name}</span>
        </summary>
        <div className="pb-3 text-[15px]">{more}</div>
      </details>
      {control && <div className="absolute right-0 top-0 min-h-11 flex items-center">{control}</div>}
    </div>
  );
}
