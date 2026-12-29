'use client';

// «Де це пройти» (my-plan v0.10 §13.3): посилання на сторінку міста тієї самої статі й віку.
// Змінений план іде в хеші – на сторінці міста відкривається той самий план. Усі посилання є в HTML.

import type { PlanCity } from '@/lib/plan/no-city';
import { usePlanState } from './PlanStateProvider';

const VISIBLE = 6;
const CHIP =
  'inline-flex items-center min-h-11 px-4 rounded-[var(--radius-pill)] border-[1.5px] border-border-strong bg-white text-[15px] text-ink hover:border-link hover:text-link focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--link)]';

export default function PlanCityLinks({ cities }: { cities: PlanCity[] }) {
  const { hash, changed } = usePlanState();
  const chips = (list: PlanCity[]) => (
    <ul className="flex flex-wrap gap-2">
      {list.map((c) => (
        <li key={c.href}>
          <a href={changed ? `${c.href}${hash}` : c.href} className={CHIP}>{c.name}</a>
        </li>
      ))}
    </ul>
  );
  const rest = cities.slice(VISIBLE);
  return (
    <div className="mt-5">
      {chips(cities.slice(0, VISIBLE))}
      {rest.length > 0 && (
        <details className="group mt-2">
          <summary className={`${CHIP} cursor-pointer font-semibold list-none [&::-webkit-details-marker]:hidden`}>
            Ще {rest.length} {rest.length === 1 ? 'місто' : rest.length < 5 ? 'міста' : 'міст'}
            <svg className="ml-2 w-4 h-4 transition-transform group-open:rotate-180 motion-reduce:transition-none" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.2} aria-hidden="true">
              <path strokeLinecap="round" strokeLinejoin="round" d="M19 9l-7 7-7-7" />
            </svg>
          </summary>
          <div className="mt-2">{chips(rest)}</div>
        </details>
      )}
    </div>
  );
}
