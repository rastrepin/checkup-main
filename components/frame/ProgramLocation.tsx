// Каркас: локація програм – клініка, станції метро, адреси за кліком (макет зони програми v2, 21.10).
// Графіка немає (рішення Ігоря 15.11, age-page-zones v0.7.2 §4.1а): графік – лише на сторінці філії.
// Показується один раз на клініку: кілька програм однієї клініки стоять під одним блоком локації.
// Тексти передає сторінка; кількість філій і метро компонент бере з даних.

import type { ReactNode } from 'react';
import Accordion from './Accordion';

export interface LocationBranch {
  id: string;
  name: string;
  address: string;
  metro?: string | null;
  schedule?: string | null;
}

function branchesWord(n: number, [one, few, many]: [string, string, string] = ['філія', 'філії', 'філій']) {
  const m10 = n % 10, m100 = n % 100;
  if (m10 === 1 && m100 !== 11) return one;
  if (m10 >= 2 && m10 <= 4 && (m100 < 12 || m100 > 14)) return few;
  return many;
}

/** Пігулки станцій метро (значок «М» + станція). Одна філія – стоїть у рядку з адресою (ui-kit v1.36 §6.8). */
export function MetroChips({ stations, label = 'Станції метро', className }: { stations: string[]; label?: string; className?: string }) {
  return (
    <ul className={`flex flex-wrap gap-2${className ? ` ${className}` : ''}`} aria-label={label}>
      {stations.map((m) => (
        <li key={m} className="inline-flex items-center gap-1.5 text-[14px] text-ink bg-[var(--zone-program-bg)] rounded-[var(--radius-pill)] pl-1.5 pr-3 py-1.5">
          <span aria-hidden="true" className="w-[18px] h-[18px] rounded-full bg-[var(--brand-primary)] text-[var(--brand-primary-text)] text-[11px] font-bold leading-[18px] text-center">
            М
          </span>
          {m}
        </li>
      ))}
    </ul>
  );
}

export default function ProgramLocation({
  kicker,
  name,
  city,
  branches,
  moreLabel,
  footer,
  branchWords,
  metroLabel = 'Станції метро',
}: {
  kicker: string;
  name: string;
  /** «в Харкові» – після кількості філій. */
  city: string;
  branches: LocationBranch[];
  moreLabel: string;
  /** Посилання на сторінку клініки – під адресами. Телефонів на основному домені немає (PLATFORM-LINE 5). */
  footer?: ReactNode;
  /** Форми слова «філія» [one, few, many] мовою сторінки; немає – українські. */
  branchWords?: [string, string, string];
  /** Підпис переліку станцій для екранних читачів. */
  metroLabel?: string;
}) {
  const metro = branches.map((b) => b.metro?.replace(/^м\.\s*/, '')).filter((m): m is string => Boolean(m));
  // Одна філія (Ігор 26.12): без «1 філія в …» і без розкриття «Адреси філій» – адреса одразу під назвою, метро поруч.
  const single = branches.length === 1 ? branches[0] : null;
  const metroChips = metro.length > 0 && <MetroChips stations={metro} label={metroLabel} className={single ? undefined : 'mt-3.5 mb-3'} />;
  if (single) {
    return (
      <section aria-label={name} className="bg-white border-[1.5px] border-[var(--border)] rounded-[var(--radius-lg)] p-[var(--space-card)]">
        <p className="text-[12px] font-bold uppercase tracking-[0.12em] text-text-secondary">{kicker}</p>
        <p className="mt-1 text-[20px] font-bold text-ink leading-snug">{name}</p>
        <div className="mt-1.5 flex flex-wrap items-center gap-x-3 gap-y-2">
          <p className="text-[15px] text-text-secondary">{single.address}</p>
          {metroChips}
        </div>
        {footer && <div className="mt-4 text-[15px] flex flex-wrap gap-x-6 gap-y-2">{footer}</div>}
      </section>
    );
  }
  return (
    <section aria-label={name} className="bg-white border-[1.5px] border-[var(--border)] rounded-[var(--radius-lg)] px-[var(--space-card)] pt-[var(--space-card)] pb-1">
      <p className="text-[12px] font-bold uppercase tracking-[0.12em] text-text-secondary">{kicker}</p>
      <p className="mt-1 text-[20px] font-bold text-ink leading-snug">{name}</p>
      {branches.length > 0 && (
        <p className="mt-0.5 text-[15px] text-text-secondary">
          {branches.length} {branchesWord(branches.length, branchWords)} {city}
        </p>
      )}
      {metroChips}
      {(branches.length > 0 || footer) && (
        <Accordion summary={moreLabel} size="sm">
          {branches.length > 0 && (
            <ul className="grid gap-3 lg:grid-cols-3">
              {branches.map((b) => (
                <li key={b.id} className="bg-[var(--zone-program-bg)] rounded-[var(--radius-lg)] px-4 py-3.5">
                  <p className="font-bold text-ink">{b.name}</p>
                  <p className="mt-0.5 text-[14px]">
                    {b.address}
                    {b.metro ? `, ${b.metro}` : ''}
                  </p>
                </li>
              ))}
            </ul>
          )}
          {footer && <div className="mt-4 text-[15px] flex flex-wrap gap-x-6 gap-y-2">{footer}</div>}
        </Accordion>
      )}
    </section>
  );
}
