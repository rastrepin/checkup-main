import { Fragment } from 'react';
import { ClinicSectionHeading } from '@/components/clinic/ClinicText';
import { ServiceParagraphs } from '@/components/service/ServiceSections';
import type { Cite } from '@/components/service/SourceMarkers';
import type { ScenarioMapData } from '@/lib/services/map';

// Карта сценаріїв під hero хабу послуги: входи → кроки → розвилка → сценарії → лікар.
// Тексти – «## map:» у hub.md, формат – lib/services/map.ts. Розкриття – нативний <details>, вміст завжди в HTML.

const CARD = 'rounded-[var(--radius-lg)] border border-[var(--border)] bg-white p-[var(--space-card)]';
const TITLE = 'text-[17px] font-bold leading-snug';
const TEXT = 'mt-1 text-[15px] leading-relaxed text-text-secondary';
const LINE = 'bg-[var(--border-strong)]';

const Connector = () => <div aria-hidden="true" className={`mx-auto h-8 w-0.5 ${LINE}`} />;

export default function ScenarioMap({
  map,
  startLabel,
  results,
  cite,
}: {
  map: ScenarioMapData;
  startLabel: string;
  /** Розділ результатів: його назва в лапках у завершенні карти стає посиланням. */
  results?: { title: string; href: string };
  cite: Cite;
}) {
  const [endBefore, endAfter] = results ? map.end.text.split(`«${results.title}»`) : [map.end.text];
  return (
    <>
      <ClinicSectionHeading>{map.title}</ClinicSectionHeading>
      <div className="max-w-[720px]"><ServiceParagraphs cite={cite} items={map.intro} /></div>

      <p className="mt-[var(--space-block)] text-[14px] font-semibold text-link">{startLabel}</p>
      <div className="mt-3 grid gap-3 lg:grid-cols-2 lg:gap-[var(--space-grid)]">
        {map.starts.map((s) => (
          <div key={s.title} className={CARD}>
            <h3 className={TITLE}>{s.title}</h3>
            <ul className="mt-3 grid gap-2 sm:grid-cols-2">
              {s.options.map((o) => (
                <li key={o} className="rounded-[var(--radius-md)] bg-[var(--brand-primary-soft)] px-3 py-2.5 text-[15px] leading-snug">{cite(o)}</li>
              ))}
            </ul>
            {s.urgent.map((u) => (
              <p key={u} className="mt-3 rounded-[var(--radius-md)] bg-[var(--danger-bg)] px-3 py-2.5 text-[15px] leading-relaxed text-[var(--danger-text)]">{cite(u)}</p>
            ))}
            {s.notes.map((n) => <p key={n} className="mt-3 text-[15px] leading-relaxed text-text-secondary">{cite(n)}</p>)}
          </div>
        ))}
      </div>

      <div className="lg:mx-auto lg:max-w-[640px]">
        {map.steps.map((s) => (
          <Fragment key={s.title}>
            <Connector />
            <div className={CARD}>
              <h3 className={TITLE}>{s.title}</h3>
              <p className={TEXT}>{cite(s.text)}</p>
            </div>
          </Fragment>
        ))}
        <Connector />
        <div className="rounded-[var(--radius-lg)] bg-brand-primary p-[var(--space-card)] text-brand-primary-text [&_a]:text-current">
          <h3 className={TITLE}>{map.turn.title}</h3>
          <p className="mt-1 text-[15px] leading-relaxed">{cite(map.turn.text)}</p>
          <p className="mt-3 border-t border-current/30 pt-3 font-semibold leading-snug">{cite(map.turn.question)}</p>
        </div>
      </div>

      {/* Телефон: стовбур ліворуч. Комп'ютер: лінія від центру до чотирьох колонок. */}
      <div aria-hidden="true" className={`mx-auto hidden h-7 w-0.5 lg:block ${LINE}`} />
      <ul className="lg:grid lg:grid-cols-4 lg:items-start lg:gap-x-5">
        {map.cases.map((c, i) => {
          const first = i === 0;
          const last = i === map.cases.length - 1;
          return (
            <li key={c.title} className="relative pl-7 pt-3 first:pt-6 lg:pl-0 lg:pt-7 lg:first:pt-7">
              <span aria-hidden="true" className={`absolute left-2 top-0 w-0.5 lg:hidden ${LINE} ${last ? 'h-10' : 'bottom-0'}`} />
              <span aria-hidden="true" className={`absolute left-2 h-0.5 w-5 lg:hidden ${LINE} ${first ? 'top-[52px]' : 'top-10'}`} />
              <span aria-hidden="true" className={`absolute top-0 hidden h-0.5 lg:block ${LINE} ${first ? 'left-1/2' : '-left-5'} ${last ? 'right-1/2' : 'right-0'}`} />
              <span aria-hidden="true" className={`absolute left-1/2 top-0 hidden h-7 w-0.5 -translate-x-1/2 lg:block ${LINE}`} />
              <details className="group rounded-[var(--radius-lg)] border border-[var(--border)] bg-white">
                <summary className="flex cursor-pointer list-none items-start justify-between gap-3 rounded-[var(--radius-lg)] p-[var(--space-card)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--link)] [&::-webkit-details-marker]:hidden">
                  <span className="min-w-0">
                    <h3 className={TITLE}>{c.title}</h3>
                    <span className={`block ${TEXT}`}>{cite(c.text)}</span>
                  </span>
                  <svg
                    className="h-5 w-5 shrink-0 text-link transition-transform duration-200 group-open:rotate-180 motion-reduce:transition-none"
                    fill="none"
                    viewBox="0 0 24 24"
                    stroke="currentColor"
                    strokeWidth={2.2}
                    aria-hidden="true"
                  >
                    <path strokeLinecap="round" strokeLinejoin="round" d="M19 9l-7 7-7-7" />
                  </svg>
                </summary>
                <dl className="mx-[var(--space-card)] space-y-3 border-t border-[var(--border)] pb-[var(--space-card)] pt-3 text-[15px] leading-relaxed">
                  {c.details.map(([name, text]) => (
                    <div key={name}>
                      <dt className="font-semibold">{name}</dt>
                      <dd className="text-text-secondary">{cite(text)}</dd>
                    </div>
                  ))}
                </dl>
              </details>
            </li>
          );
        })}
      </ul>

      <div className="mt-6 rounded-[var(--radius-lg)] bg-[var(--brand-primary-soft)] p-[var(--space-card)] lg:text-center">
        <h3 className={TITLE}>{map.end.title}</h3>
        <p className={TEXT}>
          {cite(endBefore)}
          {endAfter !== undefined && <a href={results?.href} className="text-link underline">«{results?.title}»</a>}
          {endAfter && cite(endAfter)}
        </p>
      </div>
    </>
  );
}
